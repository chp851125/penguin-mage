import { MUSIC_OFF, type App } from '../ui/app.ts';
import type { GameEvent } from '../ui/events.ts';
import { Engine, type VoiceGroup } from './engine.ts';
import { Music } from './music.ts';
import { SFX } from './sfx.ts';

/** 依遊戲狀態控制背景音樂，依事件播放音效；只讀取狀態 */
export class AudioDirector {
  private readonly engine = new Engine();
  private readonly music = new Music(this.engine);
  private effects: VoiceGroup | null = null;
  /** 過關或失敗短曲，開新局時要能中途停掉 */
  private jingle: VoiceGroup | null = null;

  /** 在使用者按鍵時呼叫 */
  unlock(): void {
    this.engine.unlock();
  }

  /** 讓靜音與背景音樂跟上目前狀態；每個畫格呼叫 */
  sync(app: Readonly<App>): void {
    this.engine.setMuted(app.muted);
    if (!app.game) this.stopJingle();
    const status = app.game?.status;
    if (app.music === MUSIC_OFF || status === 'levelClear' || status === 'gameOver') {
      this.music.stop();
    } else if (status === 'paused') {
      this.music.pause();
    } else {
      this.music.play(app.music);
    }
    this.music.update();
  }

  handle(event: GameEvent): void {
    this.effects ??= this.engine.createGroup();
    const sfx = this.effects;
    if (!sfx) return;
    switch (event.type) {
      case 'levelStart':
        this.stopJingle();
        SFX.select(sfx);
        break;
      case 'select':
        SFX.select(sfx);
        break;
      case 'move':
      case 'rotate':
      case 'lock':
      case 'speedUp':
        SFX[event.type](sfx);
        break;
      case 'clearStart':
        new Set(event.cells.map((c) => c.element)).forEach((element) => SFX.clear(sfx, element));
        if (event.chain > 1) SFX.chain(sfx, event.chain);
        break;
      case 'clearEnd':
        if (event.cells.some((c) => c.monster)) SFX.monster(sfx);
        break;
      case 'levelClear':
      case 'gameOver':
        this.stopJingle();
        this.jingle = this.engine.createGroup();
        if (this.jingle) SFX[event.type](this.jingle);
        break;
      case 'spawn':
        break;
    }
  }

  dispose(): void {
    this.music.stop();
    this.engine.dispose();
  }

  private stopJingle(): void {
    this.jingle?.stop();
    this.jingle = null;
  }
}
