import { DrawLayer } from 'pdfjs-dist';
import type { PDFPageProxy, PageViewport } from 'pdfjs-dist';
import { TextLayerBuilder } from 'pdfjs-dist/web/pdf_viewer.mjs';
import type { Tool } from '../types';

export type PageLayersHandle = {
  textLayerDiv: HTMLDivElement;
  destroy: () => void;
};

export function textLayerMode(tool: Tool): { interactive: boolean; highlighting: boolean } {
  switch (tool) {
    case 'highlight':
      return { interactive: true, highlighting: true };
    case 'select':
      return { interactive: true, highlighting: false };
    default:
      return { interactive: false, highlighting: false };
  }
}

/** Mount Mozilla PDF.js text + selection layers (same as the official viewer). */
export async function mountPdfPageLayers(
  page: PDFPageProxy,
  pageIndex: number,
  viewport: PageViewport,
  stage: HTMLElement,
  canvasWrapper: HTMLElement,
  signal: AbortSignal,
): Promise<PageLayersHandle> {
  const textLayerBuilder = new TextLayerBuilder({
    pdfPage: page,
    abortSignal: signal,
    onAppend: (div: HTMLDivElement) => {
      stage.appendChild(div);
    },
  });

  await textLayerBuilder.render({
    viewport,
    images: null as unknown as import('pdfjs-dist').TextLayerImages,
  });

  const drawLayer = new DrawLayer({
    pageIndex,
    textLayer: textLayerBuilder.div,
  });
  drawLayer.setParent(canvasWrapper);

  return {
    textLayerDiv: textLayerBuilder.div,
    destroy: () => {
      textLayerBuilder.cancel();
      textLayerBuilder.div.remove();
      drawLayer.destroy();
    },
  };
}
