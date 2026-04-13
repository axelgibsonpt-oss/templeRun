import { ConsumableDef } from '../types';

export const CONSUMABLES: ConsumableDef[] = [
  {
    consumableId: 'cons_magnet',
    name: 'Force Pull Canister',
    effectType: 'coin_magnet',
    effectValue: 1.0,
    duration: 10,
    price: 50,
    stackLimit: 5,
  },
  {
    consumableId: 'cons_surge',
    name: 'Hyperspace Injector',
    effectType: 'score_surge',
    effectValue: 1.0,
    duration: 8,
    price: 75,
    stackLimit: 5,
  },
  {
    consumableId: 'cons_shield',
    name: 'Portable Deflector',
    effectType: 'shield_pulse',
    effectValue: 1.0,
    duration: 12,
    price: 100,
    stackLimit: 3,
  },
  {
    consumableId: 'cons_turbo',
    name: 'Nitro Booster Pack',
    effectType: 'turbo_burst',
    effectValue: 1.0,
    duration: 6,
    price: 80,
    stackLimit: 5,
  },
  {
    consumableId: 'cons_lucky',
    name: 'Holocron Amplifier',
    effectType: 'lucky_scanner',
    effectValue: 1.0,
    duration: 9,
    price: 60,
    stackLimit: 5,
  },
];

export const CONSUMABLE_MAP = new Map(CONSUMABLES.map(c => [c.consumableId, c]));
