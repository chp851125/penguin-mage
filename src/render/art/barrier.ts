/**
 * 結界的水晶柱外框。
 * K 墨色外緣、d 深藍、B 藍、S 銀、W 白色亮點
 */
/** 柱身（8×16，可上下重複拼接） */
export const PILLAR = [
  'KSBBddKK',
  'KWSBddKK',
  'KWSBBdKK',
  'KWSBBdKK',
  'KSSBBddK',
  'KSBBBddK',
  'KSBBdddK',
  'KSBBdddK',
  'KBBBddKK',
  'KBSBddKK',
  'KBSSBdKK',
  'KBWSBdKK',
  'KdBSBddK',
  'KddBBddK',
  'KKddddKK',
  'KKKddKKK',
];

/** 四角的水晶（12×14） */
export const CRYSTAL_CAP = [
  '.....KK.....',
  '....KWSK....',
  '...KWWSBK...',
  '..KWWSBBdK..',
  '.KWWSBBBddK.',
  'KWWSBBBBdddK',
  'KSSSBBBBdddK',
  'KBSSSBBddddK',
  'KBBSSBdddddK',
  '.KBBSBddddK.',
  '..KBBdddKK..',
  '...KBddKK...',
  '....KdKK....',
  '.....KK.....',
];

/** 上下橫樑（8×5，可左右重複拼接） */
export const BEAM = ['KKKKKKKK', 'SWWSSBBS', 'BSSBBBdB', 'dddddddd', 'KKKKKKKK'];

/** 水晶柱上流動的微光 */
export const GLINT = ['.W.', 'WWW', '.W.'];
