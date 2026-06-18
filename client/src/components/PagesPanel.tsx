import { XMarkIcon } from '@heroicons/react/20/solid';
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
      <aside className="flex w-44 shrink-0 flex-col border-r border-white/10 bg-gray-800/80">
        <div className="border-b border-white/10 px-3 py-2.5 text-sm font-medium text-white">
          Pages
        </div>
        <p className="p-3 text-xs text-gray-500">Open a PDF to see pages.</p>
      </aside>
    );
  }

  return (
    <aside className="flex w-44 shrink-0 flex-col border-r border-white/10 bg-gray-800/80">
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
        <span className="text-sm font-medium text-white">Pages</span>
        {onClose && (
          <button type="button" onClick={onClose} className="text-gray-500 hover:text-white">
            <XMarkIcon className="size-4" />
          </button>
        )}
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {Array.from({ length: pdfDoc.numPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageSelect(page)}
            className={classNames(
              'relative w-full overflow-hidden rounded-md bg-white text-left ring-2 transition',
              currentPage === page ? 'ring-indigo-400' : 'ring-transparent hover:ring-white/20',
            )}
          >
            <canvas
              ref={(el) => {
                canvasRefs.current[page] = el;
              }}
              className="block w-full"
            />
            <span
              className={classNames(
                'absolute top-1 left-1 rounded px-1.5 py-0.5 text-[10px] font-semibold',
                currentPage === page
                  ? 'bg-indigo-500 text-white'
                  : 'bg-gray-900/70 text-gray-300',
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
