import { mutation, query } from './_generated/server';
import { v } from 'convex/values';

const MAX_LEADERBOARD_ENTRIES = 100;
const MIN_DISTANCE_TO_SUBMIT = 50;
const MAX_REASONABLE_DISTANCE = 100000; // sanity threshold

export const submitScore = mutation({
  args: {
    playerId: v.id('players'),
    displayName: v.string(),
    score: v.number(),
    characterId: v.string(),
  },
  handler: async (ctx, args) => {
    // Basic validation
    if (args.score < MIN_DISTANCE_TO_SUBMIT) {
      return { accepted: false, reason: 'Score too low' };
    }
    if (args.score > MAX_REASONABLE_DISTANCE) {
      return { accepted: false, reason: 'Score flagged as suspicious' };
    }

    // Check if player already has a lower entry and update it
    const existing = await ctx.db
      .query('leaderboard')
      .filter((q) => q.eq(q.field('playerId'), args.playerId))
      .first();

    if (existing) {
      if (args.score <= existing.score) {
        return { accepted: false, reason: 'Not a new best' };
      }
      await ctx.db.patch(existing._id, {
        score: args.score,
        displayName: args.displayName,
        characterId: args.characterId,
        createdAt: Date.now(),
      });
    } else {
      await ctx.db.insert('leaderboard', {
        playerId: args.playerId,
        displayName: args.displayName,
        score: args.score,
        characterId: args.characterId,
        createdAt: Date.now(),
      });
    }

    // Trim leaderboard if too many entries
    const allEntries = await ctx.db
      .query('leaderboard')
      .withIndex('by_score')
      .order('desc')
      .collect();

    if (allEntries.length > MAX_LEADERBOARD_ENTRIES) {
      const toRemove = allEntries.slice(MAX_LEADERBOARD_ENTRIES);
      for (const entry of toRemove) {
        await ctx.db.delete(entry._id);
      }
    }

    return { accepted: true };
  },
});

export const getTopScores = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    const entries = await ctx.db
      .query('leaderboard')
      .withIndex('by_score')
      .order('desc')
      .take(limit);
    return entries;
  },
});

export const getPlayerRank = query({
  args: { playerId: v.id('players') },
  handler: async (ctx, args) => {
    const allEntries = await ctx.db
      .query('leaderboard')
      .withIndex('by_score')
      .order('desc')
      .collect();

    const index = allEntries.findIndex((e) => e.playerId === args.playerId);
    if (index === -1) return null;
    return {
      rank: index + 1,
      entry: allEntries[index],
    };
  },
});
