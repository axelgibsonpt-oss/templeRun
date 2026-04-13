import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../hooks/useGameStore';

export function SettingsScreen() {
  const navigate = useNavigate();
  const logout = useGameStore((s) => s.logout);
  const displayName = useGameStore((s) => s.displayName);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [reducedFX, setReducedFX] = useState(false);
  const [laneGuides, setLaneGuides] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 via-amber-800 to-yellow-900 p-4">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => navigate('/')} className="text-amber-400 hover:text-amber-300">
            &larr; Back
          </button>
          <h1 className="text-amber-400 text-xl font-bold">Settings</h1>
          <div className="w-16" />
        </div>

        <div className="space-y-3">
          <ToggleRow label="Sound Effects" value={soundEnabled} onChange={setSoundEnabled} />
          <ToggleRow label="Music" value={musicEnabled} onChange={setMusicEnabled} />
          <ToggleRow label="Reduced Visual Effects" value={reducedFX} onChange={setReducedFX} />
          <ToggleRow label="Lane Guides" value={laneGuides} onChange={setLaneGuides} />
        </div>

        <div className="mt-8 bg-black/30 rounded-xl p-4 text-center space-y-2">
          <div className="text-amber-500 text-sm">Logged in as: {displayName}</div>
          <button
            onClick={handleLogout}
            className="text-red-400 hover:text-red-300 text-sm underline"
          >
            Sign Out
          </button>
        </div>

        <div className="mt-8 text-center text-amber-700/40 text-xs space-y-1">
          <p>Spoof Runner v1.0.0</p>
          <p>Internal parody concept</p>
          <p>Audio and visual settings are placeholders for V1</p>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="bg-black/30 rounded-xl p-4 flex items-center justify-between">
      <span className="text-amber-300 text-sm">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={`w-12 h-6 rounded-full transition-colors relative ${
          value ? 'bg-amber-500' : 'bg-gray-600'
        }`}
      >
        <div
          className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
            value ? 'translate-x-6' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}
