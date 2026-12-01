/** 水晶球：球體以程式描圓，底座為字串像素圖 */
import { PALETTE, UI_COLORS } from '../../core/config.ts';
import { createCanvas, paint, symmetric } from '../pixel.ts';

export const BALL_RADIUS = 40;

/** 底座左半邊：K 墨色、G 金、C 暗紅 */
const STAND_HALF = [
  '........KKGGGGGGGGGGGGGG',
  '......KKGGGGGGGGGGGGGGGG',
  '.....KCCCCCCCCCCCCCCCCCC',
  '....KCCCCCCCCCCCCCCCCGGC',
  '...KCCCCCCCCCCCCCCCCCCGG',
  '..KGGGGGGGGGGGGGGGGGGGGG',
  '..KKKKKKKKKKKKKKKKKKKKKK',
];

/** 球體底層（畫在怪物後面） */
export function createBall(): HTMLCanvasElement {
  const size = BALL_RADIUS * 2 + 1;
  const [canvas, ctx] = createCanvas(size, size + 5);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const distance = Math.hypot(x - BALL_RADIUS, y - BALL_RADIUS);
      if (distance > BALL_RADIUS + 0.3) continue;
      if (distance > BALL_RADIUS - 1) ctx.fillStyle = PALETTE.blue;
      else if (distance > BALL_RADIUS - 3) ctx.fillStyle = PALETTE.deepBlue;
      // 靠邊緣用網點做出球面感
      else if (distance > BALL_RADIUS - 8 && (x + y) % 2 === 0) ctx.fillStyle = PALETTE.hatBlue;
      else ctx.fillStyle = UI_COLORS.barrierFill;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const stand = symmetric(STAND_HALF);
  const colors = { K: PALETTE.ink, G: PALETTE.gold, C: PALETTE.bookRed };
  paint(ctx, stand, colors, BALL_RADIUS - 23, size - 2);
  return canvas;
}

/** 玻璃反光（畫在怪物前面） */
export function createShine(): HTMLCanvasElement {
  const size = BALL_RADIUS * 2 + 1;
  const [canvas, ctx] = createCanvas(size, size);
  for (let i = 0; i <= 60; i++) {
    const angle = Math.PI * (1.08 + (i / 60) * 0.34);
    const radius = BALL_RADIUS - 5;
    ctx.fillStyle = i > 8 && i < 52 ? PALETTE.white : PALETTE.silver;
    ctx.fillRect(
      Math.round(BALL_RADIUS + Math.cos(angle) * radius),
      Math.round(BALL_RADIUS + Math.sin(angle) * radius),
      1,
      1,
    );
  }
  ctx.fillStyle = PALETTE.white;
  ctx.fillRect(15, 29, 2, 2);
  return canvas;
}
