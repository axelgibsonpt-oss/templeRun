import { create } from 'zustand';
import { RunSummary, BoostType } from '../shared/types';

interface GameStore {
  // Auth/Profile
  playerId: string | null;
  displayName: string;
  isAuthenticated: boolean;

  // Game state
  isPlaying: boolean;
  currentScore: number;
  currentCoins: number;
  lastRunSummary: RunSummary | null;
  showSummary: boolean;

  // Active HUD
  activeBoostTypes: BoostType[];

  // Actions
  setPlayer: (playerId: string, displayName: string) => void;
  logout: () => void;
  startPlaying: () => void;
  stopPlaying: () => void;
  updateScore: (distance: number, coins: number) => void;
  setRunSummary: (summary: RunSummary) => void;
  closeSummary: () => void;
  addActiveBoost: (type: BoostType) => void;
  removeActiveBoost: (type: BoostType) => void;
  clearBoosts: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  playerId: null,
  displayName: '',
  isAuthenticated: false,
  isPlaying: false,
  currentScore: 0,
  currentCoins: 0,
  lastRunSummary: null,
  showSummary: false,
  activeBoostTypes: [],

  setPlayer: (playerId, displayName) =>
    set({ playerId, displayName, isAuthenticated: true }),

  logout: () =>
    set({ playerId: null, displayName: '', isAuthenticated: false }),

  startPlaying: () =>
    set({ isPlaying: true, currentScore: 0, currentCoins: 0, activeBoostTypes: [], showSummary: false }),

  stopPlaying: () =>
    set({ isPlaying: false }),

  updateScore: (distance, coins) =>
    set({ currentScore: distance, currentCoins: coins }),

  setRunSummary: (summary) =>
    set({ lastRunSummary: summary, showSummary: true, isPlaying: false }),

  closeSummary: () =>
    set({ showSummary: false }),

  addActiveBoost: (type) =>
    set((state) => ({
      activeBoostTypes: state.activeBoostTypes.includes(type)
        ? state.activeBoostTypes
        : [...state.activeBoostTypes, type],
    })),

  removeActiveBoost: (type) =>
    set((state) => ({
      activeBoostTypes: state.activeBoostTypes.filter((t) => t !== type),
    })),

  clearBoosts: () =>
    set({ activeBoostTypes: [] }),
}));
