import type { ELEMENTS, SPEED_ORDER } from './config.ts';

export type Element = (typeof ELEMENTS)[number];
export type Speed = (typeof SPEED_ORDER)[number];

/** 仍相連的另一顆元素珠位於哪個方向；null 代表單獨的珠子 */
export type Link = 'up' | 'down' | 'left' | 'right' | null;

export type Orb = { kind: 'orb'; element: Element; link: Link };
export type Monster = { kind: 'monster'; element: Element };
export type Cell = Orb | Monster | null;

/** 回傳 [0, 1) 的亂數 */
export type Rng = () => number;
