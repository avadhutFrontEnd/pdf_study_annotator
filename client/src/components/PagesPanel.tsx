import { MapPinIcon, XMarkIcon } from '@heroicons/react/20/solid';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { useEffect, useRef } from 'react';
import { classNames } from '../utils/classNames';

type PagesPanelProps = {
  pdfDoc: PDFDocumentProxy | null;
  currentPage: number;
  zoom: number;
  onPageSelect: (page: number) => void;
  onClose?: () => void;
};

export default function PagesPanel({
  pdfDoc,
  currentPage,
  zoom,
  onPageSelect,
  onClose,
}: PagesPanelProps) {
  const canvasRefs = useRef<Record<number, HTMLCanvasElement | null>>({});

  useEffect(() => {
    if (!pdfDoc) return;
    let cancelled = false;

    async function renderThumbs() {
      for (let i = 1; i <= pdfDoc!.numPages; i++) {
        if (cancelled) return;
        const canvas = canvasRefs.current[i];
        if (!canvas) continue;
        const page = await pdfDoc!.getPage(i);
        const viewport = page.getViewport({ scale: 0.2 * zoom });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      }
    }

    renderThumbs();
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, zoom]);

  if (!pdfDoc) {
    return (
      <aside className="flex w-48 shrink-0 flex-col border-r border-white/10 bg-gray-900/60">
        <div className="border-b border-white/10 px-3 py-2.5 text-sm font-medium text-white">
          Pages
        </div>
        <p className="p-3 text-xs text-gray-500">Open a PDF to see pages.</p>
      </aside>
    );
  }

  return (
    <aside className="flex w-48 shrink-0 flex-col border-r border-white/10 bg-gray-900/60">
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
        <span className="text-sm font-medium text-white">Pages</span>
        <div className="flex items-center gap-1 text-gray-500">
          <button type="button" title="Pin panel" className="rounded p-1 hover:bg-white/10 hover:text-white">
            <MapPinIcon className="size-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Hide panel"
            className="rounded p-1 hover:bg-white/10 hover:text-white"
          >
            <XMarkIcon className="size-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {Array.from({ length: pdfDoc.numPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageSelect(page)}
            className="group relative block w-full text-left"
          >
            <span
              className={classNames(
                'block overflow-hidden rounded-md bg-white ring-2 transition',
                currentPage === page
                  ? 'ring-violet-500'
                  : 'ring-transparent group-hover:ring-white/20',
              )}
            >
              <canvas
                ref={(el) => {
                  canvasRefs.current[page] = el;
                }}
                className="block w-full"
              />
            </span>
            <span
              className={classNames(
                'absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-md px-2 py-0.5 text-[11px] font-semibold shadow',
                currentPage === page ? 'bg-violet-600 text-white' : 'bg-gray-800 text-gray-300',
              )}
            >
              {page}
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
}
