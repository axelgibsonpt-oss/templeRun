import {
  WorldSegment,
  WorldObstacle,
  WorldPickup,
  SegmentType,
  RunConfig,
  CoinTier,
  BoostType,
} from '../../shared/types';
import { OBSTACLES_BY_CATEGORY } from '../../shared/content/obstacles';
import { COINS, BOOSTS, SPECIALTY_DROPS } from '../../shared/content/pickups';
import {
  SEGMENT_LENGTH_SHORT,
  SEGMENT_LENGTH_MEDIUM,
  SEGMENT_LENGTH_LONG,
  MIN_OBSTACLE_SPACING,
  BASE_OBSTACLE_DENSITY,
  OBSTACLE_DENSITY_RAMP_RATE,
  MAX_OBSTACLE_DENSITY,
  COIN_SPAWN_DENSITY,
  COIN_LINE_LENGTH_MIN,
  COIN_LINE_LENGTH_MAX,
  COIN_SPACING,
  BOOST_SPAWN_INTERVAL_MIN,
  BOOST_SPAWN_INTERVAL_MAX,
  LANE_COUNT,
  DIFFICULTY_STAGES,
} from '../../shared/constants';

let segmentCounter = 0;
let obstacleCounter = 0;
let pickupCounter = 0;
let lastBoostSpawnDistance = 0;

// Seeded RNG for deterministic spawning
let rngSeed = 42;
function seededRandom(): number {
  rngSeed = (rngSeed * 16807 + 0) % 2147483647;
  return (rngSeed - 1) / 2147483646;
}

export function resetGenerator(seed?: number) {
  segmentCounter = 0;
  obstacleCounter = 0;
  pickupCounter = 0;
  lastBoostSpawnDistance = 0;
  rngSeed = seed ?? (Date.now() % 2147483647);
}

const ALLOWED_TRANSITIONS: Record<SegmentType, SegmentType[]> = {
  straight: ['straight', 'turn_left', 'turn_right', 'long_straight'],
  long_straight: ['straight', 'turn_left', 'turn_right'],
  turn_left: ['straight', 'long_straight'],
  turn_right: ['straight', 'long_straight'],
};

function pickSegmentType(previousType: SegmentType): SegmentType {
  const allowed = ALLOWED_TRANSITIONS[previousType];
  const idx = Math.floor(seededRandom() * allowed.length);
  return allowed[idx];
}

function getSegmentLength(type: SegmentType): number {
  switch (type) {
    case 'long_straight':
      return SEGMENT_LENGTH_LONG;
    case 'turn_left':
    case 'turn_right':
      return SEGMENT_LENGTH_SHORT;
    default:
      return SEGMENT_LENGTH_MEDIUM;
  }
}

function getDifficultyStage(distance: number) {
  let stage = DIFFICULTY_STAGES[0];
  for (const s of DIFFICULTY_STAGES) {
    if (distance >= s.distanceThreshold) {
      stage = s;
    }
  }
  return stage;
}

function generateObstacles(
  segmentStartZ: number,
  segmentLength: number,
  distance: number,
  recentHistory: string[]
): WorldObstacle[] {
  const obstacles: WorldObstacle[] = [];
  const stage = getDifficultyStage(distance);
  const density = Math.min(
    MAX_OBSTACLE_DENSITY,
    BASE_OBSTACLE_DENSITY + OBSTACLE_DENSITY_RAMP_RATE * (distance / 100)
  ) * stage.obstacleMult;

  const numObstacles = Math.max(1, Math.floor(segmentLength * density));
  let lastZ = segmentStartZ + 5; // offset from segment start

  for (let i = 0; i < numObstacles && lastZ < segmentStartZ + segmentLength - 5; i++) {
    const spacing = MIN_OBSTACLE_SPACING + seededRandom() * MIN_OBSTACLE_SPACING;
    const z = lastZ + spacing;
    if (z >= segmentStartZ + segmentLength - 3) break;

    // Pick obstacle category based on weighted random
    const roll = seededRandom();
    let category: 'jump' | 'slide' | 'lane_blocker' | 'timing' | 'major_death';
    if (roll < 0.3) category = 'lane_blocker';
    else if (roll < 0.5) category = 'jump';
    else if (roll < 0.7) category = 'slide';
    else if (roll < 0.85) category = 'timing';
    else category = 'major_death';

    // Avoid repeating the same category too often
    const recentCategories = recentHistory.slice(-3);
    if (recentCategories.filter(c => c === category).length >= 2) {
      category = 'lane_blocker'; // fallback to avoid repetition
    }

    const pool = OBSTACLES_BY_CATEGORY[category];
    const obstacleDef = pool[Math.floor(seededRandom() * pool.length)];

    // For lane blockers, pick 1-2 lanes to block (leave escape route)
    let lane: number;
    if (obstacleDef.width >= 3) {
      lane = 1; // center, full width
    } else {
      lane = Math.floor(seededRandom() * LANE_COUNT);
    }

    // For major death obstacles, they must be avoidable
    if (category === 'major_death') {
      // Major death: always full-width jump or turn required
      // We'll make it a jump obstacle in practice
      lane = 1;
    }

    obstacles.push({
      id: `obs_${obstacleCounter++}`,
      obstacleId: obstacleDef.obstacleId,
      lane,
      zPosition: z,
      category: obstacleDef.category,
      width: obstacleDef.width,
      height: obstacleDef.height,
      color: obstacleDef.color,
    });

    recentHistory.push(category);
    if (recentHistory.length > 5) recentHistory.shift();

    lastZ = z;
  }

  return obstacles;
}

