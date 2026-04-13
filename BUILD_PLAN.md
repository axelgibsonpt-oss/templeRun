# BUILD PLAN — Internal Spoof Runner Game

## Product Scope
- Temple Run-style endless runner with 2.5D stylized sci-fi parody theme
- Web-first (Vercel-ready), Expo-compatible architecture
- Internal Convex auth, deterministic gameplay, no LLM runtime
- Distance = main score, coins = currency, one global leaderboard
- Cosmetic characters, skill tree, shop with cosmetics + consumables

## Technical Stack
- React 18 + TypeScript (strict)
- Tailwind CSS 3
- Convex (backend, auth, persistence)
- Vite (build tool)
- HTML5 Canvas (game rendering)
- Vercel-ready deployment

## Architecture Layers
1. **UI/Screen Layer** — React components, Tailwind styling, routing
2. **Gameplay Simulation** — Canvas renderer, game loop, input, physics
3. **Content/Config** — Characters, biomes, obstacles, pickups, skill tree defs
4. **Persistence/Backend** — Convex schema, queries, mutations
5. **Shared Types** — Contracts between all layers

## Implementation Phases

### Phase 1: Project Setup & Architecture
- Init Vite + React + TS project
- Install all deps (Convex, Tailwind, routing)
- Create folder structure
- Set up configs (tsconfig, tailwind, convex, eslint)
- Create shared types and constants

### Phase 2: Data Model & Backend
- Convex schema for all entities
- Auth flow (internal Convex)
- CRUD mutations/queries for profiles, shop, skill tree, leaderboard
- Seed data

### Phase 3: Content Definitions
- Character roster (parody sci-fi)
- Desert biome definition
- Obstacle pools by category
- Pickup definitions (coins, drops, boosts)
- Boost definitions
- Consumable definitions
- Skill tree node definitions

### Phase 4: Gameplay Core
- Game loop (requestAnimationFrame)
- Canvas renderer (2.5D perspective)
- Runner auto-movement
- Lane switching, jump, slide
- Path/segment generation
- Obstacle spawning (deterministic)
- Pickup spawning
- Collision detection
- Difficulty ramp
- Score tracking
- Run state management
- Input system (keyboard + touch)

### Phase 5: App Screens & Navigation
- Router setup
- Home screen
- Gameplay screen + HUD
- End-of-run summary
- Leaderboard screen
- Characters screen
- Shop screen (cosmetics + consumables)
- Skill tree screen
- Settings shell

### Phase 6: Integration
- Auth → Profile → Home flow
- Play → Run → Summary → Rewards flow
- Shop purchases persist
- Skill tree unlocks persist
- Character selection persists
- Leaderboard updates
- Skill tree effects applied to run config

### Phase 7: Validation & Polish
- TypeScript error fixes
- Edge case guards
- Idempotent mutations
- Balance tuning
- UI responsiveness
- Documentation

## Subsystem Dependencies
```
Auth → Profile → Run Config → Gameplay
Content Defs → Segment Gen → Obstacle/Pickup Spawn
Gameplay → Run Summary → Reward Persistence → Leaderboard
Profile → Shop Purchases, Skill Unlocks, Character Selection
Skill Tree Defs → Run Config Modifiers
```

## Risks
- Canvas 2.5D rendering complexity — mitigate with clean abstraction
- Convex cold start latency — acceptable for V1
- Balance tuning without playtesting — use conservative defaults
- Touch input on web — implement but keep keyboard primary

## Assumptions
See ASSUMPTIONS.md for detailed list.
