import type { PageAnnotations } from '../types';
import { boxToPercentStyle } from '../lib/highlightBoxes';

type HighlightLayerProps = {
  highlights: PageAnnotations['highlights'];
  /** Used only to migrate highlights saved in old canvas-pixel format. */
  legacyCanvasWidth?: number;
  legacyCanvasHeight?: number;
};

/** Chrome-style semi-transparent highlight rects aligned to the page overlay. */
export default function HighlightLayer({
  highlights,
  legacyCanvasWidth = 1,
  legacyCanvasHeight = 1,
}: HighlightLayerProps) {
  if (!highlights?.length) return null;

  return (
    <div className="highlight-layer" aria-hidden>
      {highlights.map((h, hi) =>
        h.boxes.map((b, bi) => (
          <div
            key={`${hi}-${bi}`}
            className="highlight-rect"
            style={{
              ...boxToPercentStyle(b, legacyCanvasWidth, legacyCanvasHeight),
              backgroundColor: h.color || '#fde68a',
            }}
          />
        )),
      )}
    </div>
  );
}
