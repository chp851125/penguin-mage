import { AudioDirector } from './audio/director.ts';
import { LOOP } from './core/config.ts';
import { Keyboard } from './input/keyboard.ts';
import { Mouse } from './input/mouse.ts';
import { Effects } from './render/effects.ts';
import { clickTargets, drawApp } from './render/screens.ts';
import { getSprite } from './render/sprites.ts';
import { fitCanvas } from './render/viewport.ts';
import './style.css';
import { App } from './ui/app.ts';
import { EventWatcher } from './ui/events.ts';

const canvas = document.querySelector<HTMLCanvasElement>('#screen')!;
const ctx = canvas.getContext('2d')!;
// 分頁圖示也由程式產生
document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href = getSprite({
  kind: 'icon',
}).toDataURL('image/png');
const app = new App();
const effects = new Effects();
const watcher = new EventWatcher();
const audio = new AudioDirector();
const keyboard = new Keyboard(window, {
  command: (command) => {
    // 瀏覽器要求使用者操作後才能發聲
    audio.unlock();
    app.handle(command);
    audio.sync(app);
    dispatch();
  },
  blur: () => {
    app.pause();
    dispatch();
    audio.sync(app);
  },
});

/** 滑鼠位置上的可點區域 */
function targetAt(x: number, y: number) {
  return clickTargets(app, effects).find(
    (t) => x >= t.x && x < t.x + t.width && y >= t.y && y < t.y + t.height,
  );
}

const mouse = new Mouse(canvas, {
  click: (x, y) => {
    audio.unlock();
    const hit = targetAt(x, y);
    if (!hit) return;
    app.click(hit.action);
    audio.sync(app);
    dispatch();
  },
  move: (x, y) => {
    canvas.style.cursor = targetAt(x, y) ? 'pointer' : 'default';
  },
});

/** 把剛發生的事件交給畫面特效與音效 */
function dispatch() {
  for (const event of watcher.poll(app)) {
    effects.handle(event);
    audio.handle(event);
  }
}

let last = performance.now();
let pending = 0;

/** 整個遊戲唯一的迴圈 */
function frame(now: number) {
  pending += Math.min(Math.max(now - last, 0) / 1000, LOOP.maxFrameTime);
  last = now;
  while (pending >= LOOP.step) {
    keyboard.update(LOOP.step);
    app.update(LOOP.step, keyboard.isDown('down'));
    dispatch();
    // 暫停時畫面特效一起凍結
    if (app.game?.status !== 'paused') effects.update(LOOP.step);
    pending -= LOOP.step;
  }
  audio.sync(app);
  fitCanvas(canvas, ctx);
  drawApp(ctx, app, effects);
  requestAnimationFrame(frame);
}

dispatch();
requestAnimationFrame(frame);

// 開發時熱更新：停掉舊的監聽，改以整頁重新載入避免迴圈重複
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    keyboard.dispose();
    mouse.dispose();
    audio.dispose();
  });
  import.meta.hot.accept(() => location.reload());
}
