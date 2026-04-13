import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../hooks/useGameStore';
import { SKILL_NODES, SKILL_BRANCHES } from '../shared/content/skillTree';
import { SkillNodeDef, SkillBranch } from '../shared/types';
import { Id } from '../../convex/_generated/dataModel';
import { useState } from 'react';

export function SkillTreeScreen() {
  const navigate = useNavigate();
  const playerId = useGameStore((s) => s.playerId);
  const player = useQuery(api.players.getPlayer, playerId ? { playerId: playerId as Id<'players'> } : 'skip');
  const unlockNode = useMutation(api.players.unlockSkillNode);
  const [error, setError] = useState('');
  const [selectedNode, setSelectedNode] = useState<SkillNodeDef | null>(null);

  if (!player) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-900 to-yellow-900 flex items-center justify-center">
        <div className="text-amber-400 animate-pulse">Loading...</div>
      </div>
    );
  }

  const isUnlocked = (nodeId: string) => player.unlockedSkillNodeIds.includes(nodeId);
  const canUnlock = (node: SkillNodeDef) => {
    if (isUnlocked(node.nodeId)) return false;
    if (player.coinBank < node.cost) return false;
    return node.prerequisiteNodeIds.every((id) => isUnlocked(id));
  };

  const handleUnlock = async (node: SkillNodeDef) => {
    if (!playerId) return;
    setError('');
    try {
      await unlockNode({
        playerId: playerId as Id<'players'>,
        nodeId: node.nodeId,
        cost: node.cost,
        prerequisiteNodeIds: node.prerequisiteNodeIds,
      });
      setSelectedNode(null);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const branchColors: Record<SkillBranch, string> = {
    core: '#F59E0B',
    boost: '#3B82F6',
    economy: '#10B981',
    movement: '#EF4444',
  };

  const branchLabels: Record<SkillBranch, string> = {
    core: 'Core Trunk',
    boost: 'Boost Control',
    economy: 'Economy',
    movement: 'Movement',
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 via-amber-800 to-yellow-900 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => navigate('/')} className="text-amber-400 hover:text-amber-300">
            &larr; Back
          </button>
          <h1 className="text-amber-400 text-xl font-bold">Skill Tree</h1>
          <div className="text-yellow-400 text-sm">&#x1F4B0; {player.coinBank}</div>
        </div>

        {error && <div className="text-red-400 text-sm text-center mb-3">{error}</div>}

        {/* Tree branches */}
        {(['core', 'boost', 'economy', 'movement'] as SkillBranch[]).map((branch) => (
          <div key={branch} className="mb-6">
            <h2
              className="text-sm font-bold mb-3 px-2 uppercase tracking-wider"
              style={{ color: branchColors[branch] }}
            >
              {branchLabels[branch]}
            </h2>
            <div className="flex flex-wrap gap-2">
              {SKILL_BRANCHES[branch].map((node) => {
                const unlocked = isUnlocked(node.nodeId);
                const available = canUnlock(node);
                const prereqsMet = node.prerequisiteNodeIds.every(id => isUnlocked(id));

                return (
                  <button
                    key={node.nodeId}
                    onClick={() => setSelectedNode(node)}
                    className={`relative p-3 rounded-xl border-2 transition-all min-w-[120px] text-left ${
                      unlocked
                        ? 'border-current bg-current/10'
                        : available
                        ? 'border-current/50 bg-black/30 hover:bg-black/50 animate-pulse'
                        : prereqsMet
                        ? 'border-gray-600 bg-black/20'
                        : 'border-gray-700/50 bg-black/10 opacity-50'
                    }`}
                    style={{
                      borderColor: unlocked || available ? branchColors[branch] : undefined,
                      color: branchColors[branch],
                    }}
                  >
                    <div className="text-xs font-bold">{node.name}</div>
                    <div className="text-[10px] mt-1 opacity-60">
                      {unlocked ? 'Unlocked' : `${node.cost} coins`}
                    </div>
                    {unlocked && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center text-[8px] text-white">
                        ✓
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Node detail modal */}
        {selectedNode && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setSelectedNode(null)}>
            <div className="bg-gray-900 rounded-2xl p-6 max-w-sm w-full border border-amber-700/30" onClick={e => e.stopPropagation()}>
              <h3 className="text-amber-300 font-bold text-lg">{selectedNode.name}</h3>
              <p className="text-amber-500/70 text-sm mt-2">{selectedNode.description}</p>

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-amber-600">Branch</span>
                  <span className="text-amber-300 capitalize">{selectedNode.branch}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-600">Cost</span>
                  <span className="text-amber-300">{selectedNode.cost} coins</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-600">Effect</span>
                  <span className="text-amber-300">
                    +{(selectedNode.effectValue * 100).toFixed(0)}% {selectedNode.effectType.replace(/_/g, ' ')}
                  </span>
                </div>
                {selectedNode.prerequisiteNodeIds.length > 0 && (
                  <div className="flex justify-between">
                    <span className="text-amber-600">Requires</span>
                    <span className="text-amber-300">
                      {selectedNode.prerequisiteNodeIds.map(id => {
                        const prereq = SKILL_NODES.find(n => n.nodeId === id);
                        return prereq?.name ?? id;
                      }).join(', ')}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                {isUnlocked(selectedNode.nodeId) ? (
                  <div className="flex-1 py-2 text-center text-green-400 font-bold">Already Unlocked</div>
                ) : canUnlock(selectedNode) ? (
                  <button
                    onClick={() => handleUnlock(selectedNode)}
                    className="flex-1 py-2 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-lg"
                  >
                    Unlock ({selectedNode.cost})
                  </button>
                ) : (
                  <div className="flex-1 py-2 text-center text-gray-500 text-sm">
                    {player.coinBank < selectedNode.cost
                      ? 'Not enough coins'
                      : 'Prerequisites not met'}
                  </div>
                )}
                <button
                  onClick={() => setSelectedNode(null)}
                  className="px-4 py-2 bg-black/40 text-amber-400 rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
