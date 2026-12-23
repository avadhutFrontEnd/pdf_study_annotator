import type { PageViewport } from 'pdfjs-dist';

/** Size the page box so canvas + text layer share the same aspect ratio when scaled. */
export function applyStageViewport(stage: HTMLElement, viewport: PageViewport) {
  stage.style.width = `${viewport.width}px`;
  stage.style.aspectRatio = `${viewport.width} / ${viewport.height}`;
  stage.style.maxWidth = '100%';
  stage.style.height = 'auto';
  ensureScaleDefaults(stage);
}

export function ensureScaleDefaults(stage: HTMLElement) {
  if (!stage.style.getPropertyValue('--total-scale-factor')) {
    stage.style.setProperty('--scale-factor', '1');
    stage.style.setProperty('--total-scale-factor', '1');
  }
  stage.style.setProperty('--scale-round-x', '1px');
  stage.style.setProperty('--scale-round-y', '1px');
}

export function syncPageScale(stage: HTMLElement, viewport: PageViewport) {
  const displayedWidth = stage.getBoundingClientRect().width;
  const scaleFactor = viewport.width > 0 ? displayedWidth / viewport.width : 1;
  stage.style.setProperty('--scale-factor', String(scaleFactor));
  stage.style.setProperty('--total-scale-factor', String(scaleFactor));
  stage.style.setProperty('--scale-round-x', '1px');
  stage.style.setProperty('--scale-round-y', '1px');
}
