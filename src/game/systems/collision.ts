import { RunState, WorldObstacle, WorldPickup, RunConfig, ActiveBoost, BoostType } from '../../shared/types';
import {
  LANE_POSITIONS,
  OBSTACLE_HIT_TOLERANCE,
  STUMBLE_DURATION,
  COIN_MAGNET_RANGE,
  LANE_WIDTH,
  BOOST_DURATIONS,
  SHIELD_DOWNGRADE,
} from '../../shared/constants';

export type CollisionResult =
  | { type: 'none' }
  | { type: 'coin'; pickup: WorldPickup }
  | { type: 'boost'; pickup: WorldPickup }
  | { type: 'specialty_drop'; pickup: WorldPickup }
  | { type: 'stumble'; obstacle: WorldObstacle }
  | { type: 'death'; obstacle: WorldObstacle };

export function evaluatePickupCollisions(
  playerZ: number,
  playerLane: number,
  isJumping: boolean,
  pickups: WorldPickup[],
  activeBoosts: ActiveBoost[]
): CollisionResult[] {
  const results: CollisionResult[] = [];
  const hasMagnet = activeBoosts.some(b => b.boostType === 'coin_magnet');
  const magnetRange = hasMagnet ? COIN_MAGNET_RANGE * LANE_WIDTH : 0;

  for (const pickup of pickups) {
    if (pickup.collected) continue;

    const zDist = Math.abs(pickup.zPosition - playerZ);
    if (zDist > 2) continue;

    const laneDist = Math.abs(pickup.lane - playerLane);

    // Normal collection range or magnet range
    const inRange = laneDist === 0 || (hasMagnet && laneDist * LANE_WIDTH <= magnetRange);

    if (inRange) {
      pickup.collected = true;
      if (pickup.type === 'coin') {
        results.push({ type: 'coin', pickup });
      } else if (pickup.type === 'boost') {
        results.push({ type: 'boost', pickup });
      } else if (pickup.type === 'specialty_drop') {
        results.push({ type: 'specialty_drop', pickup });
      }
    }
  }

  return results;
}

export function evaluateObstacleCollision(
  playerZ: number,
  playerLane: number,
  isJumping: boolean,
  isSliding: boolean,
  isTurbo: boolean,
  obstacle: WorldObstacle
): CollisionResult {
  const zDist = Math.abs(obstacle.zPosition - playerZ);
  if (zDist > OBSTACLE_HIT_TOLERANCE) return { type: 'none' };

  // Check if player is in the obstacle's lane range
  const obstacleCenter = obstacle.lane;
  const halfWidth = Math.floor(obstacle.width / 2);
  const laneDist = Math.abs(playerLane - obstacleCenter);

  if (obstacle.width >= 3) {
    // Full-width obstacle
  } else if (laneDist > halfWidth) {
    return { type: 'none' }; // Not in the obstacle's lane
  }

  // Turbo = invincible
  if (isTurbo) return { type: 'none' };

  // Jump obstacles: dodged by jumping
  if (obstacle.category === 'jump' && isJumping) return { type: 'none' };

  // Slide obstacles: dodged by sliding
  if (obstacle.category === 'slide' && isSliding) return { type: 'none' };

  // Lane blockers: dodged by being in a different lane
  if (obstacle.category === 'lane_blocker' && laneDist > halfWidth) {
    return { type: 'none' };
  }

  // Major death: can only be dodged by jump (for pits) or avoided
  if (obstacle.category === 'major_death') {
    if (isJumping && obstacle.height === 0) return { type: 'none' }; // jumped over pit
    return { type: 'death', obstacle };
  }

  // Timing hazards: simplified — treat as lane blocker
  if (obstacle.category === 'timing' && laneDist > halfWidth) {
    return { type: 'none' };
  }

  // If we hit a jump obstacle without jumping, or slide obstacle without sliding = stumble
  if (obstacle.category === 'jump' || obstacle.category === 'slide') {
    return { type: 'stumble', obstacle };
  }

  // Lane blockers direct hit
  return { type: 'stumble', obstacle };
}

export function processCollisions(
  state: RunState,
  obstacles: WorldObstacle[],
  pickups: WorldPickup[],
  config: RunConfig
): CollisionResult[] {
  const results: CollisionResult[] = [];
  const isTurbo = state.activeBoosts.some(b => b.boostType === 'turbo_burst');
  const hasShield = state.activeBoosts.some(b => b.boostType === 'shield_pulse');

  // Pickup collisions
  const pickupResults = evaluatePickupCollisions(
    state.distance,
    state.lane,
    state.isJumping,
    pickups,
    state.activeBoosts
  );
  results.push(...pickupResults);

  // Obstacle collisions (only if not already stumbling)
  if (!state.isStumbling) {
    for (const obstacle of obstacles) {
      const result = evaluateObstacleCollision(
        state.distance,
        state.lane,
        state.isJumping,
        state.isSliding,
        isTurbo,
        obstacle
      );

      if (result.type === 'death') {
        if (hasShield && SHIELD_DOWNGRADE) {
          // Shield absorbs death, converts to stumble
          const shieldIdx = state.activeBoosts.findIndex(b => b.boostType === 'shield_pulse');
          if (shieldIdx >= 0) {
            state.activeBoosts.splice(shieldIdx, 1);
          }
          results.push({ type: 'stumble', obstacle: result.obstacle });
        } else {
          results.push(result);
        }
        break;
      }

      if (result.type === 'stumble') {
        // Stumble resistance check
        if (Math.random() < config.stumbleResistanceMod) {
          continue; // Resisted!
        }
        results.push(result);
        break;
      }
    }
  }

  return results;
}
