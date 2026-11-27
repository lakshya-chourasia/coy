import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  ConflictError,
  getFeed,
  getMatches,
  NotFoundError,
  recordSwipe,
  resetDatabase,
  ValidationError,
} from "../src/lib/store";
import { SEED_PROFILES } from "../src/lib/seed";

let tempDir: string;
let dbPath: string;

beforeEach(async () => {
  tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "coy-discover-test-"));
  dbPath = path.join(tempDir, "db.json");
});

afterEach(async () => {
  await fs.rm(tempDir, { recursive: true, force: true });
});

describe("Coy Discover Store", () => {
  it("seeds at least 30 profiles and never leaks hasLikedCurrentUser in feed", async () => {
    const feed = await getFeed(dbPath);
    assert.ok(feed.length >= 30, `Expected >= 30 profiles, got ${feed.length}`);

    for (const profile of feed) {
      assert.equal(
        "hasLikedCurrentUser" in profile,
        false,
        `Privacy leak: hasLikedCurrentUser exposed for ${profile.id}`
      );
      assert.ok(profile.id && profile.name && profile.photo && profile.bio);
    }
  });

  it("removes swiped profiles from the feed and persists across reads", async () => {
    const initialFeed = await getFeed(dbPath);
    const first = initialFeed[0];
    const second = initialFeed[1];

    await recordSwipe(first.id, "pass", dbPath);
    await recordSwipe(second.id, "like", dbPath);

    const updatedFeed = await getFeed(dbPath);
    assert.equal(updatedFeed.length, initialFeed.length - 2);
    assert.equal(
      updatedFeed.some((p) => p.id === first.id || p.id === second.id),
      false
    );
  });

  it("creates a match only when both users like each other", async () => {
    const mutualSeed = SEED_PROFILES.find((p) => p.hasLikedCurrentUser);
    const nonMutualSeed = SEED_PROFILES.find((p) => !p.hasLikedCurrentUser);
    assert.ok(mutualSeed && nonMutualSeed);

    const nonMutualResult = await recordSwipe(nonMutualSeed.id, "like", dbPath);
    assert.equal(nonMutualResult.matched, false);
    assert.equal(nonMutualResult.match, undefined);

    const mutualResult = await recordSwipe(mutualSeed.id, "like", dbPath);
    assert.equal(mutualResult.matched, true);
    assert.equal(mutualResult.match?.profile.id, mutualSeed.id);
    assert.equal(
      "hasLikedCurrentUser" in (mutualResult.match?.profile ?? {}),
      false
    );

    const matches = await getMatches(dbPath);
    assert.equal(matches.length, 1);
    assert.equal(matches[0].profile.id, mutualSeed.id);
  });

  it("never reveals that a passed profile had liked the user", async () => {
    const mutualSeed = SEED_PROFILES.find((p) => p.hasLikedCurrentUser);
    assert.ok(mutualSeed);

    const passResult = await recordSwipe(mutualSeed.id, "pass", dbPath);
    assert.equal(passResult.matched, false);
    assert.equal(passResult.match, undefined);

    const matches = await getMatches(dbPath);
    assert.equal(matches.length, 0);
  });

  it("rejects duplicate swipes, unknown profiles, and invalid actions", async () => {
    const feed = await getFeed(dbPath);
    const target = feed[0];

    await recordSwipe(target.id, "like", dbPath);

    await assert.rejects(
      () => recordSwipe(target.id, "pass", dbPath),
      ConflictError
    );
    await assert.rejects(
      () => recordSwipe("non-existent-id", "like", dbPath),
      NotFoundError
    );
    await assert.rejects(
      () => recordSwipe(feed[1].id, "superlike" as "like", dbPath),
      ValidationError
    );
  });

  it("resets swipes and matches cleanly", async () => {
    const mutualSeed = SEED_PROFILES.find((p) => p.hasLikedCurrentUser)!;
    await recordSwipe(mutualSeed.id, "like", dbPath);
    assert.equal((await getMatches(dbPath)).length, 1);

    await resetDatabase(dbPath);

    assert.equal((await getMatches(dbPath)).length, 0);
    assert.equal((await getFeed(dbPath)).length, SEED_PROFILES.length);
  });
});
