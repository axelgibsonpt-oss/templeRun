import { mutation, query } from './_generated/server';
import { v } from 'convex/values';

const DEFAULT_OWNED_CHARACTERS = ['char_obi', 'char_ani'];
const DEFAULT_CHARACTER = 'char_obi';
const STARTING_COINS = 100;

export const getOrCreatePlayer = mutation({
  args: { displayName: v.string() },
  handler: async (ctx, args) => {
    // For internal auth, we use a simple approach: find by name or create
    const existing = await ctx.db
      .query('players')
      .filter((q) => q.eq(q.field('displayName'), args.displayName))
      .first();

    if (existing) {
      return existing._id;
    }

    const playerId = await ctx.db.insert('players', {
      displayName: args.displayName,
      coinBank: STARTING_COINS,
      bestDistanceScore: 0,
      selectedCharacterId: DEFAULT_CHARACTER,
      equippedCosmeticIds: [],
      ownedCharacterIds: DEFAULT_OWNED_CHARACTERS,
      ownedCosmeticIds: [],
      consumableInventory: [],
      specialtyDropInventory: [],
      unlockedSkillNodeIds: [],
      createdAt: Date.now(),
    });

    return playerId;
  },
});

export const getPlayer = query({
  args: { playerId: v.id('players') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.playerId);
  },
});

export const selectCharacter = mutation({
  args: {
    playerId: v.id('players'),
    characterId: v.string(),
  },
  handler: async (ctx, args) => {
    const player = await ctx.db.get(args.playerId);
    if (!player) throw new Error('Player not found');
    if (!player.ownedCharacterIds.includes(args.characterId)) {
      throw new Error('Character not owned');
    }
    await ctx.db.patch(args.playerId, {
      selectedCharacterId: args.characterId,
    });
  },
});

export const equipCosmetic = mutation({
  args: {
    playerId: v.id('players'),
    cosmeticId: v.string(),
  },
  handler: async (ctx, args) => {
    const player = await ctx.db.get(args.playerId);
    if (!player) throw new Error('Player not found');
    if (!player.ownedCosmeticIds.includes(args.cosmeticId)) {
      throw new Error('Cosmetic not owned');
    }
    const equipped = [...player.equippedCosmeticIds];
    if (equipped.includes(args.cosmeticId)) {
      // Unequip
      await ctx.db.patch(args.playerId, {
        equippedCosmeticIds: equipped.filter((id) => id !== args.cosmeticId),
      });
    } else {
      equipped.push(args.cosmeticId);
      await ctx.db.patch(args.playerId, {
        equippedCosmeticIds: equipped,
      });
    }
  },
});

export const purchaseCharacter = mutation({
  args: {
    playerId: v.id('players'),
    characterId: v.string(),
    price: v.number(),
  },
  handler: async (ctx, args) => {
    const player = await ctx.db.get(args.playerId);
    if (!player) throw new Error('Player not found');
    if (player.ownedCharacterIds.includes(args.characterId)) {
      throw new Error('Character already owned');
    }
    if (player.coinBank < args.price) {
      throw new Error('Insufficient coins');
    }
    await ctx.db.patch(args.playerId, {
      coinBank: player.coinBank - args.price,
      ownedCharacterIds: [...player.ownedCharacterIds, args.characterId],
    });
  },
});

export const purchaseCosmetic = mutation({
  args: {
    playerId: v.id('players'),
    cosmeticId: v.string(),
    price: v.number(),
  },
  handler: async (ctx, args) => {
    const player = await ctx.db.get(args.playerId);
    if (!player) throw new Error('Player not found');
    if (player.ownedCosmeticIds.includes(args.cosmeticId)) {
      throw new Error('Cosmetic already owned');
    }
    if (player.coinBank < args.price) {
      throw new Error('Insufficient coins');
    }
    await ctx.db.patch(args.playerId, {
      coinBank: player.coinBank - args.price,
      ownedCosmeticIds: [...player.ownedCosmeticIds, args.cosmeticId],
    });
  },
});