function generatePickups(
  segmentStartZ: number,
  segmentLength: number,
  config: RunConfig,
  obstacles: WorldObstacle[]
): WorldPickup[] {
  const pickups: WorldPickup[] = [];

  // Generate coin lines
  const numCoinLines = Math.floor(segmentLength * COIN_SPAWN_DENSITY * config.coinDensityMod / 10);

  for (let i = 0; i < numCoinLines; i++) {
    const lineStart = segmentStartZ + seededRandom() * (segmentLength - 15) + 5;
    const lane = Math.floor(seededRandom() * LANE_COUNT);
    const lineLength = COIN_LINE_LENGTH_MIN + Math.floor(seededRandom() * (COIN_LINE_LENGTH_MAX - COIN_LINE_LENGTH_MIN));

    // Determine coin tier
    const tierRoll = seededRandom() * 100;
    let adjustedWeights = {
      bronze: 60 / config.coinRarityMod,
      silver: 25 * config.coinRarityMod,
      gold: 10 * config.coinRarityMod,
      diamond: 5 * config.coinRarityMod,
    };
    const totalWeight = adjustedWeights.bronze + adjustedWeights.silver + adjustedWeights.gold + adjustedWeights.diamond;

    let tier: CoinTier = 'bronze';
    let cumulative = 0;
    const normalizedRoll = (tierRoll / 100) * totalWeight;
    cumulative += adjustedWeights.bronze;
    if (normalizedRoll > cumulative) { tier = 'silver'; cumulative += adjustedWeights.silver; }
    if (normalizedRoll > cumulative) { tier = 'gold'; cumulative += adjustedWeights.gold; }
    if (normalizedRoll > cumulative) { tier = 'diamond'; }

    const coinDef = COINS.find(c => c.tier === tier)!;

    for (let j = 0; j < lineLength; j++) {
      const z = lineStart + j * COIN_SPACING;
      if (z >= segmentStartZ + segmentLength) break;

      // Don't place coins on obstacles
      const blocked = obstacles.some(obs =>
        Math.abs(obs.zPosition - z) < 2 && (obs.lane === lane || obs.width >= 3)
      );
      if (blocked) continue;

      pickups.push({
        id: `pickup_${pickupCounter++}`,
        type: 'coin',
        subType: tier,
        lane,
        zPosition: z,
        yOffset: 0.5,
        value: coinDef.value,
        color: coinDef.color,
        collected: false,
      });
    }
  }

  // Generate boost pickup
  const distanceSinceLastBoost = segmentStartZ - lastBoostSpawnDistance;
  const boostInterval = BOOST_SPAWN_INTERVAL_MIN +
    seededRandom() * (BOOST_SPAWN_INTERVAL_MAX - BOOST_SPAWN_INTERVAL_MIN);

  if (distanceSinceLastBoost >= boostInterval / config.boostSpawnRateMod) {
    const boostZ = segmentStartZ + seededRandom() * (segmentLength - 10) + 5;
    const boostLane = Math.floor(seededRandom() * LANE_COUNT);
    const boostDef = BOOSTS[Math.floor(seededRandom() * BOOSTS.length)];

    pickups.push({
      id: `pickup_${pickupCounter++}`,
      type: 'boost',
      subType: boostDef.boostType,
      lane: boostLane,
      zPosition: boostZ,
      yOffset: 1.0,
      value: 0,
      color: boostDef.color,
      collected: false,
    });
    lastBoostSpawnDistance = boostZ;
  }

  // Generate specialty drops (rare)
  if (seededRandom() < 0.15 * config.specialtyDropChanceMod) {
    const dropDef = SPECIALTY_DROPS[Math.floor(seededRandom() * SPECIALTY_DROPS.length)];
    if (seededRandom() < dropDef.baseSpawnChance * config.specialtyDropChanceMod * 10) {
      const dropZ = segmentStartZ + seededRandom() * (segmentLength - 10) + 5;
      pickups.push({
        id: `pickup_${pickupCounter++}`,
        type: 'specialty_drop',
        subType: dropDef.dropId,
        lane: Math.floor(seededRandom() * LANE_COUNT),
        zPosition: dropZ,
        yOffset: 1.2,
        value: 0,
        color: dropDef.color,
        collected: false,
      });
    }
  }

  return pickups;
}

const recentObstacleHistory: string[] = [];

export function generateSegment(
  previousType: SegmentType,
  startZ: number,
  distance: number,
  config: RunConfig
): WorldSegment {
  const type = pickSegmentType(previousType);
  const length = getSegmentLength(type);

  const obstacles = generateObstacles(startZ, length, distance, recentObstacleHistory);
  const pickups = generatePickups(startZ, length, config, obstacles);

  return {
    id: `seg_${segmentCounter++}`,
    type,
    startZ,
    length,
    obstacles,
    pickups,
  };
}
