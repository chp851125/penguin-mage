/**
 * 兩首原創循環曲。
 * 旋律寫法：每格一個八分音符；音名＝起音、'-'＝延長、'.'＝休止。
 */

export type Bar = { chord: Chord; melody: string };

export type Song = {
  bpm: number;
  stepsPerBar: number;
  style: 'march' | 'drift';
  bars: readonly Bar[];
};

/** 和弦組成音（MIDI 音高）：根音、三音、五音 */
export const CHORDS = {
  C: [48, 52, 55],
  Dm: [50, 53, 57],
  Em: [52, 55, 59],
  F: [53, 57, 60],
  G: [43, 47, 50],
  Am: [45, 48, 52],
} as const;

export type Chord = keyof typeof CHORDS;

const bar = (chord: Chord, melody: string): Bar => ({ chord, melody });

/** 音樂 1：D 多利亞調式，4/4 拍，每分鐘 112 拍，16 小節（約 34 秒） */
const ADVENTURE: Song = {
  bpm: 112,
  stepsPerBar: 8,
  style: 'march',
  bars: [
    // 動機（4 小節）
    bar('Dm', 'A4 - D5 E5 . A5 F5 -'),
    bar('G', 'G5 . D5 B4 - C5 D5 .'),
    bar('C', 'E5 - C5 G4 . D5 E5 G5'),
    bar('Am', 'E5 - - . C5 B4 A4 .'),
    // 變奏一：句尾向上推
    bar('Dm', 'A4 - D5 E5 . A5 F5 G5'),
    bar('G', 'B5 - G5 D5 . E5 D5 B4'),
    bar('Am', 'C5 E5 . A5 G5 - E5 .'),
    bar('Dm', 'D5 - - - . . A4 C5'),
    // 發展：動機倒影與移位
    bar('F', 'F5 - C5 B4 . G4 A4 -'),
    bar('C', 'G4 . C5 E5 - D5 C5 .'),
    bar('G', 'D5 - G5 B5 . D5 F5 -'),
    bar('Am', 'E5 - A4 . B4 C5 E5 .'),
    // 再現與收束
    bar('Dm', 'D5 . A5 . F5 E5 D5 A4'),
    bar('G', 'B4 - D5 . G5 - A5 B5'),
    bar('Em', 'G5 . E5 B4 - D5 E5 -'),
    bar('Dm', 'D5 - - . A4 . D5 .'),
  ],
};

/** 音樂 2：F 利底亞調式，3/4 拍，每分鐘 84 拍，24 小節（約 51 秒） */
const MYSTERY: Song = {
  bpm: 84,
  stepsPerBar: 6,
  style: 'drift',
  bars: [
    // 動機（4 小節）
    bar('F', 'C5 - B4 - . E5'),
    bar('G', 'D5 - - G4 B4 -'),
    bar('Em', 'G5 - E5 . B4 D5'),
    bar('F', 'C5 - - - . .'),
    // 變奏一：往高處延伸
    bar('F', 'C5 - B4 - E5 A5'),
    bar('G', 'G5 - D5 . B4 -'),
    bar('Am', 'A4 C5 - E5 . B5'),
    bar('F', 'A5 - - . F5 -'),
    // 發展：移位
    bar('Dm', 'F5 - E5 - . A4'),
    bar('Em', 'G4 - - B4 E5 -'),
    bar('F', 'A5 . F5 B4 - C5'),
    bar('G', 'D5 - - - . .'),
    // 發展：截取動機片段
    bar('Am', 'E5 . A4 B4 - .'),
    bar('G', 'D5 . G4 A4 - .'),
    bar('F', 'C5 . F5 B5 - A5'),
    bar('Em', 'G5 - - E5 - .'),
    // 高潮
    bar('F', 'A5 - B5 - . C5'),
    bar('G', 'D5 - G5 - F5 D5'),
    bar('Em', 'E5 - B4 . G4 B4'),
    bar('F', 'C5 - - F4 A4 -'),
    // 再現與收束
    bar('F', 'C5 - B4 - . E5'),
    bar('G', 'D5 - - B4 G5 -'),
    bar('Em', 'E5 - G5 . D5 B4'),
    bar('F', 'C5 - - - . .'),
  ],
};

export const SONGS: readonly Song[] = [ADVENTURE, MYSTERY];
