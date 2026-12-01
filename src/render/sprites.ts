import { BOARD, ELEMENT_SHADES, LAYOUT, PALETTE } from '../core/config.ts';
import type { Element, Link } from '../core/types.ts';
import { BEAM, CRYSTAL_CAP, GLINT, PILLAR } from './art/barrier.ts';
import { createBackground, type Scene } from './background.ts';
import { createBall, createShine } from './art/crystalBall.ts';
import { DEATHS, MONSTERS } from './art/monsters.ts';
import { BURST, ORB, ORB_LINKS } from './art/orbs.ts';
import { createMage, createMageIcon, type MagePose } from './mageSprite.ts';
import { createCanvas, fromRows, paint, type Palette } from './pixel.ts';

/** 精靈註冊表：繪製端取得圖像的唯一入口 */
export type SpriteId =
  | { kind: 'orb'; element: Element; link: Link }
  | { kind: 'monster'; element: Element; frame: 0 | 1 }
  /** 消除瞬間的閃爍畫面 */
  | { kind: 'burst'; element: Element }
  /** 怪物消失動畫 */
  | { kind: 'death'; element: Element; frame: number }
  /** 結界外框，左上角位於盤面左上角往外 FRAME 的位置 */
  | { kind: 'barrier' }
  | { kind: 'mage'; pose: MagePose; frame: number; blink: boolean }
  | { kind: 'background'; scene: Scene }
  /** 網頁分頁圖示 */
  | { kind: 'icon' }
  | { kind: 'glint' }
  /** 水晶球本體、玻璃反光，以及倒下的大怪物 */
  | { kind: 'crystalBall' }
  | { kind: 'crystalShine' }
  | { kind: 'defeated'; element: Element };

/** 結界外框超出盤面的寬度 */
export const FRAME = { x: 10, y: 10 } as const;

const cache = new Map<string, HTMLCanvasElement>();

export function getSprite(id: SpriteId): HTMLCanvasElement {
  const key = Object.values(id).join(':');
  let sprite = cache.get(key);
  if (!sprite) {
    sprite = createSprite(id);
    cache.set(key, sprite);
  }
  return sprite;
}

function elementPalette(element: Element): Palette {
  const { base, light, dark, outline } = ELEMENT_SHADES[element];
  return { o: outline, B: base, L: light, D: dark, K: PALETTE.ink, W: PALETTE.white };
}

const CRYSTAL_PALETTE: Palette = {
  K: PALETTE.ink,
  d: PALETTE.hatBlue,
  B: PALETTE.deepBlue,
  S: PALETTE.blue,
  W: PALETTE.silver,
};

function createSprite(id: SpriteId): HTMLCanvasElement {
  switch (id.kind) {
    case 'orb':
      return createOrb(id.element, id.link);
    case 'monster':
      return fromRows(MONSTERS[id.element][id.frame], elementPalette(id.element));
    case 'burst':
      return fromRows(BURST, elementPalette(id.element));
    case 'death':
      return fromRows(DEATHS[id.element][id.frame], elementPalette(id.element));
    case 'barrier':
      return createBarrier();
    case 'mage':
      return createMage(id.pose, id.frame, id.blink);
    case 'background':
      return createBackground(id.scene);
    case 'icon':
      return createMageIcon();
    case 'crystalBall':
      return createBall();
    case 'crystalShine':
      return createShine();
    case 'defeated':
      return createDefeated(id.element);
    case 'glint':
      return fromRows(GLINT, { W: PALETTE.white });
  }
}

function createOrb(element: Element, link: Link): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(LAYOUT.cellSize, LAYOUT.cellSize);
  const palette = elementPalette(element);
  paint(ctx, ORB, palette);
  if (link) {
    const [x, y, width, height] = ORB_LINKS[link];
    ctx.fillStyle = ELEMENT_SHADES[element].dark;
    ctx.fillRect(x, y, width, height);
  }
  return canvas;
}

/** 倒下的怪物：打叉的雙眼、整隻翻過來、顏色變淡 */
function createDefeated(element: Element): HTMLCanvasElement {
  const [upright, face] = createCanvas(LAYOUT.cellSize, LAYOUT.cellSize);
  const palette = elementPalette(element);
  paint(face, MONSTERS[element][0], palette);
  face.fillStyle = ELEMENT_SHADES[element].base;
  face.fillRect(2, 6, 8, 3);
  for (const x of [2, 7]) paint(face, ['K.K', '.K.', 'K.K'], palette, x, 6);
  const [canvas, ctx] = createCanvas(LAYOUT.cellSize, LAYOUT.cellSize);
  ctx.globalAlpha = 0.6;
  ctx.translate(0, LAYOUT.cellSize);
  ctx.scale(1, -1);
  ctx.drawImage(upright, 0, 0);
  return canvas;
}

function createBarrier(): HTMLCanvasElement {
  const width = BOARD.cols * LAYOUT.cellSize;
  const height = BOARD.rows * LAYOUT.cellSize;
  const [canvas, ctx] = createCanvas(width + FRAME.x * 2, height + FRAME.y * 2);
  const right = FRAME.x + width;
  const bottom = FRAME.y + height;

  for (let x = FRAME.x; x < right; x += 8) {
    paint(ctx, BEAM, CRYSTAL_PALETTE, x, FRAME.y - 5);
    paint(ctx, BEAM, CRYSTAL_PALETTE, x, bottom);
  }
  for (let y = FRAME.y; y < bottom; y += PILLAR.length) {
    paint(ctx, PILLAR, CRYSTAL_PALETTE, FRAME.x - 8, y);
    paint(ctx, PILLAR, CRYSTAL_PALETTE, right, y, true);
  }
  for (const x of [0, canvas.width - 12]) {
    for (const y of [0, canvas.height - 14]) paint(ctx, CRYSTAL_CAP, CRYSTAL_PALETTE, x, y);
  }
  return canvas;
}
