import { INPUT } from '../core/config.ts';

export type Command =
  'left' | 'right' | 'up' | 'down' | 'rotateCcw' | 'rotateCw' | 'pause' | 'confirm' | 'mute';

const KEYS: Record<string, Command> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
  KeyZ: 'rotateCcw',
  KeyX: 'rotateCw',
  KeyM: 'mute',
  KeyP: 'pause',
  Escape: 'pause',
  Enter: 'confirm',
  NumpadEnter: 'confirm',
  Space: 'confirm',
};

export type KeyboardHandlers = {
  command: (command: Command) => void;
  /** 視窗失去焦點 */
  blur: () => void;
};

/**
 * 鍵盤輸入。左右鍵的連續移動由 update(dt) 驅動，不使用計時器。
 */
export class Keyboard {
  private readonly held = new Set<Command>();
  /** 目前連續移動中的方向（最後按下者優先） */
  private repeating: 'left' | 'right' | null = null;
  private repeatTimer = 0;
  private readonly handlers: KeyboardHandlers;
  private readonly listeners = new AbortController();

  constructor(target: Window, handlers: KeyboardHandlers) {
    this.handlers = handlers;
    const options = { signal: this.listeners.signal };
    target.addEventListener('keydown', this.onKeyDown, options);
    target.addEventListener('keyup', this.onKeyUp, options);
    target.addEventListener('blur', this.onBlur, options);
  }

  /** 移除所有事件監聽 */
  dispose(): void {
    this.listeners.abort();
    this.onRelease();
  }

  isDown(command: Command): boolean {
    return this.held.has(command);
  }

  update(dt: number): void {
    if (!this.repeating) return;
    this.repeatTimer -= dt;
    if (this.repeatTimer <= 0) {
      this.repeatTimer += INPUT.repeatInterval;
      this.handlers.command(this.repeating);
    }
  }

  private readonly onKeyDown = (event: KeyboardEvent) => {
    const command = KEYS[event.code];
    // 保留瀏覽器快捷鍵
    if (!command || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    if (event.repeat) return;
    this.held.add(command);
    if (command === 'left' || command === 'right') {
      this.repeating = command;
      this.repeatTimer = INPUT.repeatDelay;
    }
    this.handlers.command(command);
  };

  private readonly onKeyUp = (event: KeyboardEvent) => {
    const command = KEYS[event.code];
    if (!command) return;
    this.held.delete(command);
    if (command === this.repeating) {
      const other = command === 'left' ? 'right' : 'left';
      this.repeating = this.held.has(other) ? other : null;
      this.repeatTimer = INPUT.repeatDelay;
    }
  };

  private onRelease(): void {
    this.held.clear();
    this.repeating = null;
  }

  private readonly onBlur = () => {
    this.onRelease();
    this.handlers.blur();
  };
}
