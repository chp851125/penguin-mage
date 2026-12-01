/** 遊戲所有可調數值。時間單位一律為秒。 */

/** 結界盤面尺寸（欄 × 列） */
export const BOARD = { cols: 8, rows: 16 } as const;

/** 三種元素：火、光、水 */
export const ELEMENTS = ['fire', 'light', 'water'] as const;

export const ELEMENT_COLORS = {
  fire: '#ef4b4b',
  light: '#f4f6fa',
  water: '#3b82f6',
} as const;

/** 介面顏色 */
export const UI_COLORS = {
  background: '#12121f',
  barrierFill: '#07070f',
  barrierFrame: '#6b6f9c',
  panel: '#1d1d33',
  text: '#f4f6fa',
  textDim: '#8b8fb8',
  accent: '#ffd45e',
  outline: '#05050a',
  overlay: 'rgba(5, 5, 12, 0.82)',
} as const;

/** 新元素珠對出現位置（左側那顆的欄、列），水平置中於最上列 */
export const SPAWN = { x: 3, y: 0 } as const;

/** 同元素連續幾顆以上就消除 */
export const MATCH_LENGTH = 4;

export const LEVEL = {
  minStart: 0,
  maxStart: 20,
  /** 怪物數 = base + perLevel × 關卡 */
  baseMonsters: 4,
  perLevel: 4,
  /** 關卡超過此值後怪物數固定 */
  capLevel: 20,
} as const;

export const MONSTER_AREA = {
  /** 怪物只擺在結界下方這幾列 */
  rows: 12,
  /** 開局同元素最多可相連幾隻（不得出現三連） */
  maxRun: 2,
} as const;

export const SPEEDS = {
  low: { label: '低', fallInterval: 0.7, scoreMultiplier: 1 },
  medium: { label: '中', fallInterval: 0.45, scoreMultiplier: 2 },
  high: { label: '高', fallInterval: 0.25, scoreMultiplier: 3 },
} as const;

export const SPEED_ORDER = ['low', 'medium', 'high'] as const;

export const SPEED_UP = {
  /** 每落下幾對加快一階（換關歸零） */
  everyPairs: 10,
  /** 每加快一階，每格間隔乘上此值 */
  intervalFactor: 0.92,
  /** 每格間隔下限 */
  minInterval: 0.08,
} as const;

export const TIMING = {
  /** 按住 ↓ 時每格間隔 */
  softDropInterval: 0.04,
  /** 消除前閃爍時間 */
  clearDelay: 0.4,
  /** 消除後與連鎖中，每掉一格的間隔 */
  settleInterval: 0.14,
  /** 過關或失敗後，多久內忽略確認鍵 */
  resultInputDelay: 0.5,
} as const;

export const SCORING = {
  /** 同一次動作中第一隻怪物的分數 */
  monsterBase: 100,
  /** 之後每多一隻，該隻分數再乘上此值 */
  comboFactor: 2,
} as const;

export const INPUT = {
  /** 按住 ← → 多久後開始連續移動 */
  repeatDelay: 0.17,
  /** 連續移動的間隔 */
  repeatInterval: 0.06,
} as const;

/** 固定邏輯解析度（畫面以此座標繪製，再整數倍放大） */
export const SCREEN = { width: 256, height: 240 } as const;

/** 盤面一格的邏輯像素大小，以及盤面左上角位置 */
export const LAYOUT = { cellSize: 12, boardX: 80, boardY: 32 } as const;

/** 邏輯更新的固定步長，以及單一畫格最多補算的時間 */
export const LOOP = { step: 1 / 60, maxFrameTime: 0.1 } as const;
