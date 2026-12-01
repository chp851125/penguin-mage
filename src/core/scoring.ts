import { SCORING, SPEEDS, SPEED_UP } from './config.ts';
import type { Speed } from './types.ts';

/**
 * 本次消除的得分。previous 是同一次動作（含連鎖）中先前已消除的怪物數，
 * 第 n 隻怪物的分數為 100 × 2^(n-1)，再乘上速度倍率。
 */
export function monsterScore(previous: number, cleared: number, speed: Speed): number {
  let total = 0;
  for (let n = previous; n < previous + cleared; n++) {
    total += SCORING.monsterBase * SCORING.comboFactor ** n;
  }
  return total * SPEEDS[speed].scoreMultiplier;
}

/** 目前的每格下落間隔，隨本關已落下的元素珠對數量加快 */
export function fallInterval(speed: Speed, pairsDropped: number): number {
  const stage = Math.floor(pairsDropped / SPEED_UP.everyPairs);
  const interval = SPEEDS[speed].fallInterval * SPEED_UP.intervalFactor ** stage;
  return Math.max(SPEED_UP.minInterval, interval);
}
