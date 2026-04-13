# ARCHITECTURE — Spoof Runner

## Layer Architecture

```
┌─────────────────────────────────────┐
│         UI / Screen Layer           │
│  React + Tailwind + React Router    │
│  (LoginScreen, HomeScreen, etc.)    │
├─────────────────────────────────────┤
│       Gameplay Simulation           │
│  GameEngine + GameRenderer          │
│  Canvas 2D, requestAnimationFrame   │
├─────────────────────────────────────┤
│        Game Systems                 │
│  Input, Collision, SegmentGen,      │
│  RunConfig builder                  │
├─────────────────────────────────────┤
│      Content / Config Layer         │
│  Characters, Obstacles, Pickups,    │
│  Skill Tree, Cosmetics, Biomes     │
├─────────────────────────────────────┤
│     Shared Types & Constants        │
│  Type definitions, tuning values    │
├─────────────────────────────────────┤
│     Persistence / Backend           │
│  Convex schema, queries, mutations  │
└─────────────────────────────────────┘
```

## Folder Structure

```
src/
├── shared/             # Types, constants, content definitions
│   ├── types.ts        # All shared type definitions
│   ├── constants.ts    # Tuning values, config constants
│   └── content/        # Game content definitions
│       ├── characters.ts
│       ├── biomes.ts
│       ├── obstacles.ts
│       ├── pickups.ts
│       ├── consumables.ts
│       ├── cosmetics.ts
│       └── skillTree.ts
├── game/               # Gameplay engine (no React dependency)
│   ├── GameEngine.ts   # Main game loop, state management
│   ├── systems/        # Subsystems
│   │   ├── input.ts    # Keyboard + touch input normalization
│   │   ├── collision.ts # Pickup and obstacle collision detection
│   │   ├── segmentGenerator.ts # Deterministic path + content generation
│   │   └── runConfig.ts # Skill tree → gameplay modifier builder
│   └── renderer/
│       └── GameRenderer.ts # Canvas 2D rendering
├── screens/            # React screen components
│   ├── LoginScreen.tsx
│   ├── HomeScreen.tsx
│   ├── PlayScreen.tsx
│   ├── RunSummaryScreen.tsx
│   ├── LeaderboardScreen.tsx
│   ├── CharactersScreen.tsx
│   ├── ShopScreen.tsx
│   ├── SkillTreeScreen.tsx
│   └── SettingsScreen.tsx
├── hooks/
│   └── useGameStore.ts # Zustand global state
├── App.tsx             # Router + auth guard
└── main.tsx            # Convex provider + mount

convex/
├── schema.ts           # Database schema
├── players.ts          # Player CRUD + purchases + skill unlocks
└── leaderboard.ts      # Score submission + ranking queries
```

## Data Flow

```
Login → getOrCreatePlayer → playerId stored in Zustand
                ↓
Home → loadPlayer query → show profile, navigate
                ↓
Play → buildRunConfig(skillNodes) → GameEngine(config)
                ↓
GameEngine tick loop:
  Input → Action → Movement → SegmentGen → Collisions → Score
                ↓
Death → RunSummary → persistRunRewards → submitLeaderboardScore
                ↓
Summary screen → restart or home
```

## Key Design Decisions

1. **Game engine is framework-agnostic**: `GameEngine` and its systems have zero React imports. They could be used in an Expo/React Native context with a different renderer.

2. **Content-driven**: All game content (characters, obstacles, pickups, skill nodes) is defined in data files, not scattered through logic. Adding content = adding data, not code.

3. **Deterministic generation**: The segment generator uses a seeded PRNG, making runs reproducible given the same seed. This supports future replay/anti-cheat features.

4. **Single state store**: Zustand manages app-level state (auth, current scores, active boosts for HUD). Game-loop state lives in `GameEngine.state` for performance.

5. **Convex as single backend**: All persistence goes through Convex — profiles, inventory, leaderboard. No additional API server needed.
