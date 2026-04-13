import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../hooks/useGameStore';
import { CHARACTER_MAP } from '../shared/content/characters';
import { Id } from '../../convex/_generated/dataModel';

export function LeaderboardScreen() {
  const navigate = useNavigate();
  const playerId = useGameStore((s) => s.playerId);
  const entries = useQuery(api.leaderboard.getTopScores, { limit: 50 });
  const playerRank = useQuery(
    api.leaderboard.getPlayerRank,
    playerId ? { playerId: playerId as Id<'players'> } : 'skip'
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 via-amber-800 to-yellow-900 p-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => navigate('/')} className="text-amber-400 hover:text-amber-300">
            &larr; Back
          </button>
          <h1 className="text-amber-400 text-xl font-bold">Leaderboard</h1>
          <div className="w-16" />
        </div>

        {/* Player's rank */}
        {playerRank && (
          <div className="bg-amber-600/20 border border-amber-500/30 rounded-xl p-4 mb-4 text-center">
            <span className="text-amber-500 text-sm">Your Rank: </span>
            <span className="text-amber-200 text-lg font-bold">#{playerRank.rank}</span>
            <span className="text-amber-500 text-sm ml-3">
              Best: {playerRank.entry.score.toLocaleString()}m
            </span>
          </div>
        )}

        {/* Leaderboard list */}
        <div className="space-y-2">
          {entries === undefined ? (
            <div className="text-amber-400 text-center py-8 animate-pulse">Loading...</div>
          ) : entries.length === 0 ? (
            <div className="text-amber-600 text-center py-8">No entries yet. Be the first!</div>
          ) : (
            entries.map((entry, index) => {
              const isMe = entry.playerId === playerId;
              const char = CHARACTER_MAP.get(entry.characterId);
              const rankColors = ['text-yellow-400', 'text-gray-300', 'text-amber-600'];

              return (
                <div
                  key={entry._id}
                  className={`flex items-center gap-3 p-3 rounded-xl ${
                    isMe ? 'bg-amber-600/20 border border-amber-500/40' : 'bg-black/30'
                  }`}
                >
                  <div className={`w-8 text-center font-bold ${rankColors[index] ?? 'text-amber-500'}`}>
                    {index + 1}
                  </div>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                    style={{ backgroundColor: char?.portraitColor ?? '#666' }}
                  >
                    {entry.displayName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className={`text-sm font-medium ${isMe ? 'text-amber-200' : 'text-amber-300'}`}>
                      {entry.displayName}
                    </div>
                    <div className="text-amber-600/60 text-xs">
                      {char?.parodyName ?? 'Unknown'}
                    </div>
                  </div>
                  <div className="text-amber-200 font-mono font-bold">
                    {entry.score.toLocaleString()}m
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
