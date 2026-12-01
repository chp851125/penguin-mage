import { ELEMENTS, LAYOUT, SCREEN, SPEEDS, SPEED_ORDER, UI_COLORS } from '../core/config.ts';
import type { Game } from '../core/game.ts';
import { MENU_ROWS, OVERLAY_OPTIONS, type App, type OverlayStatus } from '../ui/app.ts';
import { clearScreen, drawBoard, drawPreview, drawSprite } from './renderer.ts';
import { drawText } from './text.ts';

const CENTER = SCREEN.width / 2;
const LEFT_PANEL = 38;
const RIGHT_PANEL = 218;

const OVERLAY_TITLES: Record<OverlayStatus, string> = {
  paused: '暫停',
  levelClear: '過關！',
  gameOver: '結界失守',
};

/** 依目前狀態繪製整個畫面；只讀取狀態，不做任何修改 */
export function drawApp(ctx: CanvasRenderingContext2D, app: Readonly<App>): void {
  clearScreen(ctx);
  const game = app.game;
  if (!game) {
    drawMenu(ctx, app);
    return;
  }
  drawBoard(ctx, game);
  drawHud(ctx, game);
  if (game.status !== 'playing') drawOverlay(ctx, app, game, game.status);
}

function drawMenu(ctx: CanvasRenderingContext2D, app: Readonly<App>): void {
  drawText(ctx, '企鵝法師', CENTER, 34, { size: 24, color: UI_COLORS.accent });
  drawText(ctx, 'PENGUIN MAGE', CENTER, 56, { size: 11 });
  ELEMENTS.forEach((element, i) => {
    drawSprite(ctx, { kind: 'orb', element, link: null }, CENTER - 24 + i * 18, 66);
  });

  const rows = {
    level: { y: 104, text: `起始關卡  ◀ ${app.startLevel} ▶` },
    speed: { y: 126, text: '速度' },
    start: { y: 156, text: '開始' },
  };
  MENU_ROWS.forEach((row, i) => {
    const { y, text } = rows[row];
    const selected = app.menuRow === i;
    if (selected) highlight(ctx, y, 168);
    const color = selected ? UI_COLORS.accent : UI_COLORS.text;
    if (row !== 'speed') {
      drawText(ctx, text, CENTER, y, { size: 11, color });
      return;
    }
    drawText(ctx, text, CENTER - 48, y, { size: 11, color });
    SPEED_ORDER.forEach((speed, j) => {
      const x = CENTER + j * 24;
      const chosen = app.speed === speed;
      if (chosen) {
        ctx.fillStyle = color;
        ctx.fillRect(x - 8, y + 7, 16, 1);
      }
      drawText(ctx, SPEEDS[speed].label, x, y, {
        size: 11,
        color: chosen ? color : UI_COLORS.textDim,
      });
    });
  });

  const hint = { size: 8, color: UI_COLORS.textDim };
  drawText(ctx, '↑↓ 選擇  ←→ 調整  Enter 開始', CENTER, 188, hint);
  drawText(ctx, '遊戲中：←→ 移動  ↓ 加速', CENTER, 206, hint);
  drawText(ctx, 'Z / X 旋轉  P / Esc 暫停', CENTER, 218, hint);
}

function drawHud(ctx: CanvasRenderingContext2D, game: Game): void {
  stat(ctx, '分數', String(game.score), LEFT_PANEL, 44);
  stat(ctx, '關卡', String(game.level), LEFT_PANEL, 88);
  stat(ctx, '速度', SPEEDS[game.speed].label, LEFT_PANEL, 132);

  panel(ctx, RIGHT_PANEL, 36, 44);
  drawText(ctx, '下一對', RIGHT_PANEL, 46, { size: 8, color: UI_COLORS.textDim });
  drawPreview(ctx, game.next, RIGHT_PANEL - LAYOUT.cellSize, 58);
  stat(ctx, '剩餘怪物', String(game.monstersLeft), RIGHT_PANEL, 88);
}

function drawOverlay(
  ctx: CanvasRenderingContext2D,
  app: Readonly<App>,
  game: Game,
  status: OverlayStatus,
): void {
  ctx.fillStyle = UI_COLORS.overlay;
  ctx.fillRect(0, 0, SCREEN.width, SCREEN.height);
  drawText(ctx, OVERLAY_TITLES[status], CENTER, 52, { size: 20, color: UI_COLORS.accent });

  if (status !== 'paused') {
    const lines = [`分數  ${game.score}`, `到達關卡  ${game.level}`];
    if (status === 'gameOver') lines.push(`本次最高分  ${app.bestScore}`);
    lines.forEach((line, i) => drawText(ctx, line, CENTER, 90 + i * 18, { size: 11 }));
  }

  OVERLAY_OPTIONS[status].forEach((label, i) => {
    const y = 162 + i * 20;
    const selected = app.overlayChoice === i;
    if (selected) highlight(ctx, y, 100);
    drawText(ctx, label, CENTER, y, {
      size: 11,
      color: selected ? UI_COLORS.accent : UI_COLORS.text,
    });
  });
  drawText(ctx, '↑↓ 選擇  Enter 確定', CENTER, 216, { size: 8, color: UI_COLORS.textDim });
}

function highlight(ctx: CanvasRenderingContext2D, centerY: number, width: number): void {
  ctx.fillStyle = UI_COLORS.panel;
  ctx.fillRect(CENTER - width / 2, centerY - 9, width, 18);
}

function panel(ctx: CanvasRenderingContext2D, centerX: number, y: number, height: number): void {
  ctx.fillStyle = UI_COLORS.panel;
  ctx.fillRect(centerX - 32, y, 64, height);
}

function stat(
  ctx: CanvasRenderingContext2D,
  label: string,
  value: string,
  centerX: number,
  y: number,
): void {
  panel(ctx, centerX, y - 8, 36);
  drawText(ctx, label, centerX, y + 2, { size: 8, color: UI_COLORS.textDim });
  // 數字過長時縮小字級，避免超出面板
  drawText(ctx, value, centerX, y + 17, { size: value.length > 10 ? 8 : 11 });
}
