// ============================================================
// Core Types — Shared between frontend, game engine, and backend
// ============================================================

// --- Player & Profile ---
export interface PlayerProfile {
  _id: string;
  playerId: string;
  displayName: string;
  createdAt: number;
  coinBank: number;
  bestDistanceScore: number;
  selectedCharacterId: string;
  equippedCosmeticIds: string[];
  ownedCharacterIds: string[];
  ownedCosmeticIds: string[];
  consumableInventory: ConsumableStack[];
  specialtyDropInventory: SpecialtyDropStack[];
  unlockedSkillNodeIds: string[];
}

export interface ConsumableStack {
  consumableId: string;
  quantity: number;
}

export interface SpecialtyDropStack {
  dropId: string;
  quantity: number;
}

// --- Characters ---
export interface CharacterDef {
  characterId: string;
  name: string;
  parodyName: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  portraitColor: string; // placeholder color
  description: string;
  unlockType: 'free' | 'purchase';
  price: number;
}

// --- Cosmetics ---
export type CosmeticSlot = 'outfit' | 'helmet' | 'visor' | 'trail' | 'accessory';

export interface CosmeticDef {
  cosmeticId: string;
  name: string;
  slot: CosmeticSlot;
  characterCompatibility: string[] | 'all';
  color: string; // placeholder visual
  price: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

// --- Store ---
export interface StoreItemDef {
  storeItemId: string;
  type: 'cosmetic' | 'consumable' | 'character';
  targetId: string;
  price: number;
  availability: 'always' | 'featured';
  featuredWeight: number;
}

// --- Skill Tree ---
export type SkillBranch = 'core' | 'boost' | 'economy' | 'movement';
export type SkillEffectType =
  | 'coin_magnet_duration'
  | 'coin_magnet_strength'
  | 'score_surge_duration'
  | 'score_surge_potency'
  | 'shield_pulse_duration'
  | 'turbo_burst_duration'
  | 'turbo_burst_potency'
  | 'lucky_scanner_duration'
  | 'lucky_scanner_potency'
  | 'boost_spawn_rate'
  | 'coin_density'
  | 'coin_rarity_weight'
  | 'specialty_drop_chance'
  | 'coin_cluster_chance'
  | 'lane_switch_speed'
  | 'jump_speed'
  | 'slide_speed'
  | 'stumble_resistance'
  | 'stumble_recovery';

export interface SkillNodeDef {
  nodeId: string;
  name: string;
  branch: SkillBranch;
  description: string;
  cost: number;
  prerequisiteNodeIds: string[];
  effectType: SkillEffectType;
  effectValue: number;
  tier: number;
  uiPosition: { x: number; y: number };
}

// --- Consumables ---
export type ConsumableEffectType =
  | 'coin_magnet'
  | 'score_surge'
  | 'shield_pulse'
  | 'turbo_burst'
  | 'lucky_scanner';

export interface ConsumableDef {
  consumableId: string;
  name: string;
  effectType: ConsumableEffectType;
  effectValue: number;
  duration: number; // seconds
  price: number;
  stackLimit: number;
}

// --- Boosts ---
export type BoostType = 'coin_magnet' | 'score_surge' | 'shield_pulse' | 'turbo_burst' | 'lucky_scanner';

export interface BoostDef {
  boostType: BoostType;
  name: string;
  description: string;
  baseDuration: number; // seconds
  color: string;
  icon: string; // emoji placeholder
}

// --- Pickups ---
export type CoinTier = 'bronze' | 'silver' | 'gold' | 'diamond';

export interface CoinDef {
  tier: CoinTier;
  value: number;
  color: string;
  spawnWeight: number;
}

export type SpecialtyDropType = 'droid_part' | 'ship_part' | 'saber_crystal' | 'crate_key' | 'galaxy_fragment';

export interface SpecialtyDropDef {
  dropId: string;
  name: string;
  type: SpecialtyDropType;
  color: string;
  rarity: 'uncommon' | 'rare' | 'epic';
  baseSpawnChance: number;
}

// --- Obstacles ---
export type ObstacleCategory = 'jump' | 'slide' | 'lane_blocker' | 'timing' | 'major_death';

export interface ObstacleDef {
  obstacleId: string;
  name: string;
  category: ObstacleCategory;
  lanes: number[]; // which lanes it can occupy (0, 1, 2)
  width: number; // how many lanes it spans
  color: string;
  height: number; // visual height
}

// --- Biome ---
export interface BiomeDef {
  biomeId: string;
  name: string;
  parodyName: string;
  pathColor: string;
  wallColor: string;
  bgColor: string;
  skyColor: string;
}

// --- Segments ---
export type SegmentType = 'straight' | 'turn_left' | 'turn_right' | 'long_straight';

export interface SegmentDef {
  type: SegmentType;
  length: number; // in game units
  allowedNext: SegmentType[];
}

// --- Run State ---
export type PlayerAction = 'lane_left' | 'lane_right' | 'jump' | 'slide' | 'none';

export type RunPhase = 'countdown' | 'running' | 'stumbling' | 'dead' | 'summary';

export interface ActiveBoost {
  boostType: BoostType;
  remainingTime: number;
  totalDuration: number;
}

export interface RunConfig {
  // Modifiers from skill tree
  coinDensityMod: number;
  coinRarityMod: number;
  specialtyDropChanceMod: number;
  coinClusterChanceMod: number;
  boostSpawnRateMod: number;
  laneSwitchSpeedMod: number;
  jumpSpeedMod: number;
  slideSpeedMod: number;
  stumbleResistanceMod: number;
  stumbleRecoveryMod: number;
  boostDurationMods: Record<BoostType, number>;
  boostPotencyMods: Record<BoostType, number>;
  // Active consumables
  activeConsumables: ConsumableEffectType[];
}

export interface RunState {
  phase: RunPhase;
  distance: number;
  speed: number;
  lane: number; // 0, 1, 2
  isJumping: boolean;
  jumpProgress: number;
  isSliding: boolean;
  slideProgress: number;
  isStumbling: boolean;
  stumbleProgress: number;
  activeBoosts: ActiveBoost[];
  coinsCollected: Record<CoinTier, number>;
  totalCoinValue: number;
  boostsUsed: string[];
  specialtyDropsCollected: string[];
  startTime: number;
  endTime: number | null;
  endCause: string | null;
}

// --- Run Summary ---
export interface RunSummary {
  runId: string;
  playerId: string;
  finalDistanceScore: number;
  coinsCollected: Record<CoinTier, number>;
  totalCoinValue: number;
  boostsUsed: string[];
  specialtyDropsCollected: string[];
  durationMs: number;
  endedBy: string;
  createdAt: number;
}

// --- Leaderboard ---
export interface LeaderboardEntry {
  _id: string;
  playerId: string;
  displayName: string;
  score: number;
  characterId: string;
  createdAt: number;
}

// --- Game World Objects ---
export interface WorldObstacle {
  id: string;
  obstacleId: string;
  lane: number;
  zPosition: number;
  category: ObstacleCategory;
  width: number;
  height: number;
  color: string;
}

export interface WorldPickup {
  id: string;
  type: 'coin' | 'boost' | 'specialty_drop';
  subType: string;
  lane: number;
  zPosition: number;
  yOffset: number; // for floating pickups
  value: number;
  color: string;
  collected: boolean;
}

export interface WorldSegment {
  id: string;
  type: SegmentType;
  startZ: number;
  length: number;
  obstacles: WorldObstacle[];
  pickups: WorldPickup[];
}
