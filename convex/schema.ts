import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  players: defineTable({
    displayName: v.string(),
    coinBank: v.number(),
    bestDistanceScore: v.number(),
    selectedCharacterId: v.string(),
    equippedCosmeticIds: v.array(v.string()),
    ownedCharacterIds: v.array(v.string()),
    ownedCosmeticIds: v.array(v.string()),
    consumableInventory: v.array(
      v.object({
        consumableId: v.string(),
        quantity: v.number(),
      })
    ),
    specialtyDropInventory: v.array(
      v.object({
        dropId: v.string(),
        quantity: v.number(),
      })
    ),
    unlockedSkillNodeIds: v.array(v.string()),
    createdAt: v.number(),
  }),

  leaderboard: defineTable({
    playerId: v.id('players'),
    displayName: v.string(),
    score: v.number(),
    characterId: v.string(),
    createdAt: v.number(),
  }).index('by_score', ['score']),

  runSummaries: defineTable({
    playerId: v.id('players'),
    runId: v.string(),
    finalDistanceScore: v.number(),
    coinsCollected: v.object({
      bronze: v.number(),
      silver: v.number(),
      gold: v.number(),
      diamond: v.number(),
    }),
    totalCoinValue: v.number(),
    boostsUsed: v.array(v.string()),
    specialtyDropsCollected: v.array(v.string()),
    durationMs: v.number(),
    endedBy: v.string(),
    createdAt: v.number(),
  }).index('by_player', ['playerId']),
});
