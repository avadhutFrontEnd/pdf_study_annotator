import type { HighlightBox } from '../types';

/** True when boxes were saved in old canvas-pixel coordinates. */
export function isLegacyCanvasBox(box: HighlightBox): boolean {
  return box.x > 100 || box.y > 100 || box.w > 100 || box.h > 100;
}

/** Map browser selection rects to 0–100% positions on the page overlay. */
export function clientRectsToOverlayPercent(
  overlay: HTMLElement,
  rects: DOMRectList | DOMRect[],
): HighlightBox[] {
  const bounds = overlay.getBoundingClientRect();
  if (bounds.width <= 0 || bounds.height <= 0) return [];

  return Array.from(rects).map((r) => ({
    x: ((r.left - bounds.left) / bounds.width) * 100,
    y: ((r.top - bounds.top) / bounds.height) * 100,
    w: (r.width / bounds.width) * 100,
    h: (r.height / bounds.height) * 100,
  }));
}

export function legacyBoxToPercent(
  box: HighlightBox,
  canvasWidth: number,
  canvasHeight: number,
): HighlightBox {
  return {
    x: (box.x / canvasWidth) * 100,
    y: (box.y / canvasHeight) * 100,
    w: (box.w / canvasWidth) * 100,
    h: (box.h / canvasHeight) * 100,
  };
}

/** Drop zero-size rects from browser selection quirks. */
export function normalizeHighlightBoxes(rects: HighlightBox[]): HighlightBox[] {
  return rects.filter((b) => b.w > 0.1 && b.h > 0.1);
}

export function boxToPercentStyle(box: HighlightBox, canvasWidth: number, canvasHeight: number) {
  const pct = isLegacyCanvasBox(box)
    ? legacyBoxToPercent(box, canvasWidth, canvasHeight)
    : box;
  return {
    left: `${pct.x}%`,
    top: `${pct.y}%`,
    width: `${pct.w}%`,
    height: `${pct.h}%`,
  };
}
