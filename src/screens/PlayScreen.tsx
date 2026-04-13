import { useEffect, useRef, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useGameStore } from '../hooks/useGameStore';
import { GameEngine } from '../game/GameEngine';
import { GameRenderer } from '../game/renderer/GameRenderer';
import { buildRunConfig } from '../game/systems/runConfig';
import { setupKeyboardInput, setupTouchInput } from '../game/systems/input';
import { RunSummary, BoostType } from '../shared/types';
import { BOOST_MAP } from '../shared/content/pickups';
import { Id } from '../../convex/_generated/dataModel';
import { RunSummaryScreen } from './RunSummaryScreen';

export function PlayScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const rendererRef = useRef<GameRenderer | null>(null);
  const rafRef = useRef<number | null>(null);
  const navigate = useNavigate();

  const playerId = useGameStore((s) => s.playerId);
  const displayName = useGameStore((s) => s.displayName);
  const isPlaying = useGameStore((s) => s.isPlaying);
  const updateScore = useGameStore((s) => s.updateScore);
  const setRunSummary = useGameStore((s) => s.setRunSummary);
  const showSummary = useGameStore((s) => s.showSummary);
  const currentScore = useGameStore((s) => s.currentScore);
  const currentCoins = useGameStore((s) => s.currentCoins);
  const activeBoostTypes = useGameStore((s) => s.activeBoostTypes);
  const addActiveBoost = useGameStore((s) => s.addActiveBoost);
  const removeActiveBoost = useGameStore((s) => s.removeActiveBoost);
  const clearBoosts = useGameStore((s) => s.clearBoosts);
  const startPlaying = useGameStore((s) => s.startPlaying);

  const player = useQuery(api.players.getPlayer, playerId ? { playerId: playerId as Id<'players'> } : 'skip');
  const persistRewards = useMutation(api.players.persistRunRewards);
  const submitScore = useMutation(api.leaderboard.submitScore);

  const [isPaused, setIsPaused] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(3);
  const [gamePhase, setGamePhase] = useState<'countdown' | 'running' | 'dead'>('countdown');

  const handleDeath = useCallback(async (summary: RunSummary) => {
    setGamePhase('dead');
    summary.playerId = playerId ?? '';

    // Persist rewards
    if (playerId) {
      try {
        await persistRewards({
          playerId: playerId as Id<'players'>,
          runId: summary.runId,
          totalCoinValue: summary.totalCoinValue,
          finalDistanceScore: summary.finalDistanceScore,
          coinsCollected: summary.coinsCollected,
          boostsUsed: summary.boostsUsed,
          specialtyDropsCollected: summary.specialtyDropsCollected,
          durationMs: summary.durationMs,
          endedBy: summary.endedBy,
        });

        // Submit to leaderboard
        if (summary.finalDistanceScore >= 50) {
          await submitScore({
            playerId: playerId as Id<'players'>,
            displayName: displayName,
            score: summary.finalDistanceScore,
            characterId: player?.selectedCharacterId ?? 'char_obi',
          });
        }
      } catch (e) {
        console.error('Failed to persist run:', e);
      }
    }

    setRunSummary(summary);
    clearBoosts();
  }, [playerId, displayName, player, persistRewards, submitScore, setRunSummary, clearBoosts]);

  useEffect(() => {
    if (!canvasRef.current || !player) return;

    const canvas = canvasRef.current;
    const config = buildRunConfig(player.unlockedSkillNodeIds);

    const engine = new GameEngine(config, {
      onScoreUpdate: (distance, coins) => {
        updateScore(distance, coins);
      },
      onBoostActivated: (type) => {
        addActiveBoost(type);
      },
      onBoostExpired: (type) => {
        removeActiveBoost(type);
      },
      onStumble: () => {},
      onDeath: handleDeath,
      onCountdownTick: (remaining) => {
        setCountdown(remaining);
      },
      onRunStart: () => {
        setCountdown(null);
        setGamePhase('running');
      },
    });

    const renderer = new GameRenderer(canvas);
    engineRef.current = engine;
    rendererRef.current = renderer;

    // Setup input
    const cleanupKeyboard = setupKeyboardInput(engine.getInputState());
    const cleanupTouch = setupTouchInput(canvas, engine.getInputState());

    // Start engine
    engine.start();

    // Render loop
    const renderLoop = () => {
      renderer.render(engine);
      rafRef.current = requestAnimationFrame(renderLoop);
    };
    rafRef.current = requestAnimationFrame(renderLoop);

    return () => {
      engine.stop();
      renderer.destroy();
      cleanupKeyboard();
      cleanupTouch();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [player, handleDeath]);

  const handlePause = () => {
    if (!engineRef.current) return;
    if (isPaused) {
      engineRef.current.resume();
      setIsPaused(false);
    } else {
      engineRef.current.pause();
      setIsPaused(true);
    }
  };

  const handleRestart = () => {
    // Reload the play screen
    clearBoosts();
    startPlaying();
    setGamePhase('countdown');
    setCountdown(3);
    setIsPaused(false);

    if (engineRef.current) {
      engineRef.current.stop();
    }
    if (rendererRef.current) {
      rendererRef.current.destroy();
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }

    // Force re-mount by navigating
    navigate('/play', { replace: true });
    window.location.reload();
  };

  if (showSummary) {
    return <RunSummaryScreen onRestart={handleRestart} onHome={() => navigate('/')} />;
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center relative">
      {/* HUD */}
      <div className="absolute top-0 left-0 right-0 z-10 flex justify-between items-start p-3">
        <div className="space-y-1">
          <div className="bg-black/60 rounded-lg px-3 py-1 text-amber-400 font-mono text-lg">
            {currentScore.toLocaleString()}m
          </div>
          <div className="bg-black/60 rounded-lg px-3 py-1 text-yellow-400 font-mono text-sm flex items-center gap-1">
            <span>&#x1F4B0;</span> {currentCoins}
          </div>
        </div>

        <button
          onClick={handlePause}
          className="bg-black/60 rounded-lg px-3 py-2 text-amber-300 hover:text-white transition-colors"
        >
          {isPaused ? '▶' : '⏸'}
        </button>
      </div>

      {/* Active Boosts HUD */}
      {activeBoostTypes.length > 0 && (
        <div className="absolute top-16 left-3 z-10 flex gap-2">
          {activeBoostTypes.map((type) => {
            const boost = BOOST_MAP.get(type);
            return (
              <div
                key={type}
                className="bg-black/60 rounded-lg px-2 py-1 text-xs flex items-center gap-1"
                style={{ color: boost?.color ?? '#fff' }}
              >
                {boost?.icon} {boost?.name?.split(' ')[0]}
              </div>
            );
          })}
        </div>
      )}

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-full"
        style={{ imageRendering: 'auto' }}
      />

      {/* Pause overlay */}
      {isPaused && (
        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-20">
          <h2 className="text-amber-400 text-3xl font-bold mb-8">PAUSED</h2>
          <div className="space-y-3">
            <button
              onClick={handlePause}
              className="w-48 py-3 bg-amber-600 hover:bg-amber-500 text-black font-bold rounded-lg"
            >
              Resume
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-48 py-3 bg-black/40 border border-amber-700 hover:border-amber-500 text-amber-300 font-bold rounded-lg"
            >
              Quit to Menu
            </button>
          </div>
        </div>
      )}

      {/* Mobile controls hint */}
      <div className="absolute bottom-4 left-0 right-0 text-center text-amber-600/40 text-xs">
        Arrow keys or WASD to move | Swipe on touch
      </div>
    </div>
  );
}
