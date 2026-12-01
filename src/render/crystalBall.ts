import { ELEMENTS, PALETTE } from '../core/config.ts';
import type { Game } from '../core/game.ts';
import { BALL_RADIUS } from './art/crystalBall.ts';
import { drawSprite } from './renderer.ts';

/** 球心位置 */
const CENTER = { x: 268, y: 150 } as const;
/** 三隻大怪物跳舞與倒下時的中心位置（相對球心） */
const DANCE_SPOTS = [
  { x: -18, y: 8 },
  { x: 0, y: -16 },
  { x: 18, y: 10 },
] as const;
const FLOOR_SPOTS = [
  { x: -20, y: 18 },
  { x: 0, y: 25 },
  { x: 20, y: 18 },
] as const;
/** 每個舞步的秒數 */
const BEAT = 0.4;

/** 由整數得出固定的 [0, 1) 亂數，讓舞步看起來隨機但不需保存狀態 */
function noise(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

/** 水晶球窗口：某元素的怪物清光時，對應的大怪物倒下 */
export function drawCrystalBall(ctx: CanvasRenderingContext2D, game: Game, time: number): void {
  drawSprite(ctx, { kind: 'crystalBall' }, CENTER.x - BALL_RADIUS, CENTER.y - BALL_RADIUS);
  ELEMENTS.forEach((element, i) => {
    const alive = game.board.some((c) => c?.kind === 'monster' && c.element === element);
    if (!alive) {
      const x = CENTER.x + FLOOR_SPOTS[i].x - 12;
      const y = CENTER.y + FLOOR_SPOTS[i].y - 12;
      drawSprite(ctx, { kind: 'defeated', element }, x, y, 2);
      // 頭上打轉的小星星
      for (let s = 0; s < 3; s++) {
        const angle = time * 4 + (s * Math.PI * 2) / 3;
        ctx.fillStyle = PALETTE.gold;
        ctx.fillRect(
          Math.round(x + 12 + Math.cos(angle) * 8),
          Math.round(y + Math.sin(angle) * 3),
          2,
          2,
        );
      }
      return;
    }
    // 各自有不同的節拍相位，每拍隨機換一個舞步
    const clock = time / BEAT + i * 0.33;
    const beat = Math.floor(clock);
    const move = Math.floor(noise(beat * 3 + i) * 4);
    const arc = Math.sin((clock - beat) * Math.PI);
    const sway = move === 1 ? -arc * 5 : move === 2 ? arc * 5 : 0;
    const hop = move === 0 ? arc * 9 : arc * 3;
    const frame = move === 3 ? (Math.floor(clock * 4) % 2 === 0 ? 0 : 1) : beat % 2 === 0 ? 0 : 1;
    const x = CENTER.x + DANCE_SPOTS[i].x - 12 + sway;
    const y = CENTER.y + DANCE_SPOTS[i].y - 12 - hop;
    drawSprite(ctx, { kind: 'monster', element, frame }, x, y, 2);
  });
  drawSprite(ctx, { kind: 'crystalShine' }, CENTER.x - BALL_RADIUS, CENTER.y - BALL_RADIUS);
}
