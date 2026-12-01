/** 像素圖工具：字串陣列 + 調色盤 → 畫布 */

/** 字元對應顏色；沒有列在調色盤的字元（慣用 '.'）一律透明 */
export type Palette = Readonly<Record<string, string>>;

export function createCanvas(
  width: number,
  height: number,
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

/** 逐像素畫出字串陣列，保持銳利邊緣。mirror 為 true 時左右翻轉 */
export function paint(
  ctx: CanvasRenderingContext2D,
  rows: readonly string[],
  palette: Palette,
  x = 0,
  y = 0,
  mirror = false,
): void {
  const width = Math.max(...rows.map((row) => row.length));
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const color = palette[row[i]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + (mirror ? width - 1 - i : i), y + j, 1, 1);
    }
  });
}

/** 把只畫左半邊的圖鏡射成完整左右對稱的圖 */
export function symmetric(half: readonly string[]): string[] {
  return half.map((row) => row + [...row].reverse().join(''));
}

export function fromRows(rows: readonly string[], palette: Palette): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(Math.max(...rows.map((row) => row.length)), rows.length);
  paint(ctx, rows, palette);
  return canvas;
}
