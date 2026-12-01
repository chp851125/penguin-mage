/** 把企鵝法師的圖層依動作組合成一張精靈 */
import { ELEMENT_COLORS, PALETTE } from '../core/config.ts';
import {
  BODY_HALF,
  BODY_NO_FLIPPER,
  BODY_NO_FLIPPER_FROM,
  BODY_TOP,
  BOOK,
  EYE,
  EYES,
  HAT,
  HAT_DROOP,
  RAISED_FLIPPER,
  SCARF,
  SCARF_TOP,
  SPARK,
  type Eyes,
} from './art/mage.ts';
import { createCanvas, paint, symmetric, type Palette } from './pixel.ts';

export type MagePose = 'idle' | 'cast' | 'celebrate' | 'fail';

/** origin：身體左上角在畫布中的位置；preview：下一對元素珠相對身體的位置 */
export const MAGE = {
  width: 56,
  height: 48,
  origin: { x: 6, y: 6 },
  preview: { x: 30, y: 13 },
} as const;

const COLORS: Palette = {
  K: PALETTE.ink,
  B: PALETTE.blue,
  b: PALETTE.deepBlue,
  W: PALETTE.white,
  S: PALETTE.silver,
  O: PALETTE.orange,
  P: PALETTE.pink,
  H: PALETTE.hatBlue,
  R: PALETTE.red,
  G: PALETTE.gold,
  C: PALETTE.bookRed,
};

type Layout = {
  /** 整隻的上下位移 */
  hop: number;
  /** 頭部以上（帽子、眼睛）的下沉量 */
  nod: number;
  lean: number;
  scarf: 0 | 1;
  eyes: Eyes;
  book: [number, number];
  raised: boolean;
  droop: boolean;
  sparks: [number, number][];
};

function layout(pose: MagePose, frame: number, blink: boolean): Layout {
  const odd = (frame % 2) as 0 | 1;
  const base: Layout = {
    hop: 0,
    nod: 0,
    lean: 0,
    scarf: odd,
    eyes: blink ? 'blink' : 'open',
    book: [31, 29],
    raised: false,
    droop: false,
    sparks: [],
  };
  switch (pose) {
    case 'idle':
      return {
        ...base,
        nod: odd,
        book: [31, 29 + odd],
        sparks: odd ? [[33, 28]] : [[41, 27]],
      };
    case 'cast': {
      const book: [number, number][] = [
        [31, 31],
        [31, 26],
        [31, 27],
      ];
      const sparks: [number, number][][] = [
        [[37, 27]],
        [
          [31, 21],
          [43, 22],
          [37, 16],
        ],
        [
          [29, 15],
          [45, 16],
          [37, 8],
          [44, 30],
        ],
      ];
      return {
        ...base,
        eyes: 'open',
        lean: frame === 0 ? -1 : 1,
        book: book[frame],
        sparks: sparks[frame],
      };
    }
    case 'celebrate':
      return {
        ...base,
        hop: odd ? -3 : 0,
        eyes: 'happy',
        book: [29, 10],
        raised: true,
        sparks: odd
          ? [
              [27, 5],
              [43, 9],
              [-2, 20],
            ]
          : [
              [36, 3],
              [45, 20],
              [0, 6],
            ],
      };
    case 'fail':
      return { ...base, nod: 2, scarf: 0, eyes: 'sad', book: [30, 32], droop: true };
  }
}

/** 分頁圖示：只取帽子、臉與圍巾上緣的正方形大頭照 */
export function createMageIcon(): HTMLCanvasElement {
  const size = 32;
  const [canvas, ctx] = createCanvas(size, size);
  paint(ctx, symmetric(BODY_HALF), COLORS, 0, BODY_TOP);
  paint(ctx, EYES.open, COLORS, EYE.left, EYE.y);
  paint(ctx, EYES.open, COLORS, EYE.right, EYE.y, true);
  paint(ctx, SCARF[0], COLORS, 0, SCARF_TOP);
  paint(ctx, HAT, COLORS);
  return canvas;
}

export function createMage(pose: MagePose, frame: number, blink: boolean): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(MAGE.width, MAGE.height);
  const l = layout(pose, frame, blink);
  const x = MAGE.origin.x + l.lean;
  const y = MAGE.origin.y + l.hop;

  const body = symmetric(BODY_HALF);
  if (l.raised) {
    BODY_NO_FLIPPER.forEach((half, i) => {
      const row = BODY_NO_FLIPPER_FROM + i;
      body[row] = BODY_HALF[row] + [...half].reverse().join('');
    });
  }
  paint(ctx, body, COLORS, x, y + BODY_TOP);
  const eye = EYES[l.eyes];
  paint(ctx, eye, COLORS, x + EYE.left, y + EYE.y + Math.min(l.nod, 1));
  paint(ctx, eye, COLORS, x + EYE.right, y + EYE.y + Math.min(l.nod, 1), true);
  paint(ctx, SCARF[l.scarf], COLORS, x, y + SCARF_TOP);
  paint(ctx, l.droop ? HAT_DROOP : HAT, COLORS, x, y + l.nod);
  if (l.raised) paint(ctx, RAISED_FLIPPER, COLORS, x + 26, y + 17);
  paint(ctx, BOOK, COLORS, x + l.book[0], y + l.book[1]);
  for (const [sx, sy] of l.sparks) paint(ctx, SPARK, COLORS, x + sx, y + sy);

  if (pose === 'fail') {
    // 一滴眼淚
    ctx.fillStyle = ELEMENT_COLORS.water;
    ctx.fillRect(x + 9, y + 24 + (frame % 2) * 2, 1, 2);
  }
  return canvas;
}
