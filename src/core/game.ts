import { countMonsters, findMatches, gravityStep, removeCells, type Board } from './board.ts';
import { TIMING } from './config.ts';
import { placeMonsters } from './monsters.ts';
import {
  fits,
  lockPair,
  randomElements,
  spawnPair,
  tryMove,
  tryRotate,
  type Pair,
  type Rotation,
} from './pair.ts';
import { fallInterval, monsterScore } from './scoring.ts';
import type { Element, Rng, Speed } from './types.ts';

export type GameStatus = 'playing' | 'paused' | 'levelClear' | 'gameOver';

/** falling：操作元素珠對；clearing：消除閃爍中；settling：逐格下落中 */
export type GamePhase = 'falling' | 'clearing' | 'settling';

/**
 * 遊戲狀態機。不使用任何計時器，時間只透過 update(dt) 前進。
 */
export class Game {
  readonly speed: Speed;
  level: number;
  score = 0;
  status: GameStatus = 'playing';
  phase: GamePhase = 'falling';
  board: Board = [];
  /** 落下中的元素珠對；非 falling 階段為 null */
  active: Pair | null = null;
  next: [Element, Element];
  monstersLeft = 0;
  /** 正在閃爍、即將消除的格子 */
  clearing: number[] = [];
  /** 目前階段已經過的時間 */
  timer = 0;
  /** 本關已落下的對數 */
  pairsDropped = 0;

  private softDrop = false;
  /** 出現新元素珠對時 ↓ 仍按著：放開再按之前不加速 */
  private softDropBlocked = false;
  /** 本次動作（含連鎖）已消除的怪物數 */
  private combo = 0;
  private readonly rng: Rng;

  constructor(level: number, speed: Speed, rng: Rng = Math.random) {
    this.level = level;
    this.speed = speed;
    this.rng = rng;
    this.next = randomElements(rng);
    this.startLevel();
  }

  /** 過關後進入下一關，分數累計 */
  nextLevel(): void {
    if (this.status !== 'levelClear') return;
    this.level++;
    this.startLevel();
  }

  pause(): void {
    if (this.status === 'playing') this.status = 'paused';
  }

  resume(): void {
    if (this.status === 'paused') this.status = 'playing';
  }

  move(dx: -1 | 1): void {
    if (!this.controllable()) return;
    this.active = tryMove(this.board, this.active!, dx, 0) ?? this.active;
  }

  rotate(rotation: Rotation): void {
    if (!this.controllable()) return;
    this.active = tryRotate(this.board, this.active!, rotation) ?? this.active;
  }

  setSoftDrop(on: boolean): void {
    this.softDrop = on;
    if (!on) this.softDropBlocked = false;
  }

  update(dt: number): void {
    if (this.status !== 'playing') return;
    this.timer += dt;
    switch (this.phase) {
      case 'falling':
        this.updateFalling(dt);
        break;
      case 'clearing':
        if (this.timer >= TIMING.clearDelay) this.finishClearing();
        break;
      case 'settling':
        if (this.timer >= TIMING.settleInterval) {
          this.timer = 0;
          // 掉到定位後檢查是否形成連鎖
          if (!gravityStep(this.board)) this.resolve();
        }
        break;
    }
  }

  private controllable(): boolean {
    return this.status === 'playing' && this.phase === 'falling' && this.active !== null;
  }

  private startLevel(): void {
    this.board = placeMonsters(this.level, this.rng);
    this.monstersLeft = countMonsters(this.board);
    this.pairsDropped = 0;
    this.clearing = [];
    this.status = 'playing';
    this.spawn();
  }

  private spawn(): void {
    const pair = spawnPair(this.next);
    this.next = randomElements(this.rng);
    this.phase = 'falling';
    this.timer = 0;
    this.combo = 0;
    this.softDropBlocked = this.softDrop;
    if (fits(this.board, pair)) {
      this.active = pair;
    } else {
      this.active = null;
      this.status = 'gameOver';
    }
  }

  private updateFalling(dt: number): void {
    if (!this.active) return;
    const normal = fallInterval(this.speed, this.pairsDropped);
    const fast = this.softDrop && !this.softDropBlocked;
    const interval = fast ? Math.min(TIMING.softDropInterval, normal) : normal;
    if (this.timer < interval) return;
    // 一次最多走一格，避免剛按下加速時瞬間跳好幾格
    this.timer = Math.min(this.timer - interval, dt);
    const moved = tryMove(this.board, this.active, 0, 1);
    if (moved) {
      this.active = moved;
      return;
    }
    lockPair(this.board, this.active);
    this.active = null;
    this.pairsDropped++;
    this.resolve();
  }

  /** 盤面穩定後的判定：有可消除的就閃爍，否則出下一對 */
  private resolve(): void {
    this.timer = 0;
    this.clearing = findMatches(this.board);
    if (this.clearing.length > 0) {
      this.phase = 'clearing';
    } else {
      this.spawn();
    }
  }

  private finishClearing(): void {
    const monsters = removeCells(this.board, this.clearing);
    this.score += monsterScore(this.combo, monsters, this.speed);
    this.combo += monsters;
    this.monstersLeft -= monsters;
    this.clearing = [];
    this.timer = 0;
    if (this.monstersLeft === 0) {
      this.status = 'levelClear';
    } else {
      this.phase = 'settling';
    }
  }
}
