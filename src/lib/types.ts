export type SwipeAction = "like" | "pass";

/**
 * Internal profile record stored on the server.
 * `hasLikedCurrentUser` must NEVER be exposed to the client in `/feed`.
 */
export interface ProfileRecord {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  location: string;
  interests: string[];
  hasLikedCurrentUser: boolean;
}

/**
 * Sanitized profile safe to send to clients in `/feed` and `/matches`.
 */
export interface PublicProfile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  location: string;
  interests: string[];
}

export interface SwipeRecord {
  profileId: string;
  action: SwipeAction;
  swipedAt: string;
}

export interface MatchRecord {
  profileId: string;
  matchedAt: string;
}

export interface MatchItem {
  profile: PublicProfile;
  matchedAt: string;
}

export interface DatabaseState {
  profiles: ProfileRecord[];
  swipes: SwipeRecord[];
  matches: MatchRecord[];
}

export interface SwipeResult {
  matched: boolean;
  match?: MatchItem;
}
