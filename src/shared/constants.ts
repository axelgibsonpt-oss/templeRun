// ============================================================
// Game Constants — Single source of truth for all tuning values
// ============================================================

// --- Lanes ---
export const LANE_COUNT = 3;
export const LANE_WIDTH = 2.0;
export const LANE_POSITIONS = [-LANE_WIDTH, 0, LANE_WIDTH]; // left, center, right

// --- Movement Timing ---
export const BASE_SPEED = 8; // units per second
export const MAX_SPEED = 25;
export const SPEED_INCREASE_RATE = 0.15; // per second
export const LANE_SWITCH_DURATION = 0.18; // seconds
export const JUMP_DURATION = 0.5;
export const SLIDE_DURATION = 0.6;
export const STUMBLE_DURATION = 0.8;
export const STUMBLE_SPEED_PENALTY = 0.4; // multiplier during stumble
export const INPUT_BUFFER_WINDOW = 0.15; // seconds to queue next input

// --- Segments ---
export const SEGMENT_LENGTH_SHORT = 30;
export const SEGMENT_LENGTH_MEDIUM = 50;
export const SEGMENT_LENGTH_LONG = 80;
export const SEGMENTS_AHEAD = 5; // how many segments to keep generated ahead
export const SEGMENTS_BEHIND_CLEANUP = 2; // cleanup segments behind player

// --- Obstacles ---
export const MIN_OBSTACLE_SPACING = 6; // minimum distance between obstacles
export const BASE_OBSTACLE_DENSITY = 0.12; // obstacles per unit at base difficulty
export const MAX_OBSTACLE_DENSITY = 0.25;
export const OBSTACLE_DENSITY_RAMP_RATE = 0.002; // increase per 100 distance
export const RECENT_OBSTACLE_HISTORY = 5; // track recent to avoid repetition
export const OBSTACLE_HIT_TOLERANCE = 0.8; // collision box shrink for fairness

// --- Pickups ---
export const COIN_SPAWN_DENSITY = 0.3; // coins per unit at base
export const COIN_LINE_LENGTH_MIN = 3;
export const COIN_LINE_LENGTH_MAX = 8;
export const COIN_SPACING = 1.5;
export const BOOST_SPAWN_INTERVAL_MIN = 80; // min distance between boost spawns
export const BOOST_SPAWN_INTERVAL_MAX = 200;
export const SPECIALTY_DROP_BASE_CHANCE = 0.02; // per pickup opportunity

// --- Coin Values ---
export const COIN_VALUES = {
  bronze: 1,
  silver: 5,
  gold: 25,
  diamond: 100,
} as const;

export const COIN_SPAWN_WEIGHTS = {
  bronze: 60,
  silver: 25,
  gold: 10,
  diamond: 5,
} as const;

// --- Boost Durations ---
export const BOOST_DURATIONS = {
  coin_magnet: 8,
  score_surge: 6,
  shield_pulse: 10,
  turbo_burst: 5,
  lucky_scanner: 7,
} as const;

// --- Difficulty ---
export const DIFFICULTY_STAGES = [
  { distanceThreshold: 0, speedMult: 1.0, obstacleMult: 1.0 },
  { distanceThreshold: 200, speedMult: 1.15, obstacleMult: 1.1 },
  { distanceThreshold: 500, speedMult: 1.3, obstacleMult: 1.2 },
  { distanceThreshold: 1000, speedMult: 1.5, obstacleMult: 1.35 },
  { distanceThreshold: 2000, speedMult: 1.7, obstacleMult: 1.5 },
  { distanceThreshold: 4000, speedMult: 1.9, obstacleMult: 1.65 },
  { distanceThreshold: 8000, speedMult: 2.1, obstacleMult: 1.8 },
] as const;

// --- Scoring ---
export const SCORE_SURGE_MULTIPLIER = 2.0;

// --- Coin Magnet ---
export const COIN_MAGNET_RANGE = 2.5; // lanes

// --- Turbo ---
export const TURBO_SPEED_MULTIPLIER = 1.5;

// --- Shield ---
export const SHIELD_DOWNGRADE = true; // converts death to stumble

// --- Lucky Scanner ---
export const LUCKY_RARITY_BOOST = 2.0; // multiplier on rare coin weights

// --- Rendering ---
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;
export const RENDER_DISTANCE = 80; // how far ahead to render
export const CAMERA_HEIGHT = 4;
export const CAMERA_DISTANCE = 6; // behind player
export const FOV_FACTOR = 300; // perspective projection factor
export const GROUND_Y = 450; // ground line on screen (y-axis)
export const HORIZON_Y = 200; // horizon line on screen

// --- UI ---
export const COUNTDOWN_DURATION = 3; // seconds before run starts
export const MIN_LEADERBOARD_DISTANCE = 50; // min distance to submit to leaderboard

// --- Profile Defaults ---
export const STARTING_COINS = 100;
export const STARTING_CHARACTER = 'char_obi';
export const DEFAULT_DISPLAY_NAME = 'Runner';
