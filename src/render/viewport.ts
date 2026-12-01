import { SCREEN } from '../core/config.ts';

/**
 * 依視窗與 devicePixelRatio 取最大整數倍放大並置中，剩餘空間留邊。
 * 每個畫格開始時呼叫，視窗或縮放比例一有變化就立即重算。
 */
export function fitCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): void {
  const dpr = window.devicePixelRatio || 1;
  const deviceWidth = Math.round(window.innerWidth * dpr);
  const deviceHeight = Math.round(window.innerHeight * dpr);
  const scale = Math.max(
    1,
    Math.floor(Math.min(deviceWidth / SCREEN.width, deviceHeight / SCREEN.height)),
  );
  const width = SCREEN.width * scale;
  const height = SCREEN.height * scale;

  // 只在尺寸改變時重設畫布
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  // 以整數裝置像素定位，避免半像素造成模糊
  const style = canvas.style;
  style.width = `${width / dpr}px`;
  style.height = `${height / dpr}px`;
  style.left = `${Math.floor((deviceWidth - width) / 2) / dpr}px`;
  style.top = `${Math.floor((deviceHeight - height) / 2) / dpr}px`;

  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = false;
}