export const purchaseConsumable = mutation({
  args: {
    playerId: v.id('players'),
    consumableId: v.string(),
    price: v.number(),
    stackLimit: v.number(),
  },
  handler: async (ctx, args) => {
    const player = await ctx.db.get(args.playerId);
    if (!player) throw new Error('Player not found');
    if (player.coinBank < args.price) {
      throw new Error('Insufficient coins');
    }

    const inventory = [...player.consumableInventory];
    const existing = inventory.find((c) => c.consumableId === args.consumableId);
    if (existing) {
      if (existing.quantity >= args.stackLimit) {
        throw new Error('Stack limit reached');
      }
      existing.quantity += 1;
    } else {
      inventory.push({ consumableId: args.consumableId, quantity: 1 });
    }

    await ctx.db.patch(args.playerId, {
      coinBank: player.coinBank - args.price,
      consumableInventory: inventory,
    });
  },
});

export const unlockSkillNode = mutation({
  args: {
    playerId: v.id('players'),
    nodeId: v.string(),
    cost: v.number(),
    prerequisiteNodeIds: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const player = await ctx.db.get(args.playerId);
    if (!player) throw new Error('Player not found');
    if (player.unlockedSkillNodeIds.includes(args.nodeId)) {
      throw new Error('Node already unlocked');
    }
    if (player.coinBank < args.cost) {
      throw new Error('Insufficient coins');
    }
    // Check prerequisites
    for (const prereq of args.prerequisiteNodeIds) {
      if (!player.unlockedSkillNodeIds.includes(prereq)) {
        throw new Error(`Prerequisite ${prereq} not unlocked`);
      }
    }

    await ctx.db.patch(args.playerId, {
      coinBank: player.coinBank - args.cost,
      unlockedSkillNodeIds: [...player.unlockedSkillNodeIds, args.nodeId],
    });
  },
});

export const persistRunRewards = mutation({
  args: {
    playerId: v.id('players'),
    runId: v.string(),
    totalCoinValue: v.number(),
    finalDistanceScore: v.number(),
    coinsCollected: v.object({
      bronze: v.number(),
      silver: v.number(),
      gold: v.number(),
      diamond: v.number(),
    }),
    boostsUsed: v.array(v.string()),
    specialtyDropsCollected: v.array(v.string()),
    durationMs: v.number(),
    endedBy: v.string(),
  },
  handler: async (ctx, args) => {
    const player = await ctx.db.get(args.playerId);
    if (!player) throw new Error('Player not found');

    // Check for duplicate run submission
    const existingRun = await ctx.db
      .query('runSummaries')
      .filter((q) => q.eq(q.field('runId'), args.runId))
      .first();
    if (existingRun) {
      return { duplicate: true };
    }

    // Update coin bank
    const newCoinBank = player.coinBank + args.totalCoinValue;

    // Update best score
    const newBest = Math.max(player.bestDistanceScore, args.finalDistanceScore);

    // Add specialty drops to inventory
    const dropInventory = [...player.specialtyDropInventory];
    for (const dropId of args.specialtyDropsCollected) {
      const existing = dropInventory.find((d) => d.dropId === dropId);
      if (existing) {
        existing.quantity += 1;
      } else {
        dropInventory.push({ dropId, quantity: 1 });
      }
    }

    await ctx.db.patch(args.playerId, {
      coinBank: newCoinBank,
      bestDistanceScore: newBest,
      specialtyDropInventory: dropInventory,
    });

    // Save run summary
    await ctx.db.insert('runSummaries', {
      playerId: args.playerId,
      runId: args.runId,
      finalDistanceScore: args.finalDistanceScore,
      coinsCollected: args.coinsCollected,
      totalCoinValue: args.totalCoinValue,
      boostsUsed: args.boostsUsed,
      specialtyDropsCollected: args.specialtyDropsCollected,
      durationMs: args.durationMs,
      endedBy: args.endedBy,
      createdAt: Date.now(),
    });

    return { duplicate: false, newCoinBank, newBest };
  },
});
