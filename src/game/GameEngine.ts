import {
  RunState,
  RunConfig,
  WorldSegment,
  ActiveBoost,
  BoostType,
  CoinTier,
  RunSummary,
  PlayerAction,
} from '../shared/types';
import {
  BASE_SPEED,
  MAX_SPEED,
  SPEED_INCREASE_RATE,
  LANE_SWITCH_DURATION,
  JUMP_DURATION,
  SLIDE_DURATION,
  STUMBLE_DURATION,
  STUMBLE_SPEED_PENALTY,
  SEGMENTS_AHEAD,
  LANE_COUNT,
  BOOST_DURATIONS,
  SCORE_SURGE_MULTIPLIER,
  TURBO_SPEED_MULTIPLIER,
  COUNTDOWN_DURATION,
  DIFFICULTY_STAGES,
} from '../shared/constants';
import { generateSegment, resetGenerator } from './systems/segmentGenerator';
import { processCollisions, CollisionResult } from './systems/collision';
import { createInputState, consumeAction, InputState } from './systems/input';

export interface GameCallbacks {
  onScoreUpdate: (distance: number, coins: number) => void;
  onBoostActivated: (boostType: BoostType) => void;
  onBoostExpired: (boostType: BoostType) => void;
  onStumble: () => void;
  onDeath: (summary: RunSummary) => void;
  onCountdownTick: (remaining: number) => void;
  onRunStart: () => void;
}

export class GameEngine {
  state: RunState;
  config: RunConfig;
  segments: WorldSegment[] = [];
  inputState: InputState;
  callbacks: GameCallbacks;
  private lastFrameTime = 0;
  private countdownRemaining = COUNTDOWN_DURATION;
  private animationFrameId: number | null = null;
  private running = false;
  private runId: string;
  private laneSwitchProgress = 0;
  private laneSwitchTarget = 1;
  private paused = false;

  constructor(config: RunConfig, callbacks: GameCallbacks) {
    this.config = config;
    this.callbacks = callbacks;
    this.inputState = createInputState();
    this.runId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    this.state = {
      phase: 'countdown',
      distance: 0,
      speed: BASE_SPEED,
      lane: 1, // center
      isJumping: false,
      jumpProgress: 0,
      isSliding: false,
      slideProgress: 0,
      isStumbling: false,
      stumbleProgress: 0,
      activeBoosts: [],
      coinsCollected: { bronze: 0, silver: 0, gold: 0, diamond: 0 },
      totalCoinValue: 0,
      boostsUsed: [],
      specialtyDropsCollected: [],
      startTime: Date.now(),
      endTime: null,
      endCause: null,
    };

    this.laneSwitchTarget = 1;

    // Initialize segment generator
    resetGenerator();

    // Generate initial segments
    let startZ = 0;
    let prevType: 'straight' = 'straight';
    for (let i = 0; i < SEGMENTS_AHEAD; i++) {
      const seg = generateSegment(prevType, startZ, 0, config);
      this.segments.push(seg);
      startZ += seg.length;
      prevType = seg.type as 'straight';
    }
  }

  start() {
    this.running = true;
    this.lastFrameTime = performance.now();
    this.countdownRemaining = COUNTDOWN_DURATION;
    this.tick = this.tick.bind(this);
    this.animationFrameId = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
    this.lastFrameTime = performance.now();
  }

  isPaused() {
    return this.paused;
  }

  getInputState(): InputState {
    return this.inputState;
  }

  private tick(now: number) {
    if (!this.running) return;

    const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05); // cap dt
    this.lastFrameTime = now;

    if (this.paused) {
      this.animationFrameId = requestAnimationFrame(this.tick);
      return;
    }

    switch (this.state.phase) {
      case 'countdown':
        this.updateCountdown(dt);
        break;
      case 'running':
      case 'stumbling':
        this.updateRunning(dt);
        break;
      case 'dead':
        // Don't update
        return;
    }

