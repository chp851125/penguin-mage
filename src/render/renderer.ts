import { getCell, indexOf } from '../core/board.ts';
import { BOARD, LAYOUT, SCREEN, UI_COLORS } from '../core/config.ts';
import type { Game } from '../core/game.ts';
import { pairCells } from '../core/pair.ts';
import type { Element } from '../core/types.ts';
import type { Effects } from './effects.ts';
import { FRAME, getSprite, type SpriteId } from './sprites.ts';

const { cellSize: CELL, boardX: BOARD_X, boardY: BOARD_Y } = LAYOUT;
/** 消除閃爍每次切換的秒數 */
const BLINK = 0.08;
/** 怪物待機動畫每格秒數 */
const IDLE_FRAME = 0.45;

export function clearScreen(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = UI_COLORS.background;
  ctx.fillRect(0, 0, SCREEN.width, SCREEN.height);
}

export function drawSprite(
  ctx: CanvasRenderingContext2D,
  id: SpriteId,
  x: number,
  y: number,
  scale = 1,
) {
  const sprite = getSprite(id);
  ctx.drawImage(sprite, Math.round(x), Math.round(y), sprite.width * scale, sprite.height * scale);
}

/** 結界盤面與落下中的元素珠對 */
export function drawBoard(ctx: CanvasRenderingContext2D, game: Game, effects: Effects): void {
  const width = BOARD.cols * CELL;
  const height = BOARD.rows * CELL;
  ctx.fillStyle = UI_COLORS.barrierFill;
  ctx.fillRect(BOARD_X - 2, BOARD_Y - 5, width + 4, height + 10);
  // 盤面內部的淡格點
  ctx.fillStyle = UI_COLORS.panel;
  for (let y = 1; y < BOARD.rows; y++) {
    for (let x = 1; x < BOARD.cols; x++) {
      ctx.fillRect(BOARD_X + x * CELL, BOARD_Y + y * CELL, 1, 1);
    }
  }
  drawSprite(ctx, { kind: 'barrier' }, BOARD_X - FRAME.x, BOARD_Y - FRAME.y);
  drawGlints(ctx, effects.time);

  const clearing = new Set(game.clearing);
  const blinkOn = Math.floor(game.timer / BLINK) % 2 === 0;
  for (let y = 0; y < BOARD.rows; y++) {
    for (let x = 0; x < BOARD.cols; x++) {
      const cell = getCell(game.board, x, y);
      if (!cell) continue;
      let id: SpriteId;
      if (clearing.has(indexOf(x, y)) && blinkOn) {
        id = { kind: 'burst', element: cell.element };
      } else if (cell.kind === 'monster') {
        // 依位置錯開，避免全部同步擺動
        const frame = Math.floor(effects.time / IDLE_FRAME + (x * 3 + y) * 0.37) % 2 === 0 ? 0 : 1;
        id = { kind: 'monster', element: cell.element, frame };
      } else {
        id = cell;
      }
      drawSprite(ctx, id, BOARD_X + x * CELL, BOARD_Y + y * CELL);
    }
  }

  if (game.active) {
    const { vertical } = game.active;
    pairCells(game.active).forEach((c, i) => {
      const link = vertical ? (i === 0 ? 'up' : 'down') : i === 0 ? 'right' : 'left';
      const id: SpriteId = { kind: 'orb', element: c.element, link };
      drawSprite(ctx, id, BOARD_X + c.x * CELL, BOARD_Y + c.y * CELL);
    });
  }
}

/** 沿著兩側水晶柱緩慢上移的微光 */
function drawGlints(ctx: CanvasRenderingContext2D, time: number): void {
  const height = BOARD.rows * CELL;
  const columns = [BOARD_X - 8, BOARD_X + BOARD.cols * CELL + 4];
  columns.forEach((x, side) => {
    const period = 3.2;
    const progress = ((time + side * period * 0.5) % period) / period;
    const y = BOARD_Y + height - 4 - progress * height;
    // 只在行程中段亮起
    if (progress > 0.1 && progress < 0.9) drawSprite(ctx, { kind: 'glint' }, x, y);
  });
}

/** 水平排列的一對元素珠（下一對預覽），(x, y) 為左上角 */
export function drawPreview(
  ctx: CanvasRenderingContext2D,
  [left, right]: [Element, Element],
  x: number,
  y: number,
): void {
  drawSprite(ctx, { kind: 'orb', element: left, link: 'right' }, x, y);
  drawSprite(ctx, { kind: 'orb', element: right, link: 'left' }, x + CELL, y);
}
