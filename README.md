# Coy — Discover Tab

A mobile-first swipe discovery experience built for the **Coy SDE Intern Assignment** using **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and a **JSON-backed persistence layer**.

## Features

- **Tab Bar Navigation**: Includes a blank placeholder **Home** tab and the full **Discover** tab.
- **32 Seeded Profiles**: Realistic mock profiles with name, age, photo (with initials fallback), bio, city/college, and interests. 10 seeded profiles have already liked the logged-in user so matches happen naturally during a demo.
- **Swipe & Drag Gestures**: Pointer/touch drag gestures with rotation and `LIKE` / `PASS` stamps on mobile and desktop, plus accessible **Pass** / **Like** buttons and `ArrowLeft` / `ArrowRight` keyboard shortcuts.
- **Double-Blind Privacy**: `hasLikedCurrentUser` is strictly server-side and is stripped by `toPublicProfile()` before any `/feed` response. Passing on someone who liked you never reveals their like, and swiped profiles never reappear.
- **Mutual Matching**: Mutual likes trigger an **"It's a match!"** modal and persist to the **Matches** view across page reloads.

## API Endpoints

Both `/feed`, `/swipe`, `/matches` (via Next.js `rewrites`) and `/api/feed`, `/api/swipe`, `/api/matches` are supported:

- `GET /feed` — Returns unswiped profiles (sanitized without `hasLikedCurrentUser`).
- `POST /swipe` — Body `{ "profileId": string, "action": "like" | "pass" }`. Records the swipe and returns `{ "matched": boolean, "match"?: ... }`. Rejects duplicate swipes (`409`).
- `GET /matches` — Returns all mutual matches sorted newest-first.
- `POST /api/reset` — Resets swipes and matches to the initial seeded state for demo replay.

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Running Tests

```bash
npm test
```
