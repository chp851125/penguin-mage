import { LEVEL, SPEED_ORDER, TIMING } from '../core/config.ts';
import { Game, type GameStatus } from '../core/game.ts';
import type { Speed } from '../core/types.ts';
import type { Command } from '../input/keyboard.ts';

export const MENU_ROWS = ['level', 'speed', 'music', 'start'] as const;

/** 背景音樂選項；最後一項為關閉 */
export const MUSIC_OPTIONS = ['1', '2', '關閉'] as const;
export const MUSIC_OFF = MUSIC_OPTIONS.length - 1;

export type OverlayStatus = Exclude<GameStatus, 'playing'>;

/** 各種遮罩畫面的選項；第二項一律為回到選單 */
export const OVERLAY_OPTIONS: Record<OverlayStatus, readonly [string, string]> = {
  paused: ['繼續', '回到選單'],
  levelClear: ['下一關', '回到選單'],
  gameOver: ['再來一次', '回到選單'],
};

/** 滑鼠可點選的操作 */
export type ClickAction =
  | { type: 'row'; row: number }
  | { type: 'level'; step: -1 | 1 }
  | { type: 'speed'; speed: Speed }
  | { type: 'music'; music: number }
  | { type: 'start' }
  | { type: 'overlay'; choice: number };

/**
 * 選單與畫面切換。game 為 null 時顯示標題選單。
 * 所有狀態（含最高分）只存在記憶體。
 */
export class App {
  game: Game | null = null;
  startLevel: number = LEVEL.minStart;
  speed: Speed = 'medium';
  menuRow = 0;
  /** 背景音樂選擇：MUSIC_OPTIONS 的索引 */
  music = 0;
  /** M 鍵靜音（音樂與音效） */
  muted = false;
  overlayChoice = 0;
  bestScore = 0;
  /** 過關或失敗後經過的時間，用來避免連按時誤觸結算選項 */
  private resultAge = 0;

  handle(command: Command): void {
    if (command === 'mute') this.muted = !this.muted;
    else if (!this.game) this.handleMenu(command);
    else if (this.game.status === 'playing') this.handlePlaying(this.game, command);
    else this.handleOverlay(this.game, this.game.status, command);
  }

  click(action: ClickAction): void {
    if (action.type === 'overlay') {
      if (!this.game || this.game.status === 'playing') return;
      this.overlayChoice = action.choice;
      this.handle('confirm');
      return;
    }
    if (this.game) return;
    if (action.type === 'row') {
      this.menuRow = action.row;
      return;
    }
    this.menuRow = MENU_ROWS.indexOf(action.type);
    if (action.type === 'level') this.adjust(action.step);
    else if (action.type === 'speed') this.speed = action.speed;
    else if (action.type === 'music') this.music = action.music;
    else this.start();
  }

  pause(): void {
    if (this.game?.status !== 'playing') return;
    this.game.pause();
    this.overlayChoice = 0;
  }

  update(dt: number, softDrop: boolean): void {
    const game = this.game;
    if (!game) return;
    const wasPlaying = game.status === 'playing';
    game.setSoftDrop(softDrop);
    game.update(dt);
    this.bestScore = Math.max(this.bestScore, game.score);
    if (wasPlaying && game.status !== 'playing') {
      this.overlayChoice = 0;
      this.resultAge = 0;
    } else if (game.status === 'levelClear' || game.status === 'gameOver') {
      this.resultAge += dt;
    }
  }

  private handleMenu(command: Command): void {
    const rows = MENU_ROWS.length;
    if (command === 'up') this.menuRow = (this.menuRow + rows - 1) % rows;
    else if (command === 'down') this.menuRow = (this.menuRow + 1) % rows;
    else if (command === 'left') this.adjust(-1);
    else if (command === 'right') this.adjust(1);
    else if (command === 'confirm') this.start();
  }

  private adjust(step: -1 | 1): void {
    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    const row = MENU_ROWS[this.menuRow];
    if (row === 'level') {
      this.startLevel = clamp(this.startLevel + step, LEVEL.minStart, LEVEL.maxStart);
    } else if (row === 'speed') {
      const index = SPEED_ORDER.indexOf(this.speed) + step;
      this.speed = SPEED_ORDER[clamp(index, 0, SPEED_ORDER.length - 1)];
    } else if (row === 'music') {
      this.music = clamp(this.music + step, 0, MUSIC_OFF);
    }
  }

  private handlePlaying(game: Game, command: Command): void {
    if (command === 'left') game.move(-1);
    else if (command === 'right') game.move(1);
    else if (command === 'rotateCcw') game.rotate('ccw');
    else if (command === 'rotateCw' || command === 'up') game.rotate('cw');
    else if (command === 'pause') this.pause();
  }

  private handleOverlay(game: Game, status: OverlayStatus, command: Command): void {
    if (command === 'up' || command === 'down') {
      this.overlayChoice = 1 - this.overlayChoice;
    } else if (command === 'pause' && status === 'paused') {
      game.resume();
    } else if (command === 'confirm') {
      if (status !== 'paused' && this.resultAge < TIMING.resultInputDelay) return;
      if (this.overlayChoice === 1) this.game = null;
      else if (status === 'paused') game.resume();
      else if (status === 'levelClear') game.nextLevel();
      else this.start();
    }
  }

  private start(): void {
    this.game = new Game(this.startLevel, this.speed);
    this.overlayChoice = 0;
  }
}
