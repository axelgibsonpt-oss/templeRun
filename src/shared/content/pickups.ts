import { BoostDef, CoinDef, SpecialtyDropDef } from '../types';

export const COINS: CoinDef[] = [
  { tier: 'bronze', value: 1, color: '#CD7F32', spawnWeight: 60 },
  { tier: 'silver', value: 5, color: '#C0C0C0', spawnWeight: 25 },
  { tier: 'gold', value: 25, color: '#FFD700', spawnWeight: 10 },
  { tier: 'diamond', value: 100, color: '#B9F2FF', spawnWeight: 5 },
];

export const COIN_MAP = new Map(COINS.map(c => [c.tier, c]));

export const BOOSTS: BoostDef[] = [
  {
    boostType: 'coin_magnet',
    name: 'Force Pull (Coins Edition)',
    description: 'Attracts nearby coins across lane boundaries.',
    baseDuration: 8,
    color: '#FFD700',
    icon: '🧲',
  },
  {
    boostType: 'score_surge',
    name: 'Hyperspace Scoring',
    description: 'Temporarily doubles the rate distance accumulates.',
    baseDuration: 6,
    color: '#00BFFF',
    icon: '⚡',
  },
  {
    boostType: 'shield_pulse',
    name: 'Deflector Shield',
    description: 'Absorbs one deadly collision, converting it to a stumble.',
    baseDuration: 10,
    color: '#7DF9FF',
    icon: '🛡️',
  },
  {
    boostType: 'turbo_burst',
    name: 'Lightspeed Burst',
    description: 'Temporarily increases running speed and invincibility.',
    baseDuration: 5,
    color: '#FF4500',
    icon: '🚀',
  },
  {
    boostType: 'lucky_scanner',
    name: 'Holocron Scanner',
    description: 'Increases odds of rare coins and specialty drops.',
    baseDuration: 7,
    color: '#9B59B6',
    icon: '🔮',
  },
];

export const BOOST_MAP = new Map(BOOSTS.map(b => [b.boostType, b]));

export const SPECIALTY_DROPS: SpecialtyDropDef[] = [
  {
    dropId: 'drop_droid_part',
    name: 'Droid Motivator',
    type: 'droid_part',
    color: '#C0C0C0',
    rarity: 'uncommon',
    baseSpawnChance: 0.03,
  },
  {
    dropId: 'drop_ship_part',
    name: 'Hyperdrive Coupling',
    type: 'ship_part',
    color: '#4682B4',
    rarity: 'rare',
    baseSpawnChance: 0.015,
  },
  {
    dropId: 'drop_saber_crystal',
    name: 'Totally-Not-A-Kyber Crystal',
    type: 'saber_crystal',
    color: '#00FF7F',
    rarity: 'epic',
    baseSpawnChance: 0.005,
  },
  {
    dropId: 'drop_crate_key',
    name: 'Suspicious Crate Key',
    type: 'crate_key',
    color: '#DAA520',
    rarity: 'uncommon',
    baseSpawnChance: 0.025,
  },
  {
    dropId: 'drop_galaxy_fragment',
    name: 'Galaxy Map Fragment',
    type: 'galaxy_fragment',
    color: '#8A2BE2',
    rarity: 'rare',
    baseSpawnChance: 0.01,
  },
];

export const SPECIALTY_DROP_MAP = new Map(SPECIALTY_DROPS.map(d => [d.dropId, d]));
