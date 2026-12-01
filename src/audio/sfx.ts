/** 帶一點魔法感的音效與短曲 */
import type { Element } from '../core/types.ts';
import { midiToFreq, type VoiceGroup, type Wave } from './engine.ts';

/** 依序彈出一串音 */
function run(
  group: VoiceGroup,
  wave: Wave,
  notes: readonly number[],
  gap: number,
  volume: number,
  delay = 0,
): void {
  notes.forEach((midi, i) => {
    group.tone({
      wave,
      freq: midiToFreq(midi),
      start: group.now + delay + i * gap,
      duration: gap * 1.6,
      volume,
    });
  });
}

function sweep(
  group: VoiceGroup,
  wave: Wave,
  freq: number,
  slideTo: number,
  duration: number,
  volume: number,
  delay = 0,
): void {
  group.tone({ wave, freq, slideTo, start: group.now + delay, duration, volume });
}

export const SFX = {
  move: (g: VoiceGroup) => sweep(g, 'square', 330, 300, 0.04, 0.025),
  rotate: (g: VoiceGroup) => sweep(g, 'square', 440, 700, 0.07, 0.03),
  lock(g: VoiceGroup) {
    sweep(g, 'triangle', 200, 80, 0.1, 0.14);
    g.noise({ start: g.now, duration: 0.05, volume: 0.03, filter: 'lowpass', freq: 900 });
  },
  select: (g: VoiceGroup) => run(g, 'square', [76, 83], 0.05, 0.03),
  /** 火：爆燃；光：清脆鈴聲；水：氣泡 */
  clear(g: VoiceGroup, element: Element) {
    if (element === 'fire') {
      g.noise({
        start: g.now,
        duration: 0.35,
        volume: 0.07,
        filter: 'bandpass',
        freq: 500,
        slideTo: 2600,
      });
      sweep(g, 'square', 520, 180, 0.22, 0.03);
    } else if (element === 'light') {
      run(g, 'triangle', [84, 91, 88, 95], 0.06, 0.09);
    } else {
      for (let i = 0; i < 3; i++) {
        sweep(g, 'triangle', 260 + i * 90, 720 + i * 150, 0.09, 0.11, i * 0.08);
      }
    }
  },
  /** 連鎖：每多一段就沿著多利亞音階升一級 */
  chain(g: VoiceGroup, chain: number) {
    const scale = [62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81];
    const step = Math.min(chain - 2, scale.length - 5);
    run(g, 'square', [scale[step], scale[step + 2], scale[step + 4] + 12], 0.07, 0.04, 0.12);
  },
  monster(g: VoiceGroup) {
    sweep(g, 'square', 900, 140, 0.18, 0.035);
    run(g, 'triangle', [91, 98], 0.07, 0.07, 0.14);
  },
  speedUp: (g: VoiceGroup) => run(g, 'square', [81, 85, 88, 93], 0.07, 0.035, 0.15),
  levelClear(g: VoiceGroup) {
    run(g, 'square', [74, 77, 81, 83], 0.11, 0.045, 0.1);
    run(g, 'square', [81, 86], 0.18, 0.045, 0.62);
    run(g, 'triangle', [50, 55, 62], 0.3, 0.12, 0.1);
  },
  gameOver(g: VoiceGroup) {
    run(g, 'square', [69, 65, 67, 62], 0.22, 0.04, 0.1);
    run(g, 'triangle', [50, 46, 38], 0.34, 0.13, 0.2);
    sweep(g, 'triangle', 147, 73, 0.7, 0.1, 1.15);
  },
} as const;
