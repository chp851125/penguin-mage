import { ELEMENT_SHADES, LAYOUT, PALETTE, SCREEN } from '../core/config.ts';
import type { Element } from '../core/types.ts';
import type { ClearedCell, GameEvent } from '../ui/events.ts';
import { getSprite } from './sprites.ts';

const { cellSize: CELL, boardX: BOARD_X, boardY: BOARD_Y } = LAYOUT;

/** 施法動畫每格秒數；元素珠對飛到結界頂端所需秒數 */
export const CAST = { frame: 0.1, frames: 3, flight: 0.22 } as const;
/** 怪物消失動畫每格秒數與格數 */
const DEATH_FRAME = 0.15;
const DEATH_FRAMES = 3;
const FLASH_TIME = 0.35;
const MAX_FLASH = 0.3;

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  life: number;
  color: string;
  /** 十字閃光點 */
  twinkle: boolean;
};

type Death = { x: number; y: number; element: Element; age: number };

const random = (min: number, max: number) => min + Math.random() * (max - min);

/** 純視覺的動畫狀態；時間只透過 update(dt) 前進 */
export class Effects {
  /** 啟動以來經過的時間（待機動畫用） */
  time = 0;
  /** 距離上一次出現新元素珠對的時間 */
  sinceSpawn = 99;
  /** 距離過關或失敗的時間 */
  sinceResult = 99;
  private particles: Particle[] = [];
  private deaths: Death[] = [];
  private flash = 0;
  private flashStrength = 0;

  handle(event: GameEvent): void {
    switch (event.type) {
      case 'levelStart':
        this.particles = [];
        this.deaths = [];
        this.flash = 0;
        this.sinceResult = 99;
        break;
      case 'spawn':
        this.sinceSpawn = 0;
        break;
      case 'clearStart':
        if (event.chain > 1) {
          this.flash = FLASH_TIME;
          this.flashStrength = Math.min(MAX_FLASH, 0.08 * (event.chain - 1));
        }
        break;
      case 'clearEnd':
        event.cells.forEach((cell) => this.burst(cell));
        break;
      case 'levelClear':
      case 'gameOver':
        this.sinceResult = 0;
        break;
    }
  }

  update(dt: number): void {
    this.time += dt;
    this.sinceSpawn += dt;
    this.sinceResult += dt;
    this.flash = Math.max(0, this.flash - dt);
    for (const p of this.particles) {
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const death of this.deaths) death.age += dt;
    this.deaths = this.deaths.filter((d) => d.age < DEATH_FRAME * DEATH_FRAMES);
  }

  /** 消失動畫與粒子 */
  draw(ctx: CanvasRenderingContext2D): void {
    for (const { x, y, element, age } of this.deaths) {
      const frame = Math.floor(age / DEATH_FRAME);
      ctx.drawImage(getSprite({ kind: 'death', element, frame }), x, y);
    }
    for (const p of this.particles) {
      const x = Math.round(p.x);
      const y = Math.round(p.y);
      ctx.fillStyle = p.color;
      if (!p.twinkle) {
        const size = p.life > 0.25 ? 2 : 1;
        ctx.fillRect(x, y, size, size);
      } else if (Math.floor(p.life * 12) % 2 === 0) {
        ctx.fillRect(x - 2, y, 5, 1);
        ctx.fillRect(x, y - 2, 1, 5);
      } else {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  /** 連鎖時的全畫面微閃 */
  drawFlash(ctx: CanvasRenderingContext2D): void {
    if (this.flash <= 0) return;
    ctx.save();
    ctx.globalAlpha = this.flashStrength * (this.flash / FLASH_TIME);
    ctx.fillStyle = PALETTE.white;
    ctx.fillRect(0, 0, SCREEN.width, SCREEN.height);
    ctx.restore();
  }

  private burst({ x, y, element, monster }: ClearedCell): void {
    const left = BOARD_X + x * CELL;
    const top = BOARD_Y + y * CELL;
    if (monster) this.deaths.push({ x: left, y: top, element, age: 0 });
    const shades = ELEMENT_SHADES[element];
    const colors = [shades.base, shades.light, element === 'fire' ? PALETTE.orange : shades.base];
    const count = monster ? 12 : 6;
    for (let i = 0; i < count; i++) {
      const particle: Particle = {
        x: left + random(2, CELL - 2),
        y: top + random(2, CELL - 2),
        vx: random(-30, 30),
        vy: random(-30, 30),
        gravity: 0,
        life: random(0.3, 0.7),
        color: colors[i % colors.length],
        twinkle: false,
      };
      if (element === 'fire') {
        // 火花：向上飄
        particle.vy = random(-55, -15);
        particle.gravity = -20;
      } else if (element === 'light') {
        // 閃光點：緩慢擴散並閃爍
        particle.vx *= 0.7;
        particle.vy *= 0.7;
        particle.twinkle = i % 2 === 0;
      } else {
        // 水花：向上噴濺後落下
        particle.vx = random(-45, 45);
        particle.vy = random(-70, -20);
        particle.gravity = 220;
      }
      this.particles.push(particle);
    }
  }
}
