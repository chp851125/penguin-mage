/**
 * 元素珠：單純的圓球，左上高光、右下陰影。
 * o 外框、B 主色、L 亮部、W 高光點、D 暗部
 */
export const ORB = [
  '............',
  '....oooo....',
  '..ooBBBBoo..',
  '..oLLBBBBo..',
  '.oLWWBBBBBo.',
  '.oLWBBBBBBo.',
  '.oBBBBBBBDo.',
  '.oBBBBBBDDo.',
  '..oBBBBDDo..',
  '..ooDDDDoo..',
  '....oooo....',
  '............',
];

/**
 * 相連處：從圓球往另一顆方向延伸到格子邊緣的同色短柄（稍深色）。
 * 兩顆相鄰時接成一座 4×4 的小橋。以 [x, y, 寬, 高] 表示。
 */
export const ORB_LINKS = {
  left: [0, 4, 2, 4],
  right: [10, 4, 2, 4],
  up: [4, 0, 4, 2],
  down: [4, 10, 4, 2],
} as const;

/** 消除瞬間的閃爍畫面 */
export const BURST = [
  '.....WW.....',
  '.B...WW...B.',
  '..B..LL..B..',
  '...B.LL.B...',
  '....LWWL....',
  'WWLLWWWWLLWW',
  'WWLLWWWWLLWW',
  '....LWWL....',
  '...B.LL.B...',
  '..B..LL..B..',
  '.B...WW...B.',
  '.....WW.....',
];
