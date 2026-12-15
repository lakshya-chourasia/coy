# Coy — Discover Tab

[![CI](https://github.com/lakshya-chourasia/coy/actions/workflows/ci.yml/badge.svg)](https://github.com/lakshya-chourasia/coy/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A mobile-first swipe discovery experience built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and a **JSON-backed persistence layer** with double-blind matching privacy.

## Features

- **Tab Bar Navigation**: Includes a placeholder **Home** tab and the full **Discover** tab.
- **32 Seeded Profiles**: Mock profiles with name, age, photo (with initials fallback), bio, city/college, and interests. 10 seeded profiles have already liked the current user so matches happen naturally during a demo.
- **Swipe & Drag Gestures**: Pointer/touch drag gestures with rotation and `LIKE` / `PASS` stamps on mobile and desktop, plus accessible **Pass** / **Like** buttons and `ArrowLeft` / `ArrowRight` keyboard shortcuts.
- **Double-Blind Privacy**: `hasLikedCurrentUser` is strictly server-side and is stripped by `toPublicProfile()` before any `/feed` response. Passing on someone who liked you never reveals their like, and swiped profiles never reappear.
- **Mutual Matching**: Mutual likes trigger an **"It's a match!"** modal and persist to the **Matches** view across page reloads.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + `lucide-react`
- **Testing**: Node.js built-in test runner (`node --test`) with `tsx`

## Getting Started

```bash
git clone https://github.com/lakshya-chourasia/coy.git
cd coy
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run the test suite |

## API Endpoints

Both `/feed`, `/swipe`, `/matches` (via Next.js `rewrites`) and `/api/feed`, `/api/swipe`, `/api/matches` are supported:

- `GET /feed` — Returns unswiped profiles (sanitized without `hasLikedCurrentUser`).
- `POST /swipe` — Body `{ "profileId": string, "action": "like" | "pass" }`. Records the swipe and returns `{ "matched": boolean, "match"?: ... }`. Rejects duplicate swipes (`409`).
- `GET /matches` — Returns all mutual matches sorted newest-first.
- `POST /api/reset` — Resets swipes and matches to the initial seeded state for demo replay.

## License

This project is licensed under the [MIT License](LICENSE).
