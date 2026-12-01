import { ELEMENT_COLORS, LAYOUT, UI_COLORS } from '../core/config.ts';
import type { Element, Link } from '../core/types.ts';

/**
 * 精靈註冊表：繪製端取得圖像的唯一入口。
 * 目前產生暫時的純色圖形；之後換成像素圖只需修改本檔。
 */
export type SpriteId =
  | { kind: 'orb'; element: Element; link: Link }
  | { kind: 'monster'; element: Element }
  /** 消除瞬間的閃爍畫面 */
  | { kind: 'burst'; element: Element };

const SIZE = LAYOUT.cellSize;
const cache = new Map<string, HTMLCanvasElement>();

export function getSprite(id: SpriteId): HTMLCanvasElement {
  const key = `${id.kind}:${id.element}:${id.kind === 'orb' ? id.link : ''}`;
  let sprite = cache.get(key);
  if (!sprite) {
    sprite = createSprite(id);
    cache.set(key, sprite);
  }
  return sprite;
}

function createSprite(id: SpriteId): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;
  const color = ELEMENT_COLORS[id.element];

  switch (id.kind) {
    case 'orb':
      paintDisc(ctx, color, 0, SIZE / 2 - 0.5);
      if (id.link) paintLink(ctx, id.link);
      break;
    case 'monster':
      ctx.fillStyle = color;
      ctx.fillRect(1, 1, SIZE - 2, SIZE - 2);
      // 兩個深色方點，與元素珠區分
      ctx.fillStyle = UI_COLORS.outline;
      ctx.fillRect(3, 4, 2, 2);
      ctx.fillRect(SIZE - 5, 4, 2, 2);
      break;
    case 'burst':
      paintDisc(ctx, color, SIZE / 2 - 2.5, SIZE / 2 - 0.5);
      break;
  }
  return canvas;
}

/** 逐像素畫出實心圓或圓環，保持銳利邊緣 */
function paintDisc(ctx: CanvasRenderingContext2D, color: string, inner: number, outer: number) {
  ctx.fillStyle = color;
  const center = SIZE / 2;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const distance = Math.hypot(x + 0.5 - center, y + 0.5 - center);
      if (distance >= inner && distance <= outer) ctx.fillRect(x, y, 1, 1);
    }
  }
}

/** 暫時的相連標示：從圓心往另一顆方向畫細深色線，兩顆合起來成為一條線 */
function paintLink(ctx: CanvasRenderingContext2D, link: Exclude<Link, null>) {
  const mid = SIZE / 2 - 1;
  ctx.fillStyle = UI_COLORS.outline;
  const rects = {
    left: [0, mid, SIZE / 2 + 1, 2],
    right: [mid, mid, SIZE / 2 + 1, 2],
    up: [mid, 0, 2, SIZE / 2 + 1],
    down: [mid, mid, 2, SIZE / 2 + 1],
  } as const;
  const [x, y, w, h] = rects[link];
  ctx.fillRect(x, y, w, h);
}
