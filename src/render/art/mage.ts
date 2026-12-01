/**
 * 企鵝法師（32×40），分層組合。
 * K 墨色、B 藍、b 深藍、W 白、S 銀灰、O 橘、P 淡粉、H 帽子藍、R 紅、G 金、C 書封暗紅
 */

/** 身體左半邊（第 13 列起），左右鏡射成完整身體 */
export const BODY_TOP = 13;
export const BODY_HALF = [
  '......KBBBBBBBBB',
  '.....KBBBBBBBBBB',
  '....KBBBBBBBBBBB',
  '....KBBBWWWWBBBB',
  '...KBBWWWWWWWBBB',
  '...KBWWWWWWWWWBB',
  '...KBWWWWWWWWWWW',
  '...KBWWWWWWWWWWW',
  '...KBWWWWWWWWWWW',
  '...KBWPPWWWWWWOO',
  '...KBWPPWWWWWOOO',
  '...KbBWWWWWWWWOO',
  '....KbBWWWWWWWWW',
  '.....KbBBWWWWWWW',
  '......KbBBWWWWWW',
  '.....KbBBWWWWWWW',
  '....KbBBWWWWWWWW',
  '...KbBKBWWWWWWWW',
  '..KbBKbBWWWWWWWW',
  '..KbKKbBWWWWWWWW',
  '...K.KbBWWWWWWWW',
  '.....KbBSWWWWWWW',
  '......KbBSWWWWWW',
  '.......KbBSSSSSS',
  '......KOOOKKKKKK',
  '.....KOOOOOK....',
  '.....KKKKKKK....',
];

/** 舉起右翅膀時取代身體右側的列（左半寫法，鏡射後使用）：去掉垂下的翅膀 */
export const BODY_NO_FLIPPER_FROM = 16;
export const BODY_NO_FLIPPER = [
  '.....KbBBWWWWWWW',
  '.....KbBWWWWWWWW',
  '.....KbBWWWWWWWW',
  '.....KbBWWWWWWWW',
  '.....KbBWWWWWWWW',
];

/** 寬邊尖帽：紅帽帶、白羽毛、金色星星 */
export const HAT = [
  '...............bb',
  '..............bHHb',
  '.............bHHHHb',
  '.............bHGHHHb',
  '...KK.......bHHGHHHb',
  '..KWWK......bGGGGGHHb',
  '..KWWWK....bHHGGGHHHb',
  '...KWSWK...bHGGHGGHHHb',
  '....KWSWK.bHHGHHHGHHHHb',
  '.....KWSWKRRRRRRRRRRRRb',
  '......KKKRRRRRRRRRRRRRRb',
  '....bbbHHHHHHHHHHHHHHHHbbbb',
  '.bbbHHHHHHHHHHHHHHHHHHHHHHHbbb',
  'bHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHb',
  '.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
];

/** 沮喪時帽尖垂向一側 */
export const HAT_DROOP = [
  '',
  '',
  '',
  '..................bbbbbb',
  '...KK...........bbHHHHHHbb',
  '..KWWK.......bbbHHHHHHHHHHb',
  '..KWWWK....bbHHGGGHHbbbHHHHb',
  '...KWSWK...bHHGGGGGHb..bHHHb',
  '....KWSWK.bHHHHGGGHHHb..bHHb',
  '.....KWSWKRRRRRRRRRRRRb..bHb',
  '......KKKRRRRRRRRRRRRRRb.bGb',
  '....bbbHHHHHHHHHHHHHHHHbbbb',
  '.bbbHHHHHHHHHHHHHHHHHHHHHHHbbb',
  'bHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHb',
  '.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
];

/** 紅圍巾與垂下的尾巴，擺尾有兩格 */
export const SCARF_TOP = 25;
export const SCARF: readonly [string[], string[]] = [
  [
    '......KRRRRRRRRRRRRRRRRRRK',
    '......KRRRRRRRRRRRRRRRRRRK',
    '.......KKRRRRRRRRRRRRRRKK',
    '.........KRRRRKKKKKKKKK',
    '.........KRRRK',
    '.........KRRRK',
    '.........KRRRK',
    '.........KRKRK',
    '..........K.K',
  ],
  [
    '......KRRRRRRRRRRRRRRRRRRK',
    '......KRRRRRRRRRRRRRRRRRRK',
    '.......KKRRRRRRRRRRRRRRKK',
    '.........KRRRRKKKKKKKKK',
    '.........KRRRK',
    '........KRRRK',
    '........KRRRK',
    '........KRKRK',
    '.........K.K',
  ],
];

/** 打開的魔法書 */
export const BOOK = [
  '.KKKKK...KKKKK.',
  'KCWWWWK.KWWWWCK',
  'KCWSSWWKWWSSWCK',
  'KCWWWWWSWWWWWCK',
  'KCWSSSWSWSSSWCK',
  'KCWWWWWSWWWWWCK',
  'KCCWWWWSWWWWCCK',
  'KCCCCCCCCCCCCCK',
  '.KKKKKKKKKKKKK.',
];

/** 舉起書本時的右翅膀 */
export const RAISED_FLIPPER = [
  '......KK',
  '.....KBBK',
  '....KBBbK',
  '...KBBbK',
  '..KBBbK',
  '.KBBbK',
  'KBBbK',
  'KbbK',
  '.KK',
];

export type Eyes = 'open' | 'blink' | 'happy' | 'sad';

/** 左眼圖樣（右眼為鏡射），相對於 EYE 位置 */
export const EYES: Readonly<Record<Eyes, string[]>> = {
  open: ['.KK.', 'KWKK', 'KKKK', '.KK.'],
  blink: ['....', '....', 'KKKK', '....'],
  happy: ['....', '.KK.', 'K..K', '....'],
  sad: ['...K', '.KK.', '.WK.', '.KK.'],
};

export const EYE = { y: 18, left: 8, right: 20 } as const;

/** 書頁與施法時的光點 */
export const SPARK = ['.G.', 'GWG', '.G.'];
