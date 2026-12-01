import { getCell, indexOf } from '../core/board.ts';
import { BOARD, LAYOUT, PALETTE, UI_COLORS } from '../core/config.ts';
import type { Game } from '../core/game.ts';
import { pairCells } from '../core/pair.ts';
import type { Element } from '../core/types.ts';
import { CAST, type Effects } from './effects.ts';
import { MAGE } from './mageSprite.ts';
import { TWINKLES, type Scene } from './background.ts';
import { FRAME, getSprite, type SpriteId } from './sprites.ts';

const { cellSize: CELL, boardX: BOARD_X, boardY: BOARD_Y } = LAYOUT;
/** 消除閃爍每次切換的秒數 */
const BLINK = 0.08;
/** 怪物待機動畫每格秒數 */
const IDLE_FRAME = 0.45;

/** 遊戲中企鵝法師（畫布左上角）的位置 */
export const MAGE_AT = { x: 242, y: 22 } as const;

/** 下一對元素珠懸浮在魔法書上方的位置（遊戲中企鵝左右翻轉，故在靠結界的左側） */
const PREVIEW_AT = {
  x: MAGE_AT.x + MAGE.width - (MAGE.origin.x + MAGE.preview.x) - 2 * CELL,
  y: MAGE_AT.y + MAGE.origin.y + MAGE.preview.y,
} as const;

export function drawBackground(ctx: CanvasRenderingContext2D, scene: Scene, time: number): void {
  drawSprite(ctx, { kind: 'background', scene }, 0, 0);
  for (const { x, y, phase } of TWINKLES) {
    const stage = (time + phase) % 4;
    ctx.fillStyle = stage < 0.4 ? PALETTE.white : PALETTE.silver;
    ctx.fillRect(x, y, 1, 1);
    if (stage < 0.2) {
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    }
  }
}

/** 依遊戲狀態與動畫時間畫出企鵝法師 */
export function drawMage(
  ctx: CanvasRenderingContext2D,
  effects: Effects,
  status: Game['status'] | 'title',
  x: number,
  y: number,
  scale = 1,
  mirror = false,
): void {
  const { time, sinceSpawn } = effects;
  const blink = time % 3.2 < 0.14;
  const loop = (seconds: number) => Math.floor(time / seconds) % 2;
  let id: SpriteId = { kind: 'mage', pose: 'idle', frame: loop(0.6), blink };
  if (status === 'levelClear') {
    id = { kind: 'mage', pose: 'celebrate', frame: loop(0.28), blink: false };
  } else if (status === 'gameOver') {
    id = { kind: 'mage', pose: 'fail', frame: loop(0.7), blink: false };
  } else if (status === 'playing' && sinceSpawn < CAST.frame * CAST.frames) {
    const frame = Math.floor(sinceSpawn / CAST.frame);
    id = { kind: 'mage', pose: 'cast', frame, blink: false };
  }
  if (!mirror) {
    drawSprite(ctx, id, x, y, scale);
    return;
  }
  ctx.save();
  ctx.translate(x + MAGE.width * scale, y);
  ctx.scale(-1, 1);
  drawSprite(ctx, id, 0, 0, scale);
  ctx.restore();
}

/** 浮在魔法書上方的下一對元素珠；施法飛行期間暫不顯示 */
export function drawNextPair(ctx: CanvasRenderingContext2D, game: Game, effects: Effects): void {
  if (game.status === 'levelClear' || game.status === 'gameOver') return;
  if (effects.sinceSpawn < CAST.flight) return;
  const bob = Math.round(Math.sin(effects.time * 3));
  drawPreview(ctx, game.next, PREVIEW_AT.x, PREVIEW_AT.y + bob);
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
    // 剛出現時只在畫面上從魔法書飛向結界頂端，實際位置不受影響
    const t = Math.min(1, effects.sinceSpawn / CAST.flight);
    const { x: spawnX, y: spawnY } = game.active;
    const offsetX = (1 - t) * (PREVIEW_AT.x - BOARD_X - spawnX * CELL);
    const offsetY = (1 - t) * (PREVIEW_AT.y - BOARD_Y - spawnY * CELL) - Math.sin(t * Math.PI) * 24;
    pairCells(game.active).forEach((c, i) => {
      const link = vertical ? (i === 0 ? 'up' : 'down') : i === 0 ? 'right' : 'left';
      const id: SpriteId = { kind: 'orb', element: c.element, link };
      drawSprite(ctx, id, BOARD_X + c.x * CELL + offsetX, BOARD_Y + c.y * CELL + offsetY);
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
