import { midiToFreq, type Engine, type VoiceGroup } from './engine.ts';
import { CHORDS, SONGS, type Song } from './songs.ts';

/** 預先排程的秒數 */
const LOOKAHEAD = 0.25;
const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

type Note = { midi: number; length: number };

/** 把旋律字串展開成「每一格要開始的音」 */
function compile(song: Song): (Note | null)[] {
  const tokens = song.bars.flatMap((b) => b.melody.split(' '));
  return tokens.map((token, i) => {
    if (token === '.' || token === '-') return null;
    let length = 1;
    while (tokens[i + length] === '-') length++;
    const midi = SEMITONES[token[0]] + (Number(token[1]) + 1) * 12;
    return { midi, length };
  });
}

const MELODIES = SONGS.map(compile);

/** 循環背景音樂。由主迴圈呼叫 update() 往前排程，不使用計時器 */
export class Music {
  private readonly engine: Engine;
  private group: VoiceGroup | null = null;
  private track: number | null = null;
  private step = 0;
  private nextTime = 0;

  constructor(engine: Engine) {
    this.engine = engine;
  }

  /** 播放指定曲目；同一首正在播放時不重來 */
  play(track: number): void {
    if (this.track !== track) {
      this.stop();
      this.track = track;
    }
    if (this.group) return;
    this.group = this.engine.createGroup();
    if (this.group) this.nextTime = this.group.now + 0.06;
  }

  /** 停止發聲但保留播放位置 */
  pause(): void {
    this.group?.stop();
    this.group = null;
  }

  /** 停止並回到開頭 */
  stop(): void {
    this.pause();
    this.track = null;
    this.step = 0;
  }

  update(): void {
    const group = this.group;
    if (!group || this.track === null) return;
    const song = SONGS[this.track];
    const stepTime = 60 / song.bpm / 2;
    // 畫面停頓過久時直接跳到現在，不補播
    if (this.nextTime < group.now) this.nextTime = group.now + 0.05;
    while (this.nextTime < group.now + LOOKAHEAD) {
      this.scheduleStep(group, song, this.step, this.nextTime, stepTime);
      this.step = (this.step + 1) % MELODIES[this.track].length;
      this.nextTime += stepTime;
    }
  }

  private scheduleStep(
    group: VoiceGroup,
    song: Song,
    step: number,
    start: number,
    stepTime: number,
  ): void {
    const beat = step % song.stepsPerBar;
    const [root, third, fifth] = CHORDS[song.bars[Math.floor(step / song.stepsPerBar)].chord];
    const note = MELODIES[this.track!][step];
    if (note) {
      group.tone({
        wave: 'square',
        freq: midiToFreq(note.midi),
        start,
        duration: note.length * stepTime * 0.95,
        volume: 0.045,
      });
    }

    const bass = (midi: number, length: number) =>
      group.tone({
        wave: 'triangle',
        freq: midiToFreq(midi),
        start,
        duration: length * stepTime * 0.9,
        volume: 0.11,
      });
    const chime = (midi: number) =>
      group.tone({
        wave: 'square',
        freq: midiToFreq(midi),
        start,
        duration: stepTime * 0.6,
        volume: 0.012,
      });
    const hat = (volume: number) =>
      group.noise({ start, duration: 0.05, volume, filter: 'highpass', freq: 6000 });

    if (song.style === 'march') {
      // 低音根音與五音交替、反拍分解和弦、輕鼓點
      if (beat === 0 || beat === 4) bass(root, 2);
      if (beat === 2 || beat === 6) bass(fifth, 1);
      if (beat === 7) bass(root + 12, 1);
      if (beat % 2 === 1) chime([root, third, fifth, third][(beat - 1) / 2] + 12);
      if (beat === 0 || beat === 4) {
        group.tone({
          wave: 'triangle',
          freq: 130,
          slideTo: 45,
          start,
          duration: 0.12,
          volume: 0.1,
        });
      }
      if (beat === 2 || beat === 6) hat(0.03);
    } else {
      // 長低音、流動的高音分解和弦、細碎的沙鈴
      if (beat === 0) bass(root, 3);
      if (beat === 3) bass(fifth, 3);
      chime([root, fifth, third + 12, root + 12, third + 12, fifth][beat] + 12);
      if (beat === 2 || beat === 4) hat(0.015);
    }
  }
}
