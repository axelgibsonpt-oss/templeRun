import { useState } from 'react';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useGameStore } from '../hooks/useGameStore';

export function LoginScreen() {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const getOrCreatePlayer = useMutation(api.players.getOrCreatePlayer);
  const setPlayer = useGameStore((s) => s.setPlayer);

  const handleLogin = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a display name');
      return;
    }
    if (trimmed.length < 2 || trimmed.length > 20) {
      setError('Name must be 2-20 characters');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const playerId = await getOrCreatePlayer({ displayName: trimmed });
      setPlayer(playerId, trimmed);
    } catch (e: any) {
      setError(e.message || 'Failed to connect');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 via-amber-800 to-yellow-900 flex items-center justify-center p-4">
      <div className="bg-black/60 backdrop-blur rounded-2xl p-8 max-w-md w-full text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-amber-400 tracking-wider">
            SPOOF RUNNER
          </h1>
          <p className="text-amber-200/70 text-sm">
            A totally original sci-fi endless runner
          </p>
        </div>

        <div className="space-y-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            placeholder="Enter your runner name..."
            maxLength={20}
            className="w-full px-4 py-3 bg-black/40 border border-amber-600/50 rounded-lg text-amber-100 placeholder-amber-700 focus:outline-none focus:border-amber-400 text-center text-lg"
          />

          {error && (
            <p className="text-red-400 text-sm">{error}</p>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-3 bg-amber-600 hover:bg-amber-500 disabled:bg-amber-800 text-black font-bold rounded-lg transition-colors text-lg"
          >
            {loading ? 'Connecting...' : 'START RUNNING'}
          </button>
        </div>

        <p className="text-amber-600/50 text-xs">
          Internal parody concept — not for public distribution
        </p>
      </div>
    </div>
  );
}
