# Spoof Runner

A Temple Run-style endless runner with parody sci-fi theming. Internal concept built with React, TypeScript, Tailwind, and Convex.

## Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS 4
- **Game Engine**: HTML5 Canvas 2D with custom renderer
- **Backend**: Convex (real-time database + serverless functions)
- **State**: Zustand
- **Build**: Vite
- **Routing**: React Router v7

## Features

- Playable 2.5D endless runner with lane-based gameplay
- Jump, slide, and lane-switch controls (keyboard + touch)
- Deterministic obstacle/pickup generation with difficulty ramp
- 5 boost types: Coin Magnet, Score Surge, Shield Pulse, Turbo Burst, Lucky Scanner
- 8 parody sci-fi characters with purchase/selection
- 13 cosmetic items across 5 slots
- 5 consumable types in the shop
- 19-node skill tree with 4 branches (Core, Boost, Economy, Movement)
- Global leaderboard with rank tracking
- Persistent player profiles, coin bank, inventory
- Run summary with coin breakdown, boost usage, rare drops

## Setup

### Prerequisites

- Node.js 18+
- npm

### Install

```bash
npm install
```

### Environment

The project uses Convex with local development. Environment variables are auto-configured in `.env.local` when you run `npx convex init`.

If `.env.local` doesn't exist, create it:

```
VITE_CONVEX_URL=http://127.0.0.1:3210
```

### Run

Start the Convex backend and the web app:

```bash
# Terminal 1: Start Convex dev server
npx convex dev

# Terminal 2: Start Vite dev server
npm run dev
```

Or use the combined command (requires `concurrently`):

```bash
npx concurrently "npx vite" "npx convex dev"
```

### Build

```bash
npm run build
```

Output goes to `dist/` — Vercel-ready.

## Controls

| Action      | Keyboard        | Touch       |
|-------------|-----------------|-------------|
| Move Left   | Left Arrow / A  | Swipe Left  |
| Move Right  | Right Arrow / D | Swipe Right |
| Jump        | Up Arrow / W    | Swipe Up    |
| Slide       | Down Arrow / S  | Swipe Down  |

## Project Structure

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed architecture docs.

```
src/
├── shared/          # Types, constants, content definitions
├── game/            # Game engine, systems, renderer
├── screens/         # React screen components
├── hooks/           # Zustand store
├── App.tsx          # Router
└── main.tsx         # Entry point

convex/
├── schema.ts        # Database schema
├── players.ts       # Player mutations/queries
└── leaderboard.ts   # Leaderboard mutations/queries
```

## Documentation

- [BUILD_PLAN.md](./BUILD_PLAN.md) — Implementation plan
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture
- [ASSUMPTIONS.md](./ASSUMPTIONS.md) — Design decisions and assumptions
- [TASKS.md](./TASKS.md) — Task tracking
