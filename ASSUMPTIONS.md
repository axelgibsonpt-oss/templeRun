# ASSUMPTIONS — Decisions Made Where Spec Was Underspecified

## Auth
- **Internal auth is name-based**: The spec says "internal Convex auth" but doesn't specify OAuth/password. We use a simple display-name login that finds-or-creates a player profile. This is intentionally minimal for internal use and should be upgraded for production.

## Consumables
- **Pre-run equip model**: The spec listed three possible activation modes (pre-run equipped, manual in-run, automatic trigger) as an open question. We chose the simplest: consumables are purchased and stored; the system is structured to support pre-run activation in a future iteration. Currently, boosts only come from in-run pickups.

## Rendering
- **HTML5 Canvas 2D**: The spec says "2.5D stylized" but doesn't mandate a specific rendering engine. We use a perspective-projected Canvas 2D approach that simulates the behind-the-runner feel without requiring Three.js/WebGL. This keeps the bundle small and performance predictable across devices.

## Obstacle Collision
- **Simplified timing hazards**: Timing obstacles (moving doors, rotating bars) are treated as static lane blockers for V1. True timing-based patterns would require animation state synchronization.

## Turn segments
- **Turns are visual only**: The spec mentions corner turns as a movement action. For V1, turn segments are generated but function as straight segments. Full turn mechanics (swipe to turn at corners) are deferred to avoid complexity in the camera/path system.

## Difficulty
- **Seven difficulty stages**: The spec doesn't specify exact ramp values. We defined 7 stages with thresholds at 0, 200, 500, 1000, 2000, 4000, and 8000 distance, with speed multipliers from 1.0x to 2.1x.

## Leaderboard
- **One entry per player**: The leaderboard stores only each player's best score, not every run. This matches "one global board" intent.

## Skill Tree Values
- **Conservative modifier values**: All skill tree effects are small percentage bonuses (5-25%). This avoids progression dominance while still making upgrades feel meaningful.

## Cosmetic Effects
- **Cosmetics are data-only**: Cosmetic items change stored state but don't yet modify the player's visual appearance in-game (the player is rendered as a generic character shape). Visual differentiation is an art/asset task.

## Sound/Music
- **Settings are placeholders**: Sound and music toggles exist in the UI but no audio files are loaded or played. The hooks are in place for future integration.

## Specialty Drops
- **Teaser inventory only**: As specified, specialty drops are collected and stored but have no gameplay effect in V1. They exist as hooks for future crafting/collection systems.

## Mobile/Expo
- **Web-first with touch support**: The architecture is Expo-conscious (shared game logic, platform-agnostic types) but the V1 build is a Vite web app. Expo wrapping would require an additional native shell.
