import { UI_COLORS } from '../core/config.ts';
import { CJK } from './art/cjkFont.ts';
import { LATIN } from './art/latinFont.ts';
import { paint } from './pixel.ts';

/** 全形標點改用半形字形 */
const ALIASES: Readonly<Record<string, string>> = { '！': '!', '：': ':' };

export type TextStyle = {
  color?: string;
  /** 整數放大倍率 */
  scale?: number;
  align?: 'left' | 'center' | 'right';
  /** 陰影顏色；null 表示不畫 */
  shadow?: string | null;
};

const glyphs = new Map<string, string[]>();

function glyph(char: string): string[] {
  let rows = glyphs.get(char);
  if (!rows) {
    const key = ALIASES[char] ?? char.toUpperCase();
    rows = (LATIN[key] ?? CJK[key] ?? LATIN['-']).split('/');
    glyphs.set(char, rows);
  }
  return rows;
}

export function textWidth(text: string, scale = 1): number {
  let width = 0;
  for (const char of text) width += glyph(char)[0].trimEnd().length + 1;
  return Math.max(0, width - 1) * scale;
}

/** 以點陣字型繪製文字，y 為文字垂直中心 */
export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  {
    color = UI_COLORS.text,
    scale = 1,
    align = 'center',
    shadow = UI_COLORS.shadow,
  }: TextStyle = {},
): void {
  const width = textWidth(text, scale);
  const left = Math.round(align === 'left' ? x : align === 'right' ? x - width : x - width / 2);
  ctx.save();
  ctx.translate(left, Math.round(y));
  ctx.scale(scale, scale);
  let cursor = 0;
  for (const char of text) {
    const rows = glyph(char);
    const top = -Math.floor(rows.length / 2);
    if (shadow) paint(ctx, rows, { '#': shadow }, cursor + 1, top + 1);
    paint(ctx, rows, { '#': color }, cursor, top);
    cursor += rows[0].trimEnd().length + 1;
  }
  ctx.restore();
}
