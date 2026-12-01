/** Web Audio 基礎：方波、三角波、噪音三種聲道。音量刻意保守 */

const MASTER_VOLUME = 0.6;
/** 停止一組聲音時的淡出秒數 */
const FADE = 0.03;

export type Wave = 'square' | 'triangle';

export type ToneOptions = {
  wave: Wave;
  /** 起始頻率（Hz） */
  freq: number;
  /** 結束時滑到的頻率 */
  slideTo?: number;
  start: number;
  duration: number;
  volume: number;
};

export type NoiseOptions = {
  start: number;
  duration: number;
  volume: number;
  filter: 'highpass' | 'bandpass' | 'lowpass';
  freq: number;
  slideTo?: number;
};

export const midiToFreq = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** 可以整組停止的一群聲音，避免切換曲目時重疊或殘留 */
export class VoiceGroup {
  private readonly context: AudioContext;
  private readonly noiseBuffer: AudioBuffer;
  private readonly output: GainNode;
  private readonly sources = new Set<AudioScheduledSourceNode>();

  constructor(context: AudioContext, destination: AudioNode, noiseBuffer: AudioBuffer) {
    this.context = context;
    this.noiseBuffer = noiseBuffer;
    this.output = context.createGain();
    this.output.connect(destination);
  }

  get now(): number {
    return this.context.currentTime;
  }

  tone({ wave, freq, slideTo, start, duration, volume }: ToneOptions): void {
    const oscillator = this.context.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(freq, start);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    this.play(oscillator, oscillator, start, duration, volume);
  }

  noise({ start, duration, volume, filter, freq, slideTo }: NoiseOptions): void {
    const source = this.context.createBufferSource();
    source.buffer = this.noiseBuffer;
    source.loop = true;
    const shaper = this.context.createBiquadFilter();
    shaper.type = filter;
    shaper.frequency.setValueAtTime(freq, start);
    if (slideTo) shaper.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    source.connect(shaper);
    this.play(source, shaper, start, duration, volume);
  }

  /** 立即淡出並停止所有已排程的聲音；之後不可再使用 */
  stop(): void {
    const now = this.context.currentTime;
    this.output.gain.setValueAtTime(1, now);
    this.output.gain.linearRampToValueAtTime(0, now + FADE);
    for (const source of this.sources) source.stop(now + FADE);
    if (this.sources.size === 0) this.output.disconnect();
    else setTimeout(() => this.output.disconnect(), 200);
  }

  /** 套上起音與收尾的音量包絡後播放 */
  private play(
    source: AudioScheduledSourceNode,
    tail: AudioNode,
    start: number,
    duration: number,
    volume: number,
  ): void {
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.008);
    gain.gain.linearRampToValueAtTime(volume * 0.6, start + duration * 0.6);
    gain.gain.linearRampToValueAtTime(0, start + duration);
    tail.connect(gain).connect(this.output);
    this.sources.add(source);
    source.onended = () => {
      this.sources.delete(source);
      gain.disconnect();
    };
    source.start(start);
    source.stop(start + duration + 0.02);
  }
}

export class Engine {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;

  /** 必須在使用者按鍵時呼叫：第一次建立音訊，之後負責喚醒 */
  unlock(): void {
    if (!this.context) {
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : MASTER_VOLUME;
      this.master.connect(this.context.destination);
      const rate = this.context.sampleRate;
      this.noiseBuffer = this.context.createBuffer(1, rate, rate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  setMuted(muted: boolean): void {
    if (muted === this.muted) return;
    this.muted = muted;
    if (this.context && this.master) {
      this.master.gain.setValueAtTime(muted ? 0 : MASTER_VOLUME, this.context.currentTime);
    }
  }

  /** 音訊尚未啟用時回傳 null */
  createGroup(): VoiceGroup | null {
    if (!this.context || !this.master || !this.noiseBuffer) return null;
    return new VoiceGroup(this.context, this.master, this.noiseBuffer);
  }

  dispose(): void {
    void this.context?.close();
    this.context = null;
  }
}
