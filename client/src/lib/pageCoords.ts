import type { HighlightBox } from '../types';

export type CanvasMetrics = {
  rect: DOMRect;
  scaleX: number;
  scaleY: number;
};

/** Map between canvas pixel space and the canvas element as shown on screen. */
export function getCanvasMetrics(canvas: HTMLCanvasElement): CanvasMetrics {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return { rect, scaleX, scaleY };
}

export function clientToCanvas(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number,
): { x: number; y: number; px: number; py: number } {
  const { rect, scaleX, scaleY } = getCanvasMetrics(canvas);
  const x = (clientX - rect.left) * scaleX;
  const y = (clientY - rect.top) * scaleY;
  return {
    x,
    y,
    px: (x / canvas.width) * 100,
    py: (y / canvas.height) * 100,
  };
}

export function clientRectsToCanvasBoxes(
  canvas: HTMLCanvasElement,
  rects: DOMRectList | DOMRect[],
): HighlightBox[] {
  const { rect, scaleX, scaleY } = getCanvasMetrics(canvas);
  return Array.from(rects).map((r) => ({
    x: (r.left - rect.left) * scaleX,
    y: (r.top - rect.top) * scaleY,
    w: r.width * scaleX,
    h: r.height * scaleY,
  }));
}
