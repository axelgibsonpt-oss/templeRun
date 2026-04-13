import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useGameStore } from '../hooks/useGameStore';
import { useNavigate } from 'react-router-dom';
import { CHARACTER_MAP } from '../shared/content/characters';
import { Id } from '../../convex/_generated/dataModel';

export function HomeScreen() {
  const playerId = useGameStore((s) => s.playerId);
  const displayName = useGameStore((s) => s.displayName);
  const startPlaying = useGameStore((s) => s.startPlaying);
  const navigate = useNavigate();

  const player = useQuery(api.players.getPlayer, playerId ? { playerId: playerId as Id<'players'> } : 'skip');

  const selectedChar = player ? CHARACTER_MAP.get(player.selectedCharacterId) : null;

  const handlePlay = () => {
    startPlaying();
    navigate('/play');
  };

  if (!player) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-900 to-yellow-900 flex items-center justify-center">
        <div className="text-amber-400 text-xl animate-pulse">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 via-amber-800 to-yellow-900 flex flex-col items-center p-4">
      {/* Header */}
      <div className="w-full max-w-lg flex justify-between items-center mb-6 mt-2">
        <div className="text-amber-200 text-sm">{displayName}</div>
        <div className="flex items-center gap-2">
          <span className="text-yellow-400">&#x1F4B0;</span>
          <span className="text-amber-100 font-bold">{player.coinBank.toLocaleString()}</span>
        </div>
      </div>

      {/* Character display */}
      <div className="bg-black/40 rounded-2xl p-6 max-w-lg w-full text-center mb-6">
        <div
          className="w-24 h-24 rounded-full mx-auto mb-3 border-4 border-amber-500 flex items-center justify-center text-3xl"
          style={{ backgroundColor: selectedChar?.portraitColor ?? '#666' }}
        >
          {selectedChar?.name?.charAt(0) ?? '?'}
        </div>
        <h2 className="text-amber-300 font-bold text-lg">
          {selectedChar?.parodyName ?? 'Unknown Runner'}
        </h2>
        <p className="text-amber-500/70 text-xs mt-1">
          {selectedChar?.description ?? ''}
        </p>
      </div>

      {/* Best Score */}
      <div className="bg-black/30 rounded-xl p-4 max-w-lg w-full text-center mb-6">
        <div className="text-amber-500 text-xs uppercase tracking-wider mb-1">Best Distance</div>
        <div className="text-amber-200 text-3xl font-bold">{player.bestDistanceScore.toLocaleString()}</div>
      </div>

      {/* Play Button */}
      <button
        onClick={handlePlay}
        className="w-full max-w-lg py-4 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-bold rounded-xl text-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] mb-6 shadow-lg"
      >
        PLAY
      </button>

      {/* Navigation */}
      <div className="grid grid-cols-2 gap-3 max-w-lg w-full">
        <NavButton label="Characters" icon="👥" onClick={() => navigate('/characters')} />
        <NavButton label="Shop" icon="🛒" onClick={() => navigate('/shop')} />
        <NavButton label="Skill Tree" icon="🌳" onClick={() => navigate('/skills')} />
        <NavButton label="Leaderboard" icon="🏆" onClick={() => navigate('/leaderboard')} />
      </div>

      {/* Settings */}
      <button
        onClick={() => navigate('/settings')}
        className="mt-4 text-amber-600 text-sm hover:text-amber-400 transition-colors"
      >
        Settings
      </button>
    </div>
  );
}

function NavButton({ label, icon, onClick }: { label: string; icon: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="bg-black/40 hover:bg-black/60 border border-amber-700/30 rounded-xl p-4 text-center transition-colors"
    >
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-amber-300 text-sm font-medium">{label}</div>
    </button>
  );
}
