import { isFree, setCell, type Board } from './board.ts';
import { ELEMENTS, SPAWN } from './config.ts';
import type { Element, Rng } from './types.ts';

/**
 * 落下中的元素珠對。(x, y) 為左下角那一格。
 * 橫向時 elements = [左, 右]；直向時 elements = [下, 上]。
 */
export type Pair = {
  x: number;
  y: number;
  vertical: boolean;
  elements: [Element, Element];
};

export type Rotation = 'cw' | 'ccw';

export function randomElements(rng: Rng): [Element, Element] {
  const pick = () => ELEMENTS[Math.floor(rng() * ELEMENTS.length)];
  return [pick(), pick()];
}

export function spawnPair(elements: [Element, Element]): Pair {
  return { x: SPAWN.x, y: SPAWN.y, vertical: false, elements: [...elements] };
}

export function pairCells(pair: Pair): { x: number; y: number; element: Element }[] {
  const { x, y, vertical, elements } = pair;
  return [
    { x, y, element: elements[0] },
    { x: vertical ? x : x + 1, y: vertical ? y - 1 : y, element: elements[1] },
  ];
}

export function fits(board: Board, pair: Pair): boolean {
  return pairCells(pair).every((c) => isFree(board, c.x, c.y));
}

export function tryMove(board: Board, pair: Pair, dx: number, dy: number): Pair | null {
  const moved = { ...pair, x: pair.x + dx, y: pair.y + dy };
  return fits(board, moved) ? moved : null;
}

/** 踢牆：原地放不下時依序嘗試的位移 */
const KICKS_TO_VERTICAL = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
];
const KICKS_TO_HORIZONTAL = [
  [0, 0],
  [-1, 0],
  [0, -1],
  [-1, -1],
];

export function tryRotate(board: Board, pair: Pair, rotation: Rotation): Pair | null {
  const [a, b] = pair.elements;
  // 逆時針：橫→直時右邊那顆轉到上方；直→橫時上方那顆轉到左邊
  const swap = pair.vertical ? rotation === 'ccw' : rotation === 'cw';
  const rotated: Pair = { ...pair, vertical: !pair.vertical, elements: swap ? [b, a] : [a, b] };
  const kicks = rotated.vertical ? KICKS_TO_VERTICAL : KICKS_TO_HORIZONTAL;
  for (const [dx, dy] of kicks) {
    const candidate = { ...rotated, x: rotated.x + dx, y: rotated.y + dy };
    if (fits(board, candidate)) return candidate;
  }
  return null;
}

/** 把元素珠對固定到盤面上。超出盤面上緣的珠子捨棄，另一顆成為單獨的珠子 */
export function lockPair(board: Board, pair: Pair): void {
  const cells = pairCells(pair);
  const whole = cells.every((c) => c.y >= 0);
  cells.forEach((c, i) => {
    if (c.y < 0) return;
    const link = !whole
      ? null
      : pair.vertical
        ? i === 0
          ? 'up'
          : 'down'
        : i === 0
          ? 'right'
          : 'left';
    setCell(board, c.x, c.y, { kind: 'orb', element: c.element, link });
  });
}