    this.animationFrameId = requestAnimationFrame(this.tick);
  }

  private updateCountdown(dt: number) {
    const prevSecond = Math.ceil(this.countdownRemaining);
    this.countdownRemaining -= dt;
    const newSecond = Math.ceil(this.countdownRemaining);

    if (newSecond !== prevSecond && newSecond > 0) {
      this.callbacks.onCountdownTick(newSecond);
    }

    if (this.countdownRemaining <= 0) {
      this.state.phase = 'running';
      this.state.startTime = Date.now();
      this.callbacks.onRunStart();
    }
  }

  private updateRunning(dt: number) {
    // Process input
    const action = consumeAction(this.inputState);
    this.processAction(action);

    // Calculate effective speed
    let effectiveSpeed = this.state.speed;
    if (this.state.isStumbling) {
      effectiveSpeed *= STUMBLE_SPEED_PENALTY;
    }
    if (this.state.activeBoosts.some(b => b.boostType === 'turbo_burst')) {
      effectiveSpeed *= TURBO_SPEED_MULTIPLIER;
    }

    // Move forward
    let distanceDelta = effectiveSpeed * dt;
    if (this.state.activeBoosts.some(b => b.boostType === 'score_surge')) {
      distanceDelta *= SCORE_SURGE_MULTIPLIER;
    }
    this.state.distance += distanceDelta;

    // Speed ramp
    this.state.speed = Math.min(MAX_SPEED, this.state.speed + SPEED_INCREASE_RATE * dt);

    // Update jump/slide/stumble progress
    this.updateMovementStates(dt);

    // Update boosts
    this.updateBoosts(dt);

    // Generate new segments if needed
    this.ensureSegmentsAhead();

    // Clean up old segments
    this.cleanupSegments();

    // Process collisions
    this.handleCollisions();

    // Score callback
    this.callbacks.onScoreUpdate(
      Math.floor(this.state.distance),
      this.state.totalCoinValue
    );
  }

  private processAction(action: PlayerAction) {
    if (action === 'none') return;
    if (this.state.isStumbling) return; // can't act while stumbling

    const switchDuration = LANE_SWITCH_DURATION / this.config.laneSwitchSpeedMod;

    switch (action) {
      case 'lane_left':
        if (this.state.lane > 0 && this.laneSwitchProgress <= 0) {
          this.laneSwitchTarget = this.state.lane - 1;
          this.laneSwitchProgress = switchDuration;
        }
        break;
      case 'lane_right':
        if (this.state.lane < LANE_COUNT - 1 && this.laneSwitchProgress <= 0) {
          this.laneSwitchTarget = this.state.lane + 1;
          this.laneSwitchProgress = switchDuration;
        }
        break;
      case 'jump':
        if (!this.state.isJumping && !this.state.isSliding) {
          this.state.isJumping = true;
          this.state.jumpProgress = JUMP_DURATION / this.config.jumpSpeedMod;
        }
        break;
      case 'slide':
        if (!this.state.isSliding && !this.state.isJumping) {
          this.state.isSliding = true;
          this.state.slideProgress = SLIDE_DURATION / this.config.slideSpeedMod;
        }
        break;
    }
  }

  private updateMovementStates(dt: number) {
    // Lane switch
    if (this.laneSwitchProgress > 0) {
      this.laneSwitchProgress -= dt;
      if (this.laneSwitchProgress <= 0) {
        this.state.lane = this.laneSwitchTarget;
        this.laneSwitchProgress = 0;
      }
    }

    // Jump
    if (this.state.isJumping) {
      this.state.jumpProgress -= dt;
      if (this.state.jumpProgress <= 0) {
        this.state.isJumping = false;
        this.state.jumpProgress = 0;
      }
    }

    // Slide
    if (this.state.isSliding) {
      this.state.slideProgress -= dt;
      if (this.state.slideProgress <= 0) {
        this.state.isSliding = false;
        this.state.slideProgress = 0;
      }
    }

    // Stumble
    if (this.state.isStumbling) {
      this.state.stumbleProgress -= dt * this.config.stumbleRecoveryMod;
      if (this.state.stumbleProgress <= 0) {
        this.state.isStumbling = false;
        this.state.stumbleProgress = 0;
        this.state.phase = 'running';
      }
    }
  }

  private updateBoosts(dt: number) {
    const expired: BoostType[] = [];
    this.state.activeBoosts = this.state.activeBoosts.filter(boost => {
      boost.remainingTime -= dt;
      if (boost.remainingTime <= 0) {
        expired.push(boost.boostType);
        return false;
      }
      return true;
    });

    for (const type of expired) {
      this.callbacks.onBoostExpired(type);
    }
  }

  private activateBoost(boostType: BoostType) {
    // Remove existing boost of same type
    this.state.activeBoosts = this.state.activeBoosts.filter(
      b => b.boostType !== boostType
    );

    const baseDuration = BOOST_DURATIONS[boostType];
    const durationMod = this.config.boostDurationMods[boostType];

    this.state.activeBoosts.push({
      boostType,
      remainingTime: baseDuration * durationMod,
      totalDuration: baseDuration * durationMod,
    });

    if (!this.state.boostsUsed.includes(boostType)) {
      this.state.boostsUsed.push(boostType);
    }

    this.callbacks.onBoostActivated(boostType);
  }

  private ensureSegmentsAhead() {
    const lastSeg = this.segments[this.segments.length - 1];
    const aheadDistance = lastSeg ? lastSeg.startZ + lastSeg.length - this.state.distance : 0;

    while (aheadDistance < 200 || this.segments.length < SEGMENTS_AHEAD) {
      const prevSeg = this.segments[this.segments.length - 1];
      const startZ = prevSeg ? prevSeg.startZ + prevSeg.length : 0;
      const prevType = prevSeg ? prevSeg.type : 'straight' as const;
      const newSeg = generateSegment(prevType, startZ, this.state.distance, this.config);
      this.segments.push(newSeg);
      if (this.segments.length >= SEGMENTS_AHEAD + 3) break;
    }
  }

  private cleanupSegments() {
    while (
      this.segments.length > 2 &&
      this.segments[0].startZ + this.segments[0].length < this.state.distance - 20
    ) {
      this.segments.shift();
    }
  }

  private handleCollisions() {
    // Get active segments near the player
    const nearSegments = this.segments.filter(seg => {
      const segEnd = seg.startZ + seg.length;
      return seg.startZ <= this.state.distance + 5 && segEnd >= this.state.distance - 5;
    });

    for (const seg of nearSegments) {
      const results = processCollisions(
        this.state,
        seg.obstacles,
        seg.pickups,
        this.config
      );

      for (const result of results) {
        switch (result.type) {
          case 'coin':
            this.state.coinsCollected[result.pickup.subType as CoinTier] += 1;
            this.state.totalCoinValue += result.pickup.value;
            break;
          case 'boost':
            this.activateBoost(result.pickup.subType as BoostType);
            break;
          case 'specialty_drop':
            this.state.specialtyDropsCollected.push(result.pickup.subType);
            break;
          case 'stumble':
            this.state.isStumbling = true;
            this.state.stumbleProgress = STUMBLE_DURATION;
            this.state.phase = 'stumbling';
            this.callbacks.onStumble();
            break;
          case 'death':
            this.die(result.obstacle.obstacleId);
            return;
        }
      }
    }
  }

  private die(cause: string) {
    this.state.phase = 'dead';
    this.state.endTime = Date.now();
    this.state.endCause = cause;
    this.running = false;

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    const summary: RunSummary = {
      runId: this.runId,
      playerId: '', // filled in by caller
      finalDistanceScore: Math.floor(this.state.distance),
      coinsCollected: { ...this.state.coinsCollected },
      totalCoinValue: this.state.totalCoinValue,
      boostsUsed: [...this.state.boostsUsed],
      specialtyDropsCollected: [...this.state.specialtyDropsCollected],
      durationMs: (this.state.endTime! - this.state.startTime),
      endedBy: cause,
      createdAt: Date.now(),
    };

    this.callbacks.onDeath(summary);
  }

  // Get the visual lane position (interpolated during switch)
  getVisualLane(): number {
    if (this.laneSwitchProgress > 0) {
      const switchDuration = LANE_SWITCH_DURATION / this.config.laneSwitchSpeedMod;
      const progress = 1 - (this.laneSwitchProgress / switchDuration);
      return this.state.lane + (this.laneSwitchTarget - this.state.lane) * progress;
    }
    return this.state.lane;
  }

  // Get jump height (0 to 1 arc)
  getJumpHeight(): number {
    if (!this.state.isJumping) return 0;
    const totalDuration = JUMP_DURATION / this.config.jumpSpeedMod;
    const progress = 1 - (this.state.jumpProgress / totalDuration);
    return Math.sin(progress * Math.PI); // parabolic arc
  }

  getSlideProgress(): number {
    if (!this.state.isSliding) return 0;
    const totalDuration = SLIDE_DURATION / this.config.slideSpeedMod;
    return 1 - (this.state.slideProgress / totalDuration);
  }
}
