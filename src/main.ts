import { LOOP } from './core/config.ts';
import { Game } from './core/game.ts';
import { Keyboard } from './input/keyboard.ts';
import { clearScreen, drawBoard } from './render/renderer.ts';
import { fitCanvas } from './render/viewport.ts';
import './style.css';

const canvas = document.querySelector<HTMLCanvasElement>('#screen')!;
const ctx = canvas.getContext('2d')!;
const game = new Game(0, 'medium');

const keyboard = new Keyboard(window, {
  command: (command) => {
    if (command === 'left') game.move(-1);
    else if (command === 'right') game.move(1);
    else if (command === 'rotateCcw') game.rotate('ccw');
    else if (command === 'rotateCw') game.rotate('cw');
    else if (command === 'pause') {
      if (game.status === 'paused') game.resume();
      else game.pause();
    }
  },
  blur: () => game.pause(),
});

let last = performance.now();
let pending = 0;

function frame(now: number) {
  pending += Math.min((now - last) / 1000, LOOP.maxFrameTime);
  last = now;
  while (pending >= LOOP.step) {
    keyboard.update(LOOP.step);
    game.setSoftDrop(keyboard.isDown('down'));
    game.update(LOOP.step);
    pending -= LOOP.step;
  }
  fitCanvas(canvas, ctx);
  clearScreen(ctx);
  drawBoard(ctx, game);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
