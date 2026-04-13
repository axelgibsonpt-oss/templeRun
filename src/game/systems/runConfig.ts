import { BoostType, RunConfig, SkillEffectType } from '../../shared/types';
import { SKILL_NODE_MAP } from '../../shared/content/skillTree';

/**
 * Build a RunConfig from the player's unlocked skill nodes.
 * This transforms persistent progression state into effective gameplay modifiers.
 */
export function buildRunConfig(unlockedNodeIds: string[]): RunConfig {
  const config: RunConfig = {
    coinDensityMod: 1.0,
    coinRarityMod: 1.0,
    specialtyDropChanceMod: 1.0,
    coinClusterChanceMod: 0,
    boostSpawnRateMod: 1.0,
    laneSwitchSpeedMod: 1.0,
    jumpSpeedMod: 1.0,
    slideSpeedMod: 1.0,
    stumbleResistanceMod: 0,
    stumbleRecoveryMod: 1.0,
    boostDurationMods: {
      coin_magnet: 1.0,
      score_surge: 1.0,
      shield_pulse: 1.0,
      turbo_burst: 1.0,
      lucky_scanner: 1.0,
    },
    boostPotencyMods: {
      coin_magnet: 1.0,
      score_surge: 1.0,
      shield_pulse: 1.0,
      turbo_burst: 1.0,
      lucky_scanner: 1.0,
    },
    activeConsumables: [],
  };

  for (const nodeId of unlockedNodeIds) {
    const node = SKILL_NODE_MAP.get(nodeId);
    if (!node) continue;

    applyEffect(config, node.effectType, node.effectValue);
  }

  return config;
}

function applyEffect(config: RunConfig, effectType: SkillEffectType, value: number) {
  switch (effectType) {
    case 'coin_density':
      config.coinDensityMod += value;
      break;
    case 'coin_rarity_weight':
      config.coinRarityMod += value;
      break;
    case 'specialty_drop_chance':
      config.specialtyDropChanceMod += value;
      break;
    case 'coin_cluster_chance':
      config.coinClusterChanceMod += value;
      break;
    case 'boost_spawn_rate':
      config.boostSpawnRateMod += value;
      break;
    case 'lane_switch_speed':
      config.laneSwitchSpeedMod += value;
      break;
    case 'jump_speed':
      config.jumpSpeedMod += value;
      break;
    case 'slide_speed':
      config.slideSpeedMod += value;
      break;
    case 'stumble_resistance':
      config.stumbleResistanceMod += value;
      break;
    case 'stumble_recovery':
      config.stumbleRecoveryMod += value;
      break;
    case 'coin_magnet_duration':
      config.boostDurationMods.coin_magnet += value;
      break;
    case 'coin_magnet_strength':
      config.boostPotencyMods.coin_magnet += value;
      break;
    case 'score_surge_duration':
      config.boostDurationMods.score_surge += value;
      break;
    case 'score_surge_potency':
      config.boostPotencyMods.score_surge += value;
      break;
    case 'shield_pulse_duration':
      config.boostDurationMods.shield_pulse += value;
      break;
    case 'turbo_burst_duration':
      config.boostDurationMods.turbo_burst += value;
      break;
    case 'turbo_burst_potency':
      config.boostPotencyMods.turbo_burst += value;
      break;
    case 'lucky_scanner_duration':
      config.boostDurationMods.lucky_scanner += value;
      break;
    case 'lucky_scanner_potency':
      config.boostPotencyMods.lucky_scanner += value;
      break;
  }
}
