import fs from "node:fs/promises";
import path from "node:path";
import { SEED_PROFILES } from "./seed";
import type {
  DatabaseState,
  MatchItem,
  ProfileRecord,
  PublicProfile,
  SwipeAction,
  SwipeResult,
} from "./types";

const DEFAULT_DB_PATH = path.join(process.cwd(), "data", "db.json");

export class StoreError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
  }
}

export class ValidationError extends StoreError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class NotFoundError extends StoreError {
  constructor(message: string) {
    super(message, 404);
  }
}

export class ConflictError extends StoreError {
  constructor(message: string) {
    super(message, 409);
  }
}

// Per-file async mutex to serialize read-modify-write operations.
const writeQueues = new Map<string, Promise<unknown>>();

function withLock<T>(dbPath: string, fn: () => Promise<T>): Promise<T> {
  const prev = writeQueues.get(dbPath) ?? Promise.resolve();
  const next = prev.then(fn, fn);
  writeQueues.set(dbPath, next.catch(() => {}));
  return next;
}

/**
 * Strips server-only fields (like `hasLikedCurrentUser`) before returning
 * profiles to the client. Coy's core privacy promise is never revealing who
 * liked the user unless there is a mutual match.
 */
export function toPublicProfile(profile: ProfileRecord): PublicProfile {
  return {
    id: profile.id,
    name: profile.name,
    age: profile.age,
    photo: profile.photo,
    bio: profile.bio,
    location: profile.location,
    interests: [...profile.interests],
  };
}

function createInitialState(): DatabaseState {
  return {
    profiles: SEED_PROFILES.map((p) => ({ ...p, interests: [...p.interests] })),
    swipes: [],
    matches: [],
  };
}

async function readDb(dbPath: string): Promise<DatabaseState> {
  try {
    const raw = await fs.readFile(dbPath, "utf-8");
    const parsed = JSON.parse(raw) as DatabaseState;
    if (!Array.isArray(parsed.profiles) || !Array.isArray(parsed.swipes) || !Array.isArray(parsed.matches)) {
      throw new Error("Corrupted DB structure");
    }
    return parsed;
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      const initial = createInitialState();
      await writeDb(dbPath, initial);
      return initial;
    }
    throw err;
  }
}

async function writeDb(dbPath: string, state: DatabaseState): Promise<void> {
  const dir = path.dirname(dbPath);
  await fs.mkdir(dir, { recursive: true });
  const tmpPath = `${dbPath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(state, null, 2), "utf-8");
  await fs.rename(tmpPath, dbPath);
}

/**
 * Returns all profiles the current user has NOT yet swiped on,
 * stripped of any private `hasLikedCurrentUser` metadata.
 */
export async function getFeed(dbPath: string = DEFAULT_DB_PATH): Promise<PublicProfile[]> {
  return withLock(dbPath, async () => {
    const db = await readDb(dbPath);
    const swipedIds = new Set(db.swipes.map((s) => s.profileId));
    return db.profiles
      .filter((profile) => !swipedIds.has(profile.id))
      .map(toPublicProfile);
  });
}

/**
 * Records a `like` or `pass` swipe for `profileId`.
 * - A profile can only be swiped once (prevents replay/probing attacks).
 * - Only creates a match if `action === "like"` AND `profile.hasLikedCurrentUser`.
 * - Never reveals `hasLikedCurrentUser` on a `pass`.
 */
export async function recordSwipe(
  profileId: string,
  action: SwipeAction,
  dbPath: string = DEFAULT_DB_PATH
): Promise<SwipeResult> {
  if (!profileId || typeof profileId !== "string") {
    throw new ValidationError("profileId is required.");
  }
  if (action !== "like" && action !== "pass") {
    throw new ValidationError('action must be either "like" or "pass".');
  }

  return withLock(dbPath, async () => {
    const db = await readDb(dbPath);
    const profile = db.profiles.find((p) => p.id === profileId);
    if (!profile) {
      throw new NotFoundError(`Profile "${profileId}" not found.`);
    }

    const alreadySwiped = db.swipes.some((s) => s.profileId === profileId);
    if (alreadySwiped) {
      throw new ConflictError(`Profile "${profileId}" has already been swiped.`);
    }

    const now = new Date().toISOString();
    db.swipes.push({ profileId, action, swipedAt: now });

    let result: SwipeResult = { matched: false };

    if (action === "like" && profile.hasLikedCurrentUser) {
      db.matches.push({ profileId, matchedAt: now });
      result = {
        matched: true,
        match: {
          profile: toPublicProfile(profile),
          matchedAt: now,
        },
      };
    }

    await writeDb(dbPath, db);
    return result;
  });
}

/**
 * Returns all mutual matches, sorted newest-first.
 */
export async function getMatches(dbPath: string = DEFAULT_DB_PATH): Promise<MatchItem[]> {
  return withLock(dbPath, async () => {
    const db = await readDb(dbPath);
    const profileMap = new Map(db.profiles.map((p) => [p.id, p]));
    const items: MatchItem[] = [];

    for (const match of db.matches) {
      const profile = profileMap.get(match.profileId);
      if (profile) {
        items.push({
          profile: toPublicProfile(profile),
          matchedAt: match.matchedAt,
        });
      }
    }

    return items.sort((a, b) => b.matchedAt.localeCompare(a.matchedAt));
  });
}

/**
 * Resets swipes and matches back to initial seeded state (for demo replay).
 */
export async function resetDatabase(dbPath: string = DEFAULT_DB_PATH): Promise<void> {
  return withLock(dbPath, async () => {
    const initial = createInitialState();
    await writeDb(dbPath, initial);
  });
}
