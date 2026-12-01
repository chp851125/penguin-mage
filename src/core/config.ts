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

/** 美術固定調色盤（元素色另見 ELEMENT_COLORS，僅在同色相內加明暗） */
export const PALETTE = {
  // 企鵝
  blue: '#4a90e2',
  deepBlue: '#2f5fb8',
  ink: '#1f2a44',
  white: '#ffffff',
  orange: '#ff9f43',
  pink: '#ffc2d6',
  silver: '#9aa5b8',
  // 裝扮
  hatBlue: '#2b3a67',
  red: '#ef4b4b',
  gold: '#f2c230',
  bookRed: '#8b3a3a',
} as const;

/** 各元素的明暗階：base 為固定元素色 */
export const ELEMENT_SHADES = {
  fire: { base: ELEMENT_COLORS.fire, light: '#ff9a8f', dark: '#b8303f', outline: '#6e1a2a' },
  light: { base: ELEMENT_COLORS.light, light: '#ffffff', dark: '#c3cbdc', outline: '#7f89a3' },
  water: { base: ELEMENT_COLORS.water, light: '#93bdff', dark: '#2559bd', outline: '#16336f' },
} as const;

/** 介面顏色 */
export const UI_COLORS = {
  background: '#1b1b2f',
  barrierFill: '#0c0c1a',
  panel: '#23233f',
  panelEdge: '#4a4f7c',
  text: '#f4f6fa',
  textDim: '#9aa5b8',
  accent: '#f2c230',
  shadow: '#0a0a14',
  overlay: 'rgba(8, 8, 18, 0.82)',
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
  low: { label: '低', fallInterval: 1.0, scoreMultiplier: 1 },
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
export const SCREEN = { width: 320, height: 240 } as const;

/** 盤面一格的邏輯像素大小，以及盤面左上角位置 */
export const LAYOUT = { cellSize: 12, boardX: 112, boardY: 32 } as const;

/** 邏輯更新的固定步長，以及單一畫格最多補算的時間 */
export const LOOP = { step: 1 / 60, maxFrameTime: 0.1 } as const;
