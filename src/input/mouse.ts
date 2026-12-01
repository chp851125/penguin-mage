import { SCREEN } from '../core/config.ts';

export type MouseHandlers = {
  /** 左鍵點擊，座標為邏輯解析度 */
  click: (x: number, y: number) => void;
  move: (x: number, y: number) => void;
};

/** 滑鼠輸入：把畫面上的位置換算成邏輯座標 */
export class Mouse {
  private readonly listeners = new AbortController();

  constructor(canvas: HTMLCanvasElement, handlers: MouseHandlers) {
    const listen = (type: 'click' | 'mousemove', handler: (x: number, y: number) => void) => {
      canvas.addEventListener(
        type,
        (event) => {
          const rect = canvas.getBoundingClientRect();
          handler(
            ((event.clientX - rect.left) / rect.width) * SCREEN.width,
            ((event.clientY - rect.top) / rect.height) * SCREEN.height,
          );
        },
        { signal: this.listeners.signal },
      );
    };
    listen('click', handlers.click);
    listen('mousemove', handlers.move);
  }

  /** 移除所有事件監聽 */
  dispose(): void {
    this.listeners.abort();
  }
}
