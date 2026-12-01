import { ELEMENTS, SCREEN, SPEEDS, SPEED_ORDER, TIMING, UI_COLORS } from '../core/config.ts';
import type { Game } from '../core/game.ts';
import {
  MENU_ROWS,
  MUSIC_OPTIONS,
  OVERLAY_OPTIONS,
  type App,
  type ClickAction,
  type OverlayStatus,
} from '../ui/app.ts';
import { drawCrystalBall } from './crystalBall.ts';
import type { Effects } from './effects.ts';
import {
  MAGE_AT,
  drawBackground,
  drawBoard,
  drawMage,
  drawNextPair,
  drawSprite,
} from './renderer.ts';
import { drawText, textWidth } from './text.ts';

const CENTER = SCREEN.width / 2;
const LEFT_PANEL = 52;
const RIGHT_PANEL = 268;

/** 選單各列的垂直中心 */
const MENU_Y = { level: 74, speed: 96, music: 118, start: 146 } as const;
const MENU_WIDTH = 116;
const OVERLAY_WIDTH = 100;
const overlayY = (index: number) => 158 + index * 22;
/** 一列中並排選項的水平中心 */
const choiceX = (label: string, index: number) =>
  CENTER - 6 + index * 21 + (index === 2 && label.length > 1 ? 5 : 0);
const SPEED_LABELS = SPEED_ORDER.map((speed) => SPEEDS[speed].label);
const levelText = (level: number) => `起始關卡  ◀ ${level} ▶`;

/** 滑鼠可點區域（邏輯座標） */
export type ClickTarget = {
  x: number;
  y: number;
  width: number;
  height: number;
  action: ClickAction;
};

/** 以 (centerX, centerY) 為中心、高度等於一列的可點區域 */
function target(centerX: number, centerY: number, width: number, action: ClickAction): ClickTarget {
  return { x: centerX - width / 2, y: centerY - 9, width, height: 19, action };
}

/** 目前畫面上可點的區域；重疊時排在前面的優先 */
export function clickTargets(app: Readonly<App>, effects: Effects): ClickTarget[] {
  const game = app.game;
  if (!game) {
    const text = levelText(app.startLevel);
    const half = textWidth(text) / 2;
    const arrow = textWidth('◀');
    const leftArrow = CENTER - half + textWidth('起始關卡  ') + arrow / 2;
    const rightArrow = CENTER + half - arrow / 2;
    return [
      target(leftArrow, MENU_Y.level, 16, { type: 'level', step: -1 }),
      target(rightArrow, MENU_Y.level, 16, { type: 'level', step: 1 }),
      ...SPEED_ORDER.map((speed, i) =>
        target(choiceX(SPEED_LABELS[i], i), MENU_Y.speed, textWidth(SPEED_LABELS[i]) + 8, {
          type: 'speed',
          speed,
        }),
      ),
      ...MUSIC_OPTIONS.map((label, i) =>
        target(choiceX(label, i), MENU_Y.music, textWidth(label) + 8, { type: 'music', music: i }),
      ),
      target(CENTER, MENU_Y.start, MENU_WIDTH, { type: 'start' }),
      ...MENU_ROWS.map((row, i) =>
        target(CENTER, MENU_Y[row], MENU_WIDTH, { type: 'row', row: i }),
      ),
    ];
  }
  if (!overlayVisible(game, effects)) return [];
  return [0, 1].map((choice) =>
    target(CENTER, overlayY(choice), OVERLAY_WIDTH, { type: 'overlay', choice }),
  );
}

/** 暫停立即顯示遮罩；結算畫面稍候才出現，讓最後的動畫看得清楚 */
function overlayVisible(game: Game, effects: Effects): boolean {
  if (game.status === 'playing') return false;
  return game.status === 'paused' || effects.sinceResult >= TIMING.resultInputDelay;
}

const OVERLAY_TITLES: Record<OverlayStatus, string> = {
  paused: '暫停',
  levelClear: '過關！',
  gameOver: '結界失守',
};

/** 依目前狀態繪製整個畫面；只讀取狀態，不做任何修改 */
export function drawApp(ctx: CanvasRenderingContext2D, app: Readonly<App>, effects: Effects): void {
  drawScreen(ctx, app, effects);
  if (app.muted) drawText(ctx, '靜音', SCREEN.width - 4, 232, { align: 'right' });
}

function drawScreen(ctx: CanvasRenderingContext2D, app: Readonly<App>, effects: Effects): void {
  const game = app.game;
  drawBackground(ctx, game ? 'game' : 'title', effects.time);
  if (!game) {
    drawMenu(ctx, app, effects);
    return;
  }
  drawHud(ctx, game);
  drawCrystalBall(ctx, game, effects.time);
  // 遊戲中左右翻轉，讓下一對元素珠顯示在左側
  drawMage(ctx, effects, game.status, MAGE_AT.x, MAGE_AT.y, 1, true);
  drawNextPair(ctx, game, effects);
  drawBoard(ctx, game, effects);
  effects.draw(ctx);
  effects.drawFlash(ctx);
  if (game.status !== 'playing' && overlayVisible(game, effects)) {
    drawOverlay(ctx, app, game, game.status);
  }
}

