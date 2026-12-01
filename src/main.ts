import { LOOP } from './core/config.ts';
import { Keyboard } from './input/keyboard.ts';
import { drawApp } from './render/screens.ts';
import { fitCanvas } from './render/viewport.ts';
import './style.css';
import { App } from './ui/app.ts';

const canvas = document.querySelector<HTMLCanvasElement>('#screen')!;
const ctx = canvas.getContext('2d')!;
const app = new App();
const keyboard = new Keyboard(window, {
  command: (command) => app.handle(command),
  blur: () => app.pause(),
});

let last = performance.now();
let pending = 0;

/** 整個遊戲唯一的迴圈 */
function frame(now: number) {
  pending += Math.min(Math.max(now - last, 0) / 1000, LOOP.maxFrameTime);
  last = now;
  while (pending >= LOOP.step) {
    keyboard.update(LOOP.step);
    app.update(LOOP.step, keyboard.isDown('down'));
    pending -= LOOP.step;
  }
  fitCanvas(canvas, ctx);
  drawApp(ctx, app);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// 開發時熱更新：停掉舊的監聽，改以整頁重新載入避免迴圈重複
if (import.meta.hot) {
  import.meta.hot.dispose(() => keyboard.dispose());
  import.meta.hot.accept(() => location.reload());
}
