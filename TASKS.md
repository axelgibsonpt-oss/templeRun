# TASKS — Implementation Order

## Phase 1: Project Setup
- [x] Read and analyze spec
- [x] Create BUILD_PLAN.md
- [x] Create TASKS.md
- [x] Initialize Vite + React + TypeScript project
- [x] Install dependencies
- [x] Configure TypeScript, Tailwind, ESLint
- [x] Set up Convex
- [x] Create folder structure
- [x] Create shared types
- [x] Create shared constants/config

## Phase 2: Data Model & Backend
- [x] Define Convex schema (all tables)
- [x] Implement auth functions (getOrCreatePlayer)
- [x] Implement player profile queries/mutations
- [x] Implement shop/purchase mutations
- [x] Implement skill tree mutations
- [x] Implement character/cosmetic mutations
- [x] Implement leaderboard queries/mutations
- [x] Implement run reward persistence (idempotent)
- [x] Seed data via content definitions

## Phase 3: Content Definitions
- [x] Define character roster (8 characters)
- [x] Define desert biome (Tattoo-Mean Desert)
- [x] Define obstacle pools (15 obstacles, 5 categories)
- [x] Define pickup types and values (4 coin tiers)
- [x] Define boost set (5 boosts)
- [x] Define consumable definitions (5 consumables)
- [x] Define skill tree structure (19 nodes, 4 branches)
- [x] Define cosmetic items (13 cosmetics, 5 slots)

## Phase 4: Gameplay Core
- [x] Game loop system (requestAnimationFrame)
- [x] Canvas renderer (2.5D perspective projection)
- [x] Input system (keyboard + touch/swipe)
- [x] Runner movement (auto-run, 3-lane, jump, slide)
- [x] Path/segment generation (deterministic, seeded PRNG)
- [x] Obstacle spawning system (category-weighted, history-aware)
- [x] Pickup spawning system (coin lines, boost intervals, specialty drops)
- [x] Collision detection (pickups + obstacles)
- [x] Boost system (5 types with duration/effects)
- [x] Difficulty ramp (7 stages)
- [x] Score/distance tracking
- [x] Run state management
- [x] Run summary computation

## Phase 5: App Screens
- [x] Router setup (React Router v7)
- [x] Home screen (character display, stats, navigation)
- [x] Gameplay screen + HUD (score, coins, boosts, pause)
- [x] End-of-run summary screen
- [x] Leaderboard screen (ranked list, player highlight)
- [x] Characters screen (gallery, purchase, select)
- [x] Shop screen (cosmetics tab, consumables tab)
- [x] Skill tree screen (branches, unlock, prerequisites)
- [x] Settings shell (sound/music toggles, sign out)

## Phase 6: Integration
- [x] Auth → Profile flow (login → getOrCreatePlayer → store)
- [x] Home → Play → Run → Summary flow
- [x] Reward persistence after run (coins, drops, best score)
- [x] Shop purchase flow (cosmetics + consumables)
- [x] Skill tree unlock flow (with prerequisite validation)
- [x] Character selection flow
- [x] Leaderboard submission flow (min distance + sanity check)
- [x] Run config from profile/skill tree

## Phase 7: Validation & Polish
- [x] Fix TypeScript errors (clean tsc --noEmit)
- [x] Add edge case guards (duplicate run IDs, stack limits, prereqs)
- [x] Idempotent mutations (run reward dedup by runId)
- [x] Production build verified (vite build clean)
- [x] Documentation (README, ARCHITECTURE, SETUP, ASSUMPTIONS)

## Future Extensions (V2+)
- [ ] Turn mechanics (swipe to turn at corners)
- [ ] Timing-based obstacle animation
- [ ] Character visual differentiation in-game
- [ ] Audio integration
- [ ] Expo native shell
- [ ] Consumable pre-run activation
- [ ] Missions system
- [ ] Anti-cheat hardening
- [ ] Performance tiers
- [ ] Additional biomes