function drawMenu(ctx: CanvasRenderingContext2D, app: Readonly<App>, effects: Effects): void {
  drawText(ctx, '企鵝法師', CENTER, 22, { scale: 2, color: UI_COLORS.accent });
  drawText(ctx, 'PENGUIN MAGE', CENTER, 44);
  drawMage(ctx, effects, 'title', -2, 64, 2);
  // 三隻怪物輪流上下飄動
  ELEMENTS.forEach((element, i) => {
    const frame = Math.floor(effects.time / 0.45 + i * 0.5) % 2 === 0 ? 0 : 1;
    const bob = Math.round(Math.sin(effects.time * 2 + i * 2) * 3);
    drawSprite(ctx, { kind: 'monster', element, frame }, 250 + (i % 2) * 28, 66 + i * 36 + bob, 2);
  });

  const rows = {
    level: { y: MENU_Y.level, text: levelText(app.startLevel) },
    speed: { y: MENU_Y.speed, text: '速度' },
    music: { y: MENU_Y.music, text: '音樂' },
    start: { y: MENU_Y.start, text: '開始' },
  };
  /** 一列中的並排選項，選中的加底線 */
  const choices = (labels: readonly string[], chosen: number, y: number, color: string) => {
    labels.forEach((label, i) => {
      const x = choiceX(label, i);
      if (i === chosen) underline(ctx, x, y, textWidth(label), color);
      drawText(ctx, label, x, y, { color: i === chosen ? color : UI_COLORS.textDim });
    });
  };
  MENU_ROWS.forEach((row, i) => {
    const { y, text } = rows[row];
    const selected = app.menuRow === i;
    if (selected) highlight(ctx, y, MENU_WIDTH);
    const color = selected ? UI_COLORS.accent : UI_COLORS.text;
    if (row === 'level' || row === 'start') {
      drawText(ctx, text, CENTER, y, { color });
      return;
    }
    drawText(ctx, text, CENTER - 36, y, { color });
    if (row === 'music') choices(MUSIC_OPTIONS, app.music, y, color);
    else choices(SPEED_LABELS, SPEED_ORDER.indexOf(app.speed), y, color);
  });

  frameBox(ctx, CENTER - 104, 180, 208, 52);
  const hint = { color: UI_COLORS.textDim };
  drawText(ctx, '↑↓ 選擇  ←→ 調整  ENTER 開始', CENTER, 190, hint);
  drawText(ctx, '←→ 移動  ↓ 加速  ↑ 旋轉', CENTER, 206, hint);
  drawText(ctx, 'Z/X 旋轉  P/ESC 暫停  M 靜音', CENTER, 222, hint);
}

function drawHud(ctx: CanvasRenderingContext2D, game: Game): void {
  // 左上角留給企鵝法師
  stat(ctx, '分數', String(game.score), LEFT_PANEL, 78);
  stat(ctx, '關卡', String(game.level), LEFT_PANEL, 118);
  stat(ctx, '速度', SPEEDS[game.speed].label, RIGHT_PANEL, 14);
  stat(ctx, '怪物', String(game.monstersLeft), RIGHT_PANEL, 54);
}

function drawOverlay(
  ctx: CanvasRenderingContext2D,
  app: Readonly<App>,
  game: Game,
  status: OverlayStatus,
): void {
  // 暫停時整個遮住盤面；結算時只蓋中央，兩側仍看得到
  if (status === 'paused') {
    ctx.fillStyle = UI_COLORS.overlay;
    ctx.fillRect(0, 0, SCREEN.width, SCREEN.height);
  }
  frameBox(ctx, CENTER - 62, 40, 124, 168);
  drawText(ctx, OVERLAY_TITLES[status], CENTER, 62, {
    scale: 2,
    color: UI_COLORS.accent,
  });

  if (status !== 'paused') {
    const lines: [string, number][] = [
      ['分數', game.score],
      ['關卡', game.level],
    ];
    if (status === 'gameOver') lines.push(['最高分', app.bestScore]);
    lines.forEach(([label, value], i) => {
      drawText(ctx, `${label} ${value}`, CENTER, 92 + i * 18);
    });
  }

  OVERLAY_OPTIONS[status].forEach((label, i) => {
    const y = overlayY(i);
    const selected = app.overlayChoice === i;
    if (selected) highlight(ctx, y, OVERLAY_WIDTH);
    drawText(ctx, label, CENTER, y, { color: selected ? UI_COLORS.accent : UI_COLORS.text });
  });
}

function frameBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  ctx.fillStyle = UI_COLORS.shadow;
  ctx.fillRect(x - 1, y - 1, width + 2, height + 2);
  ctx.fillStyle = UI_COLORS.panelEdge;
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = UI_COLORS.background;
  ctx.fillRect(x + 2, y + 2, width - 4, height - 4);
}

function highlight(ctx: CanvasRenderingContext2D, centerY: number, width: number): void {
  frameBox(ctx, CENTER - width / 2, centerY - 9, width, 19);
}

function underline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x - width / 2), y + 7, width, 1);
}

function stat(
  ctx: CanvasRenderingContext2D,
  label: string,
  value: string,
  centerX: number,
  y: number,
): void {
  frameBox(ctx, centerX - 38, y - 6, 76, 34);
  drawText(ctx, label, centerX, y + 3, { color: UI_COLORS.textDim });
  drawText(ctx, value, centerX, y + 19);
}
