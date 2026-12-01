import { getCell, indexOf } from '../core/board.ts';
import { BOARD, LAYOUT, SCREEN, UI_COLORS } from '../core/config.ts';
import type { Game } from '../core/game.ts';
import { pairCells } from '../core/pair.ts';
import type { Element } from '../core/types.ts';
import { getSprite, type SpriteId } from './sprites.ts';

const { cellSize: CELL, boardX: BOARD_X, boardY: BOARD_Y } = LAYOUT;
/** 消除閃爍每次切換的秒數 */
const BLINK = 0.08;

export function clearScreen(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = UI_COLORS.background;
  ctx.fillRect(0, 0, SCREEN.width, SCREEN.height);
}

export function drawSprite(ctx: CanvasRenderingContext2D, id: SpriteId, x: number, y: number) {
  ctx.drawImage(getSprite(id), x, y, CELL, CELL);
}

/** 結界盤面與落下中的元素珠對 */
export function drawBoard(ctx: CanvasRenderingContext2D, game: Game): void {
  const width = BOARD.cols * CELL;
  const height = BOARD.rows * CELL;
  ctx.fillStyle = UI_COLORS.barrierFrame;
  ctx.fillRect(BOARD_X - 3, BOARD_Y - 3, width + 6, height + 6);
  ctx.fillStyle = UI_COLORS.barrierFill;
  ctx.fillRect(BOARD_X - 1, BOARD_Y - 1, width + 2, height + 2);

  const clearing = new Set(game.clearing);
  const blinkOn = Math.floor(game.timer / BLINK) % 2 === 0;
  for (let y = 0; y < BOARD.rows; y++) {
    for (let x = 0; x < BOARD.cols; x++) {
      const cell = getCell(game.board, x, y);
      if (!cell) continue;
      const id: SpriteId =
        clearing.has(indexOf(x, y)) && blinkOn ? { kind: 'burst', element: cell.element } : cell;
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
