import { UI_COLORS } from '../core/config.ts';

const FONT = '"Cascadia Mono", Consolas, "Microsoft JhengHei", "PingFang TC", monospace';

export type TextStyle = { size?: number; color?: string; align?: CanvasTextAlign };

/** 在邏輯座標上繪製文字，y 為文字垂直中心 */
export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  { size = 9, color = UI_COLORS.text, align = 'center' }: TextStyle = {},
): void {
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}
