import { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../hooks/useGameStore';
import { COSMETICS } from '../shared/content/cosmetics';
import { CONSUMABLES } from '../shared/content/consumables';
import { Id } from '../../convex/_generated/dataModel';

type Tab = 'cosmetics' | 'consumables';

export function ShopScreen() {
  const navigate = useNavigate();
  const playerId = useGameStore((s) => s.playerId);
  const player = useQuery(api.players.getPlayer, playerId ? { playerId: playerId as Id<'players'> } : 'skip');
  const purchaseCosmetic = useMutation(api.players.purchaseCosmetic);
  const purchaseConsumable = useMutation(api.players.purchaseConsumable);
  const equipCosmetic = useMutation(api.players.equipCosmetic);

  const [tab, setTab] = useState<Tab>('cosmetics');
  const [error, setError] = useState('');
  const [purchasing, setPurchasing] = useState(false);

  if (!player) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-900 to-yellow-900 flex items-center justify-center">
        <div className="text-amber-400 animate-pulse">Loading...</div>
      </div>
    );
  }

  const handleBuyCosmetic = async (cosmeticId: string, price: number) => {
    if (!playerId) return;
    setPurchasing(true);
    setError('');
    try {
      await purchaseCosmetic({ playerId: playerId as Id<'players'>, cosmeticId, price });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setPurchasing(false);
    }
  };

  const handleEquipCosmetic = async (cosmeticId: string) => {
    if (!playerId) return;
    try {
      await equipCosmetic({ playerId: playerId as Id<'players'>, cosmeticId });
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleBuyConsumable = async (consumableId: string, price: number, stackLimit: number) => {
    if (!playerId) return;
    setPurchasing(true);
    setError('');
    try {
      await purchaseConsumable({ playerId: playerId as Id<'players'>, consumableId, price, stackLimit });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setPurchasing(false);
    }
  };

  const getConsumableCount = (consumableId: string): number => {
    return player.consumableInventory.find(c => c.consumableId === consumableId)?.quantity ?? 0;
  };

  const rarityColors: Record<string, string> = {
    common: 'text-gray-300',
    rare: 'text-blue-400',
    epic: 'text-purple-400',
    legendary: 'text-yellow-400',
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 via-amber-800 to-yellow-900 p-4">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => navigate('/')} className="text-amber-400 hover:text-amber-300">
            &larr; Back
          </button>
          <h1 className="text-amber-400 text-xl font-bold">Shop</h1>
          <div className="text-yellow-400 text-sm">&#x1F4B0; {player.coinBank}</div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setTab('cosmetics')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${
              tab === 'cosmetics' ? 'bg-amber-600 text-black' : 'bg-black/30 text-amber-400'
            }`}
          >
            Cosmetics
          </button>
          <button
            onClick={() => setTab('consumables')}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${
              tab === 'consumables' ? 'bg-amber-600 text-black' : 'bg-black/30 text-amber-400'
            }`}
          >
            Consumables
          </button>
        </div>

        {error && <div className="text-red-400 text-sm text-center mb-3">{error}</div>}

        {/* Cosmetics Tab */}
        {tab === 'cosmetics' && (
          <div className="space-y-2">
            {COSMETICS.map((cos) => {
              const owned = player.ownedCosmeticIds.includes(cos.cosmeticId);
              const equipped = player.equippedCosmeticIds.includes(cos.cosmeticId);

              return (
                <div key={cos.cosmeticId} className="bg-black/40 rounded-xl p-3 flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg border-2 border-amber-700/50"
                    style={{ backgroundColor: cos.color }}
                  />
                  <div className="flex-1">
                    <div className="text-amber-200 text-sm font-medium">{cos.name}</div>
                    <div className="flex gap-2 text-xs">
                      <span className="text-amber-600 capitalize">{cos.slot}</span>
                      <span className={rarityColors[cos.rarity]}>{cos.rarity}</span>
                    </div>
                  </div>
                  {owned ? (
                    <button
                      onClick={() => handleEquipCosmetic(cos.cosmeticId)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                        equipped
                          ? 'bg-amber-500/30 text-amber-300'
                          : 'bg-black/30 text-amber-400 hover:bg-black/50'
                      }`}
                    >
                      {equipped ? 'Equipped' : 'Equip'}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBuyCosmetic(cos.cosmeticId, cos.price)}
                      disabled={purchasing || player.coinBank < cos.price}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 disabled:bg-gray-700 text-black disabled:text-gray-500 rounded-lg text-xs font-bold"
                    >
                      {cos.price}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Consumables Tab */}
        {tab === 'consumables' && (
          <div className="space-y-2">
            {CONSUMABLES.map((cons) => {
              const count = getConsumableCount(cons.consumableId);
              const atLimit = count >= cons.stackLimit;

              return (
                <div key={cons.consumableId} className="bg-black/40 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-900/50 flex items-center justify-center text-lg">
                    {cons.effectType === 'coin_magnet' ? '🧲' :
                     cons.effectType === 'score_surge' ? '⚡' :
                     cons.effectType === 'shield_pulse' ? '🛡️' :
                     cons.effectType === 'turbo_burst' ? '🚀' : '🔮'}
                  </div>
                  <div className="flex-1">
                    <div className="text-amber-200 text-sm font-medium">{cons.name}</div>
                    <div className="text-amber-600 text-xs">
                      {cons.duration}s duration | Owned: {count}/{cons.stackLimit}
                    </div>
                  </div>
                  <button
                    onClick={() => handleBuyConsumable(cons.consumableId, cons.price, cons.stackLimit)}
                    disabled={purchasing || player.coinBank < cons.price || atLimit}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 disabled:bg-gray-700 text-black disabled:text-gray-500 rounded-lg text-xs font-bold"
                  >
                    {atLimit ? 'Full' : cons.price}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
