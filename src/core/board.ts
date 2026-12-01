import { BOARD, MATCH_LENGTH } from './config.ts';
import type { Cell, Link } from './types.ts';

/** 結界盤面：以「列 × 欄」順序排成的一維陣列，y = 0 為最上列 */
export type Board = Cell[];

export const LINK_OFFSET: Record<Exclude<Link, null>, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

export function createBoard(): Board {
  return new Array<Cell>(BOARD.cols * BOARD.rows).fill(null);
}

export function indexOf(x: number, y: number): number {
  return y * BOARD.cols + x;
}

export function getCell(board: Board, x: number, y: number): Cell {
  return board[indexOf(x, y)];
}

export function setCell(board: Board, x: number, y: number, cell: Cell): void {
  board[indexOf(x, y)] = cell;
}

/** 元素珠對能否佔用這一格。盤面上方（y < 0）視為空的隱藏空間 */
export function isFree(board: Board, x: number, y: number): boolean {
  if (x < 0 || x >= BOARD.cols || y >= BOARD.rows) return false;
  return y < 0 || getCell(board, x, y) === null;
}

export function countMonsters(board: Board): number {
  return board.filter((cell) => cell?.kind === 'monster').length;
}

/** 找出所有橫向或直向、同元素連續達到消除長度的格子 */
export function findMatches(board: Board, length: number = MATCH_LENGTH): number[] {
  const matched = new Set<number>();
  const scan = (lines: number, size: number, at: (line: number, i: number) => number) => {
    for (let line = 0; line < lines; line++) {
      let start = 0;
      for (let i = 1; i <= size; i++) {
        const first = board[at(line, start)];
        const current = i < size ? board[at(line, i)] : null;
        if (first && current && first.element === current.element) continue;
        if (first && i - start >= length) {
          for (let j = start; j < i; j++) matched.add(at(line, j));
        }
        start = i;
      }
    }
  };
  scan(BOARD.rows, BOARD.cols, (y, x) => indexOf(x, y));
  scan(BOARD.cols, BOARD.rows, (x, y) => indexOf(x, y));
  return [...matched].sort((a, b) => a - b);
}

/** 移除指定格子；相連的另一顆變成單獨的珠子。回傳消除的怪物數 */
export function removeCells(board: Board, indices: readonly number[]): number {
  let monsters = 0;
  for (const index of indices) {
    const cell = board[index];
    if (!cell) continue;
    if (cell.kind === 'monster') {
      monsters++;
    } else if (cell.link) {
      const { dx, dy } = LINK_OFFSET[cell.link];
      const partner = board[index + indexOf(dx, dy)];
      if (partner?.kind === 'orb') partner.link = null;
    }
    board[index] = null;
  }
  return monsters;
}

/**
 * 重力前進一步：所有失去支撐的元素珠往下掉一格。
 * 仍相連的一對一起判定，怪物固定不動。有任何東西移動時回傳 true。
 */
export function gravityStep(board: Board): boolean {
  let moved = false;
  const canFall = (x: number, y: number) => y + 1 < BOARD.rows && getCell(board, x, y + 1) === null;
  const fall = (x: number, y: number) => {
    setCell(board, x, y + 1, getCell(board, x, y));
    setCell(board, x, y, null);
    moved = true;
  };

  // 由下往上處理，疊在一起的珠子可在同一步一起下落
  for (let y = BOARD.rows - 1; y >= 0; y--) {
    for (let x = 0; x < BOARD.cols; x++) {
      const cell = getCell(board, x, y);
      if (cell?.kind !== 'orb') continue;
      switch (cell.link) {
        case null:
          if (canFall(x, y)) fall(x, y);
          break;
        case 'right':
          if (canFall(x, y) && canFall(x + 1, y)) {
            fall(x, y);
            fall(x + 1, y);
          }
          break;
        case 'up':
          // 直向的一對由下方那顆負責，上方那顆跟著移動
          if (canFall(x, y)) {
            fall(x, y);
            fall(x, y - 1);
          }
          break;
        case 'left':
        case 'down':
          break;
      }
    }
  }
  return moved;
}
