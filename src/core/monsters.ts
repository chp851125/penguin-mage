import { createBoard, findMatches, setCell, type Board } from './board.ts';
import { BOARD, ELEMENTS, LEVEL, MONSTER_AREA } from './config.ts';
import type { Rng } from './types.ts';

const MAX_ATTEMPTS = 10000;

export function monsterCount(level: number): number {
  return LEVEL.baseMonsters + LEVEL.perLevel * Math.min(level, LEVEL.capLevel);
}

function shuffle<T>(items: T[], rng: Rng): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/** 建立一個擺好怪物的新盤面：三種元素數量盡量平均，且沒有任何三連 */
export function placeMonsters(level: number, rng: Rng): Board {
  const top = BOARD.rows - MONSTER_AREA.rows;
  const area: { x: number; y: number }[] = [];
  for (let y = top; y < BOARD.rows; y++) {
    for (let x = 0; x < BOARD.cols; x++) area.push({ x, y });
  }
  const count = Math.min(monsterCount(level), area.length);

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const board = createBoard();
    const positions = shuffle([...area], rng).slice(0, count);
    positions.sort((a, b) => a.y - b.y || a.x - b.x);

    // 各元素的剩餘配額，總和等於怪物數，彼此最多差 1
    const order = shuffle([...ELEMENTS], rng);
    const quota = order.map(
      (_, i) => Math.floor(count / order.length) + (i < count % order.length ? 1 : 0),
    );

    const placedAll = positions.every(({ x, y }) => {
      // 以剩餘配額加權，隨機決定嘗試各元素的順序
      const candidates = order
        .map((element, i) => ({ element, i, key: rng() * quota[i] }))
        .filter((c) => quota[c.i] > 0)
        .sort((a, b) => b.key - a.key);
      for (const { element, i } of candidates) {
        setCell(board, x, y, { kind: 'monster', element });
        if (findMatches(board, MONSTER_AREA.maxRun + 1).length === 0) {
          quota[i]--;
          return true;
        }
        setCell(board, x, y, null);
      }
      return false;
    });
    if (placedAll) return board;
  }
  throw new Error(`無法擺放第 ${level} 關的怪物，請檢查 config 的怪物設定`);
}
