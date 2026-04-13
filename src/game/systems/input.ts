import { PlayerAction } from '../../shared/types';
import { INPUT_BUFFER_WINDOW } from '../../shared/constants';

export interface InputState {
  actionQueue: QueuedAction[];
  touchStartX: number | null;
  touchStartY: number | null;
}

interface QueuedAction {
  action: PlayerAction;
  timestamp: number;
}

export function createInputState(): InputState {
  return {
    actionQueue: [],
    touchStartX: null,
    touchStartY: null,
  };
}

export function queueAction(state: InputState, action: PlayerAction) {
  const now = performance.now() / 1000;
  // Remove expired actions
  state.actionQueue = state.actionQueue.filter(
    (a) => now - a.timestamp < INPUT_BUFFER_WINDOW
  );
  // Don't queue duplicates
  if (state.actionQueue.some((a) => a.action === action)) return;
  state.actionQueue.push({ action, timestamp: now });
}

export function consumeAction(state: InputState): PlayerAction {
  const now = performance.now() / 1000;
  // Remove expired
  state.actionQueue = state.actionQueue.filter(
    (a) => now - a.timestamp < INPUT_BUFFER_WINDOW
  );
  if (state.actionQueue.length === 0) return 'none';
  return state.actionQueue.shift()!.action;
}

const SWIPE_THRESHOLD = 40; // pixels

export function setupKeyboardInput(inputState: InputState): () => void {
  const handleKeyDown = (e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        queueAction(inputState, 'lane_left');
        e.preventDefault();
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        queueAction(inputState, 'lane_right');
        e.preventDefault();
        break;
      case 'ArrowUp':
      case 'w':
      case 'W':
      case ' ':
        queueAction(inputState, 'jump');
        e.preventDefault();
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        queueAction(inputState, 'slide');
        e.preventDefault();
        break;
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}

export function setupTouchInput(
  canvas: HTMLCanvasElement,
  inputState: InputState
): () => void {
  const handleTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0];
    inputState.touchStartX = touch.clientX;
    inputState.touchStartY = touch.clientY;
    e.preventDefault();
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (inputState.touchStartX === null || inputState.touchStartY === null) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - inputState.touchStartX;
    const dy = touch.clientY - inputState.touchStartY;
    inputState.touchStartX = null;
    inputState.touchStartY = null;

    if (Math.abs(dx) > Math.abs(dy)) {
      // Horizontal swipe
      if (Math.abs(dx) > SWIPE_THRESHOLD) {
        queueAction(inputState, dx > 0 ? 'lane_right' : 'lane_left');
      }
    } else {
      // Vertical swipe
      if (Math.abs(dy) > SWIPE_THRESHOLD) {
        queueAction(inputState, dy < 0 ? 'jump' : 'slide');
      }
    }
    e.preventDefault();
  };

  canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
  canvas.addEventListener('touchend', handleTouchEnd, { passive: false });

  return () => {
    canvas.removeEventListener('touchstart', handleTouchStart);
    canvas.removeEventListener('touchend', handleTouchEnd);
  };
}
