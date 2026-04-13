import { GameEngine } from '../GameEngine';
import { WorldSegment, WorldObstacle, WorldPickup, ActiveBoost } from '../../shared/types';
import { DEFAULT_BIOME } from '../../shared/content/biomes';
import { BOOST_MAP } from '../../shared/content/pickups';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  RENDER_DISTANCE,
  LANE_POSITIONS,
  LANE_WIDTH,
  GROUND_Y,
  HORIZON_Y,
  FOV_FACTOR,
  CAMERA_HEIGHT,
} from '../../shared/constants';

const biome = DEFAULT_BIOME;

export class GameRenderer {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private animId: number | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
  }

  render(engine: GameEngine) {
    const ctx = this.ctx;
    const state = engine.state;
    const playerZ = state.distance;
    const visualLane = engine.getVisualLane();
    const jumpHeight = engine.getJumpHeight();

    // Clear
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
    skyGrad.addColorStop(0, biome.skyColor);
    skyGrad.addColorStop(1, '#FFE4B5');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, HORIZON_Y);

    // Draw distant mountains/dunes
    this.drawBackground(playerZ);

    // Draw ground
    const groundGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, CANVAS_HEIGHT);
    groundGrad.addColorStop(0, biome.bgColor);
    groundGrad.addColorStop(1, '#A0825A');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, HORIZON_Y, CANVAS_WIDTH, CANVAS_HEIGHT - HORIZON_Y);

    // Draw path
    this.drawPath(playerZ);

    // Draw world objects sorted by depth (far to near)
    const allObjects: Array<{ z: number; draw: () => void }> = [];

    for (const seg of engine.segments) {
      for (const obs of seg.obstacles) {
        if (obs.zPosition > playerZ - 5 && obs.zPosition < playerZ + RENDER_DISTANCE) {
          allObjects.push({
            z: obs.zPosition,
            draw: () => this.drawObstacle(obs, playerZ, visualLane),
          });
        }
      }
      for (const pickup of seg.pickups) {
        if (!pickup.collected && pickup.zPosition > playerZ - 3 && pickup.zPosition < playerZ + RENDER_DISTANCE) {
          allObjects.push({
            z: pickup.zPosition,
            draw: () => this.drawPickup(pickup, playerZ, visualLane),
          });
        }
      }
    }

    // Sort far to near
    allObjects.sort((a, b) => b.z - a.z);
    for (const obj of allObjects) {
      obj.draw();
    }

    // Draw player
    this.drawPlayer(visualLane, jumpHeight, state.isSliding, state.isStumbling, state.activeBoosts);

    // Draw walls
    this.drawWalls(playerZ);

    // Draw active boost indicators
    this.drawBoostIndicators(state.activeBoosts);

    // Countdown overlay
    if (state.phase === 'countdown') {
      this.drawCountdown(engine);
    }

    // Stumble flash
    if (state.isStumbling) {
      ctx.fillStyle = 'rgba(255, 0, 0, 0.15)';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
  }

  private project(worldZ: number, playerZ: number, worldX: number = 0): { x: number; y: number; scale: number } {
    const relZ = worldZ - playerZ;
    if (relZ <= 0.5) return { x: CANVAS_WIDTH / 2, y: GROUND_Y, scale: 0 };

    const scale = FOV_FACTOR / relZ;
    const x = CANVAS_WIDTH / 2 + worldX * scale;
    const y = HORIZON_Y + (GROUND_Y - HORIZON_Y) * (FOV_FACTOR / (relZ + FOV_FACTOR / 2));

    return { x, y, scale };
  }

  private drawBackground(playerZ: number) {
    const ctx = this.ctx;
    // Parallax dunes
    const offset = (playerZ * 0.02) % 200;

    ctx.fillStyle = '#D4A855';
    for (let i = 0; i < 5; i++) {
      const x = (i * 200 - offset + 500) % 1000 - 100;
      const h = 20 + Math.sin(i * 1.5) * 15;
      ctx.beginPath();
      ctx.moveTo(x - 120, HORIZON_Y);
      ctx.quadraticCurveTo(x, HORIZON_Y - h, x + 120, HORIZON_Y);
      ctx.fill();
    }

    // Distant structures
    ctx.fillStyle = '#B8860B55';
    for (let i = 0; i < 3; i++) {
      const x = (i * 300 - offset * 0.5 + 400) % 900;
      ctx.fillRect(x, HORIZON_Y - 30 - i * 10, 15, 30 + i * 10);
    }
  }

  private drawPath(playerZ: number) {
    const ctx = this.ctx;

    // Draw perspective path
    for (let z = 0; z < RENDER_DISTANCE; z += 2) {
      const worldZ = playerZ + z;
      const near = this.project(worldZ, playerZ);
      const far = this.project(worldZ + 2, playerZ);

      if (near.scale <= 0 || far.scale <= 0) continue;

      const pathHalfWidth = LANE_WIDTH * 1.8;

      // Path floor
      ctx.fillStyle = z % 8 < 4 ? biome.pathColor : '#B89B55';
      ctx.beginPath();
      ctx.moveTo(near.x - pathHalfWidth * near.scale, near.y);
      ctx.lineTo(far.x - pathHalfWidth * far.scale, far.y);
      ctx.lineTo(far.x + pathHalfWidth * far.scale, far.y);
      ctx.lineTo(near.x + pathHalfWidth * near.scale, near.y);
      ctx.closePath();
      ctx.fill();

      // Lane lines (subtle)
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 1;
      for (let lane = 0; lane < 2; lane++) {
        const laneX = LANE_POSITIONS[lane] + LANE_WIDTH / 2;
        ctx.beginPath();
        ctx.moveTo(near.x + laneX * near.scale * 0.5, near.y);
        ctx.lineTo(far.x + laneX * far.scale * 0.5, far.y);
        ctx.stroke();
      }
    }
  }

  private drawWalls(playerZ: number) {
    const ctx = this.ctx;
    const wallOffset = LANE_WIDTH * 2.2;

    for (let z = 0; z < RENDER_DISTANCE; z += 3) {
      const worldZ = playerZ + z;
      const near = this.project(worldZ, playerZ);
      const far = this.project(worldZ + 3, playerZ);

      if (near.scale <= 0 || far.scale <= 0) continue;

      // Left wall
      const wallH = 40 * near.scale;
      ctx.fillStyle = z % 12 < 6 ? biome.wallColor : '#7A5B10';
      ctx.fillRect(
        near.x - wallOffset * near.scale - 8 * near.scale,
        near.y - wallH,
        8 * near.scale,
        wallH
      );

      // Right wall
      ctx.fillRect(
        near.x + wallOffset * near.scale,
        near.y - wallH,
        8 * near.scale,
        wallH
      );
    }
  }

  private drawObstacle(obs: WorldObstacle, playerZ: number, visualLane: number) {
    const ctx = this.ctx;
    const proj = this.project(obs.zPosition, playerZ, (obs.lane - 1) * LANE_WIDTH * 0.5);

    if (proj.scale <= 0) return;

    const width = obs.width * LANE_WIDTH * proj.scale * 0.4;
    const height = Math.max(obs.height * 25 * proj.scale, 8 * proj.scale);

    ctx.fillStyle = obs.color;
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;

    if (obs.category === 'jump' || obs.category === 'major_death') {
      // Floor-level obstacle
      if (obs.height === 0) {
        // Pit/gap
        ctx.fillStyle = '#1A0A00';
        ctx.fillRect(proj.x - width / 2, proj.y - 3 * proj.scale, width, 6 * proj.scale);
      } else {
        ctx.fillRect(proj.x - width / 2, proj.y - height / 3, width, height / 3);
        ctx.strokeRect(proj.x - width / 2, proj.y - height / 3, width, height / 3);
      }
    } else if (obs.category === 'slide') {
      // Overhead obstacle
      ctx.fillRect(proj.x - width / 2, proj.y - height, width, height * 0.3);
      ctx.strokeRect(proj.x - width / 2, proj.y - height, width, height * 0.3);
      // Support pillars
      ctx.fillStyle = '#555';
      ctx.fillRect(proj.x - width / 2, proj.y - height, 3 * proj.scale, height);
      ctx.fillRect(proj.x + width / 2 - 3 * proj.scale, proj.y - height, 3 * proj.scale, height);
    } else {
      // Lane blocker / timing
      ctx.fillRect(proj.x - width / 2, proj.y - height, width, height);
      ctx.strokeRect(proj.x - width / 2, proj.y - height, width, height);
      // Detail
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(proj.x - width / 4, proj.y - height * 0.7, width / 2, height * 0.1);
    }
  }

  private drawPickup(pickup: WorldPickup, playerZ: number, visualLane: number) {
    const ctx = this.ctx;
    const proj = this.project(pickup.zPosition, playerZ, (pickup.lane - 1) * LANE_WIDTH * 0.5);

    if (proj.scale <= 0) return;

    const size = pickup.type === 'boost' ? 12 * proj.scale : pickup.type === 'specialty_drop' ? 10 * proj.scale : 6 * proj.scale;
    const floatY = proj.y - (pickup.yOffset * 20 * proj.scale);
    const bob = Math.sin(Date.now() / 200 + pickup.zPosition) * 3 * proj.scale;

    ctx.fillStyle = pickup.color;

    if (pickup.type === 'coin') {
      // Coin circle
      ctx.beginPath();
      ctx.arc(proj.x, floatY + bob, size, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (pickup.type === 'boost') {
      // Boost star shape
      ctx.save();
      ctx.translate(proj.x, floatY + bob);
      ctx.rotate(Date.now() / 500);
      this.drawStar(ctx, 0, 0, 5, size, size * 0.5);
      ctx.restore();
      // Glow
      ctx.fillStyle = pickup.color + '40';
      ctx.beginPath();
      ctx.arc(proj.x, floatY + bob, size * 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Specialty drop diamond
      ctx.save();
      ctx.translate(proj.x, floatY + bob);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-size / 2, -size / 2, size, size);
      ctx.restore();
      // Sparkle
      ctx.fillStyle = '#FFFFFF80';
      ctx.beginPath();
      ctx.arc(proj.x + size * 0.3, floatY + bob - size * 0.3, 2 * proj.scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerR: number, innerR: number) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerR);
    ctx.closePath();
    ctx.fill();
  }

  private drawPlayer(visualLane: number, jumpHeight: number, isSliding: boolean, isStumbling: boolean, activeBoosts: ActiveBoost[]) {
    const ctx = this.ctx;
    const playerScreenX = CANVAS_WIDTH / 2 + (visualLane - 1) * LANE_WIDTH * 25;
    const baseY = GROUND_Y - 10;
    const jumpOffset = jumpHeight * 80;
    const playerY = baseY - jumpOffset;

    const bodyWidth = 20;
    const bodyHeight = isSliding ? 20 : 40;
    const yOffset = isSliding ? 20 : 0;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(playerScreenX, baseY + 5, bodyWidth * 0.8, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.save();
    if (isStumbling) {
      ctx.translate(playerScreenX, playerY + yOffset);
      ctx.rotate(Math.sin(Date.now() / 50) * 0.3);
      ctx.translate(-playerScreenX, -(playerY + yOffset));
    }

    // Shield effect
    if (activeBoosts.some(b => b.boostType === 'shield_pulse')) {
      ctx.strokeStyle = '#7DF9FF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(playerScreenX, playerY + yOffset - bodyHeight / 2, bodyWidth + 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Turbo effect
    if (activeBoosts.some(b => b.boostType === 'turbo_burst')) {
      ctx.fillStyle = '#FF450040';
      ctx.beginPath();
      ctx.moveTo(playerScreenX - 8, playerY + yOffset + 5);
      ctx.lineTo(playerScreenX, playerY + yOffset + 30);
      ctx.lineTo(playerScreenX + 8, playerY + yOffset + 5);
      ctx.fill();
    }

    // Main body
    ctx.fillStyle = '#4A90D9';
    ctx.fillRect(
      playerScreenX - bodyWidth / 2,
      playerY + yOffset - bodyHeight,
      bodyWidth,
      bodyHeight
    );

    // Head
    if (!isSliding) {
      ctx.fillStyle = '#FFD4A8';
      ctx.beginPath();
      ctx.arc(playerScreenX, playerY + yOffset - bodyHeight - 8, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Running legs
    if (!isSliding && !isStumbling && jumpHeight === 0) {
      const legPhase = Date.now() / 100;
      ctx.fillStyle = '#333';
      ctx.fillRect(playerScreenX - 6 + Math.sin(legPhase) * 4, playerY + yOffset, 4, 12);
      ctx.fillRect(playerScreenX + 2 - Math.sin(legPhase) * 4, playerY + yOffset, 4, 12);
    }

    ctx.restore();

    // Magnet effect
    if (activeBoosts.some(b => b.boostType === 'coin_magnet')) {
      ctx.strokeStyle = '#FFD70060';
      ctx.lineWidth = 2;
      const radius = 40 + Math.sin(Date.now() / 300) * 10;
      ctx.beginPath();
      ctx.arc(playerScreenX, playerY + yOffset - bodyHeight / 2, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  private drawBoostIndicators(boosts: ActiveBoost[]) {
    const ctx = this.ctx;
    boosts.forEach((boost, i) => {
      const x = 10 + i * 90;
      const y = CANVAS_HEIGHT - 40;
      const pct = boost.remainingTime / boost.totalDuration;
      const boostDef = BOOST_MAP.get(boost.boostType);

      // Background
      ctx.fillStyle = '#00000080';
      ctx.fillRect(x, y, 80, 30);

      // Progress bar
      ctx.fillStyle = boostDef?.color ?? '#fff';
      ctx.fillRect(x, y, 80 * pct, 30);

      // Text
      ctx.fillStyle = '#fff';
      ctx.font = '11px monospace';
      ctx.fillText(boostDef?.icon ?? '?', x + 4, y + 20);
      ctx.fillText(`${boost.remainingTime.toFixed(1)}s`, x + 25, y + 20);
    });
  }

  private drawCountdown(engine: GameEngine) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const remaining = Math.ceil((engine as any).countdownRemaining);
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 80px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      remaining > 0 ? String(remaining) : 'GO!',
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT / 2
    );
    ctx.textAlign = 'start';
  }

  destroy() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
    }
  }
}
