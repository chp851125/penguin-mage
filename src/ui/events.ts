import { BOARD, SPEED_UP } from '../core/config.ts';
import type { Game, GameStatus } from '../core/game.ts';
import type { Pair } from '../core/pair.ts';
import type { Element } from '../core/types.ts';
import type { App } from './app.ts';

export type ClearedCell = { x: number; y: number; element: Element; monster: boolean };

/** 畫面特效與音效需要知道的「剛剛發生了什麼」 */
export type GameEvent =
  /** 開始新的一局或新的一關 */
  | { type: 'levelStart' }
  /** 選單或結算畫面的操作 */
  | { type: 'select' }
  | { type: 'move' }
  | { type: 'rotate' }
  | { type: 'lock' }
  | { type: 'spawn' }
  /** 開始消除閃爍；chain 為本次動作中的第幾次消除 */
  | { type: 'clearStart'; cells: ClearedCell[]; chain: number }
  /** 格子實際移除 */
  | { type: 'clearEnd'; cells: ClearedCell[] }
  | { type: 'speedUp' }
  | { type: 'levelClear' }
  | { type: 'gameOver' };

type Snapshot = {
  game: Game;
  level: number;
  status: GameStatus;
  active: Pair | null;
  pairsDropped: number;
  clearing: readonly number[];
};

/** 比對前後兩次狀態找出事件；只讀取，不改變遊戲 */
export class EventWatcher {
  private previous: Snapshot | null = null;
  private menu = '';
  private chain = 0;
  private cells: ClearedCell[] = [];

  poll(app: Readonly<App>): GameEvent[] {
    const events: GameEvent[] = [];
    const menu = [app.menuRow, app.startLevel, app.speed, app.overlayChoice, app.music].join();
    const menuChanged = this.menu !== '' && menu !== this.menu;
    this.menu = menu;

    const game = app.game;
    if (!game) {
      if (this.previous || menuChanged) events.push({ type: 'select' });
      this.previous = null;
      return events;
    }

    let before = this.previous;
    if (!before || before.game !== game || before.level !== game.level) {
      events.push({ type: 'levelStart' }, { type: 'spawn' });
      this.chain = 0;
      before = null;
    } else {
      const statusChanged = before.status !== game.status;
      const paused = before.status === 'paused' || game.status === 'paused';
      // 結算畫面的選項切換，或暫停的進出
      if ((menuChanged && game.status !== 'playing' && !statusChanged) || (statusChanged && paused))
        events.push({ type: 'select' });

      const locked = game.pairsDropped > before.pairsDropped;
      if (locked) {
        this.chain = 0;
        events.push({ type: 'lock' });
        if (game.pairsDropped % SPEED_UP.everyPairs === 0) events.push({ type: 'speedUp' });
      }
      if (game.active && (locked || !before.active)) {
        events.push({ type: 'spawn' });
      } else if (game.active && before.active) {
        if (game.active.vertical !== before.active.vertical) events.push({ type: 'rotate' });
        else if (game.active.x !== before.active.x) events.push({ type: 'move' });
      }
      if (before.clearing !== game.clearing && before.clearing.length > 0) {
        events.push({ type: 'clearEnd', cells: this.cells });
      }
    }

    if (before?.clearing !== game.clearing && game.clearing.length > 0) {
      this.chain++;
      this.cells = game.clearing.flatMap((index) => {
        const cell = game.board[index];
        if (!cell) return [];
        const x = index % BOARD.cols;
        const y = Math.floor(index / BOARD.cols);
        return [{ x, y, element: cell.element, monster: cell.kind === 'monster' }];
      });
      events.push({ type: 'clearStart', cells: this.cells, chain: this.chain });
    }

    if (before && before.status !== game.status) {
      if (game.status === 'levelClear') events.push({ type: 'levelClear' });
      else if (game.status === 'gameOver') events.push({ type: 'gameOver' });
    }

    this.previous = {
      game,
      level: game.level,
      status: game.status,
      active: game.active,
      pairsDropped: game.pairsDropped,
      clearing: game.clearing,
    };
    return events;
  }
}
