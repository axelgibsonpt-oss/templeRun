import { useGameStore } from '../hooks/useGameStore';
import { COIN_VALUES } from '../shared/constants';
import { BOOST_MAP } from '../shared/content/pickups';
import { SPECIALTY_DROP_MAP } from '../shared/content/pickups';

interface Props {
  onRestart: () => void;
  onHome: () => void;
}

export function RunSummaryScreen({ onRestart, onHome }: Props) {
  const summary = useGameStore((s) => s.lastRunSummary);

  if (!summary) return null;

  const coinBreakdown = [
    { tier: 'Bronze', count: summary.coinsCollected.bronze, value: summary.coinsCollected.bronze * COIN_VALUES.bronze },
    { tier: 'Silver', count: summary.coinsCollected.silver, value: summary.coinsCollected.silver * COIN_VALUES.silver },
    { tier: 'Gold', count: summary.coinsCollected.gold, value: summary.coinsCollected.gold * COIN_VALUES.gold },
    { tier: 'Diamond', count: summary.coinsCollected.diamond, value: summary.coinsCollected.diamond * COIN_VALUES.diamond },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 via-black to-amber-900 flex items-center justify-center p-4">
      <div className="bg-black/70 backdrop-blur rounded-2xl p-6 max-w-md w-full space-y-5">
        <h2 className="text-amber-400 text-2xl font-bold text-center">RUN COMPLETE</h2>

        {/* Main Score */}
        <div className="text-center py-4 bg-amber-900/30 rounded-xl">
          <div className="text-amber-500 text-xs uppercase tracking-wider">Distance</div>
          <div className="text-amber-200 text-4xl font-bold">
            {summary.finalDistanceScore.toLocaleString()}m
          </div>
        </div>

        {/* Duration */}
        <div className="text-center text-amber-500/60 text-sm">
          Duration: {(summary.durationMs / 1000).toFixed(1)}s
        </div>

        {/* Coins */}
        <div className="bg-black/30 rounded-xl p-4 space-y-2">
          <h3 className="text-amber-400 text-sm font-bold">Coins Collected</h3>
          {coinBreakdown.filter(c => c.count > 0).map(c => (
            <div key={c.tier} className="flex justify-between text-sm">
              <span className="text-amber-300">{c.tier}</span>
              <span className="text-amber-100">{c.count} ({c.value} value)</span>
            </div>
          ))}
          <div className="border-t border-amber-700/30 pt-2 flex justify-between font-bold">
            <span className="text-yellow-400">Total</span>
            <span className="text-yellow-300">{summary.totalCoinValue}</span>
          </div>
        </div>

        {/* Boosts Used */}
        {summary.boostsUsed.length > 0 && (
          <div className="bg-black/30 rounded-xl p-4">
            <h3 className="text-amber-400 text-sm font-bold mb-2">Boosts Used</h3>
            <div className="flex flex-wrap gap-2">
              {summary.boostsUsed.map((bt) => {
                const boost = BOOST_MAP.get(bt as any);
                return (
                  <span
                    key={bt}
                    className="px-2 py-1 rounded text-xs"
                    style={{ backgroundColor: boost?.color + '30', color: boost?.color }}
                  >
                    {boost?.icon} {boost?.name?.split('(')[0]?.trim() ?? bt}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Specialty Drops */}
        {summary.specialtyDropsCollected.length > 0 && (
          <div className="bg-black/30 rounded-xl p-4">
            <h3 className="text-amber-400 text-sm font-bold mb-2">Rare Drops Found!</h3>
            <div className="flex flex-wrap gap-2">
              {summary.specialtyDropsCollected.map((dropId, i) => {
                const drop = SPECIALTY_DROP_MAP.get(dropId);
                return (
                  <span
                    key={i}
                    className="px-2 py-1 rounded text-xs font-medium"
                    style={{ backgroundColor: drop?.color + '30', color: drop?.color }}
                  >
                    {drop?.name ?? dropId}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={onRestart}
            className="flex-1 py-3 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-lg transition-colors"
          >
            Run Again
          </button>
          <button
            onClick={onHome}
            className="flex-1 py-3 bg-black/40 border border-amber-700 hover:border-amber-500 text-amber-300 font-bold rounded-lg transition-colors"
          >
            Home
          </button>
        </div>
      </div>
    </div>
  );
}
