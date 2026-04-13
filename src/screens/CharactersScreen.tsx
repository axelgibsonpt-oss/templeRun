import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../hooks/useGameStore';
import { CHARACTERS } from '../shared/content/characters';
import { Id } from '../../convex/_generated/dataModel';
import { useState } from 'react';

export function CharactersScreen() {
  const navigate = useNavigate();
  const playerId = useGameStore((s) => s.playerId);
  const player = useQuery(api.players.getPlayer, playerId ? { playerId: playerId as Id<'players'> } : 'skip');
  const selectCharacter = useMutation(api.players.selectCharacter);
  const purchaseCharacter = useMutation(api.players.purchaseCharacter);
  const [error, setError] = useState('');
  const [purchasing, setPurchasing] = useState(false);

  if (!player) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-900 to-yellow-900 flex items-center justify-center">
        <div className="text-amber-400 animate-pulse">Loading...</div>
      </div>
    );
  }

  const handleSelect = async (characterId: string) => {
    if (!playerId) return;
    try {
      await selectCharacter({ playerId: playerId as Id<'players'>, characterId });
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handlePurchase = async (characterId: string, price: number) => {
    if (!playerId) return;
    setPurchasing(true);
    setError('');
    try {
      await purchaseCharacter({ playerId: playerId as Id<'players'>, characterId, price });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setPurchasing(false);
    }
  };

  const rarityColors = {
    common: 'border-gray-500',
    rare: 'border-blue-500',
    epic: 'border-purple-500',
    legendary: 'border-yellow-500',
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 via-amber-800 to-yellow-900 p-4">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => navigate('/')} className="text-amber-400 hover:text-amber-300">
            &larr; Back
          </button>
          <h1 className="text-amber-400 text-xl font-bold">Characters</h1>
          <div className="text-yellow-400 text-sm">&#x1F4B0; {player.coinBank}</div>
        </div>

        {error && <div className="text-red-400 text-sm text-center mb-4">{error}</div>}

        <div className="grid grid-cols-2 gap-3">
          {CHARACTERS.map((char) => {
            const owned = player.ownedCharacterIds.includes(char.characterId);
            const selected = player.selectedCharacterId === char.characterId;

            return (
              <div
                key={char.characterId}
                className={`bg-black/40 rounded-xl p-4 border-2 ${
                  selected ? 'border-amber-400' : owned ? rarityColors[char.rarity] : 'border-gray-700'
                } transition-colors`}
              >
                <div
                  className="w-16 h-16 rounded-full mx-auto mb-2 flex items-center justify-center text-xl font-bold border-2"
                  style={{
                    backgroundColor: owned ? char.portraitColor : '#333',
                    borderColor: owned ? char.portraitColor : '#555',
                  }}
                >
                  {owned ? char.name.charAt(0) : '?'}
                </div>
                <h3 className={`text-sm font-bold text-center ${owned ? 'text-amber-200' : 'text-gray-500'}`}>
                  {owned ? char.parodyName : '???'}
                </h3>
                <p className="text-xs text-center mt-1 text-amber-600/60 capitalize">{char.rarity}</p>

                {owned && !selected && (
                  <button
                    onClick={() => handleSelect(char.characterId)}
                    className="w-full mt-2 py-1.5 bg-amber-600/30 hover:bg-amber-600/50 text-amber-300 text-xs rounded-lg"
                  >
                    Select
                  </button>
                )}
                {selected && (
                  <div className="w-full mt-2 py-1.5 text-amber-400 text-xs text-center font-bold">
                    SELECTED
                  </div>
                )}
                {!owned && (
                  <button
                    onClick={() => handlePurchase(char.characterId, char.price)}
                    disabled={purchasing || player.coinBank < char.price}
                    className="w-full mt-2 py-1.5 bg-amber-600 hover:bg-amber-500 disabled:bg-gray-700 text-black disabled:text-gray-500 text-xs rounded-lg font-bold"
                  >
                    {char.price > 0 ? `Buy ${char.price}` : 'Free'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
