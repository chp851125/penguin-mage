/** 夜空背景：星星、彎月、遠山與魔法陣（程式繪製，只產生一次） */
import { PALETTE, SCREEN, UI_COLORS } from '../core/config.ts';
import { createCanvas } from './pixel.ts';

export type Scene = 'title' | 'game';

export type Star = { x: number; y: number; phase: number };

/** 固定種子的亂數，讓星空每次都一樣 */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

/** 會閃爍的亮星位置 */
export const TWINKLES: readonly Star[] = (() => {
  const rng = seeded(97);
  return Array.from({ length: 18 }, () => ({
    x: Math.floor(rng() * SCREEN.width),
    y: Math.floor(rng() * SCREEN.height * 0.75),
    phase: rng() * 4,
  }));
})();

export function createBackground(scene: Scene): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(SCREEN.width, SCREEN.height);
  ctx.fillStyle = UI_COLORS.background;
  ctx.fillRect(0, 0, SCREEN.width, SCREEN.height);

  const dot = (x: number, y: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  };

  const rng = seeded(12345);
  const starColors = [UI_COLORS.panelEdge, UI_COLORS.panelEdge, PALETTE.silver, PALETTE.deepBlue];
  for (let i = 0; i < 150; i++) {
    dot(rng() * SCREEN.width, rng() * SCREEN.height * 0.85, starColors[i % starColors.length]);
  }

  // 彎月
  const moon = scene === 'title' ? { x: 290, y: 26 } : { x: 304, y: 16 };
  for (let y = -9; y <= 9; y++) {
    for (let x = -9; x <= 9; x++) {
      if (Math.hypot(x, y) <= 9 && Math.hypot(x - 5, y + 3) > 8) {
        dot(moon.x + x, moon.y + y, PALETTE.gold);
      }
    }
  }

  // 兩層遠山
  const ridge = (base: number, height: number, period: number, shift: number, color: string) => {
    ctx.fillStyle = color;
    for (let x = 0; x < SCREEN.width; x++) {
      const wave = Math.abs((((x + shift) / period) % 2) - 1);
      const top = Math.round(base - wave * height);
      ctx.fillRect(x, top, 1, SCREEN.height - top);
    }
  };
  ridge(226, 26, 46, 10, UI_COLORS.panel);
  ridge(238, 18, 30, 52, PALETTE.ink);

  const circle =
    scene === 'title' ? { x: 56, y: 160, rx: 48, ry: 11 } : { x: 268, y: 68, rx: 42, ry: 10 };
  drawMagicCircle(dot, circle.x, circle.y, circle.rx, circle.ry);
  return canvas;
}

/** 俯視的魔法陣：兩圈橢圓、六芒星與符點 */
function drawMagicCircle(
  dot: (x: number, y: number, color: string) => void,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
): void {
  const point = (angle: number, size: number): [number, number] => [
    cx + Math.cos(angle) * rx * size,
    cy + Math.sin(angle) * ry * size,
  ];
  for (let i = 0; i < 360; i++) {
    const angle = (i / 360) * Math.PI * 2;
    dot(...point(angle, 1), PALETTE.blue);
    dot(...point(angle, 0.78), PALETTE.deepBlue);
  }
  for (let i = 0; i < 6; i++) {
    const from = point((i / 6) * Math.PI * 2, 0.78);
    const to = point(((i + 2) / 6) * Math.PI * 2, 0.78);
    for (let s = 0; s <= 80; s++) {
      const t = s / 80;
      dot(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, PALETTE.deepBlue);
    }
  }
  for (let i = 0; i < 12; i++) {
    dot(...point(((i + 0.5) / 12) * Math.PI * 2, 0.89), PALETTE.gold);
  }
}
