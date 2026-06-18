import type { PDFDocumentProxy } from 'pdfjs-dist';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnnotationsMap, LineStyle, PageAnnotations, Tool } from '../types';
import FloatingPageNav from './FloatingPageNav';
import PdfDropzone from './PdfDropzone';

type PdfWorkspaceProps = {
  pdfDoc: PDFDocumentProxy | null;
  fileName: string | null;
  currentPage: number;
  totalPages: number;
  zoom: number;
  activeTool: Tool;
  activeColor: string;
  lineWeight: number;
  lineStyle: LineStyle;
  annotations: AnnotationsMap;
  emptyPage: () => PageAnnotations;
  onAnnotationsChange: (updater: (prev: AnnotationsMap) => AnnotationsMap) => void;
  onPageChange: (page: number) => void;
  onFileSelect: (file: File) => void;
  onHint: (msg: string) => void;
};

type DrawPaths = Record<number, { _current?: { color: string; points: { x: number; y: number }[] } }>;

function getRelPos(e: React.MouseEvent, wrapper: HTMLElement) {
  const rect = wrapper.getBoundingClientRect();
  const canvas = wrapper.querySelector('canvas.page-canvas') as HTMLCanvasElement | null;
  const scaleX = (canvas?.width ?? rect.width) / rect.width;
  const scaleY = (canvas?.height ?? rect.height) / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
    px: ((e.clientX - rect.left) / rect.width) * 100,
    py: ((e.clientY - rect.top) / rect.height) * 100,
  };
}

export default function PdfWorkspace({
  pdfDoc,
  fileName,
  currentPage,
  totalPages,
  zoom,
  activeTool,
  activeColor,
  lineWeight,
  annotations,
  emptyPage,
  onAnnotationsChange,
  onPageChange,
  onFileSelect,
  onHint,
}: PdfWorkspaceProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const annotRef = useRef<HTMLCanvasElement>(null);
  const noteLayerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const drawPaths = useRef<DrawPaths>({});

  const pageKey = String(currentPage);
  const pageAnn = annotations[pageKey] ?? emptyPage();

  const redraw = useCallback(() => {
    const layer = annotRef.current;
    if (!layer) return;
    const ctx = layer.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, layer.width, layer.height);
    const ann = annotations[pageKey];
    if (!ann) return;
    ann.highlights?.forEach((h) => {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = h.color || '#fde68a';
      h.boxes.forEach((b) => ctx.fillRect(b.x, b.y, b.w, b.h));
    });
    ctx.globalAlpha = 0.85;
    ann.draws?.forEach((d) => {
      if (!d.points || d.points.length < 2) return;
      ctx.beginPath();
      ctx.strokeStyle = d.color || '#fde68a';
      ctx.lineWidth = lineWeight;
      ctx.lineCap = 'round';
      ctx.moveTo(d.points[0].x, d.points[0].y);
      for (let i = 1; i < d.points.length; i++) ctx.lineTo(d.points[i].x, d.points[i].y);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }, [annotations, lineWeight, pageKey]);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;

    (async () => {
      const page = await pdfDoc.getPage(currentPage);
      if (cancelled) return;
      const viewport = page.getViewport({ scale: zoom * 1.4 });
      const canvas = canvasRef.current!;
      const annot = annotRef.current!;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      annot.width = viewport.width;
      annot.height = viewport.height;
      const ctx = canvas.getContext('2d')!;
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      redraw();
    })();

    return () => {
      cancelled = true;
    };
  }, [pdfDoc, currentPage, zoom, redraw]);

  useEffect(() => {
    redraw();
  }, [redraw, annotations]);

  const renderStickyNotes = useCallback(() => {
    const layer = noteLayerRef.current;
    if (!layer) return;
    layer.innerHTML = '';
    pageAnn.notes?.forEach((n) => {
      const note = document.createElement('div');
      note.className = 'sticky-note';
      note.style.left = `${n.px}%`;
      note.style.top = `${n.py}%`;
      note.dataset.id = n.id;

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'note-delete';
      del.textContent = '✕';
      del.onclick = () => {
        onAnnotationsChange((prev) => {
          const copy = { ...prev };
          const p = { ...(copy[pageKey] ?? emptyPage()) };
          p.notes = p.notes.filter((x) => x.id !== n.id);
          copy[pageKey] = p;
          return copy;
        });
      };

      const ta = document.createElement('textarea');
      ta.className = 'note-text';
      ta.placeholder = 'Type your note…';
      ta.value = n.text;
      ta.rows = 3;
      ta.oninput = () => {
        onAnnotationsChange((prev) => {
          const copy = { ...prev };
          const p = { ...(copy[pageKey] ?? emptyPage()) };
          p.notes = p.notes.map((x) => (x.id === n.id ? { ...x, text: ta.value } : x));
          copy[pageKey] = p;
          return copy;
        });
      };

      note.appendChild(del);
      note.appendChild(ta);
      layer.appendChild(note);
    });
  }, [emptyPage, onAnnotationsChange, pageAnn.notes, pageKey]);

  useEffect(() => {
    renderStickyNotes();
  }, [renderStickyNotes, currentPage]);

  function onMouseDown(e: React.MouseEvent) {
    if (activeTool !== 'draw' || !wrapperRef.current) return;
    setIsDrawing(true);
    const pos = getRelPos(e, wrapperRef.current);
    if (!drawPaths.current[currentPage]) drawPaths.current[currentPage] = {};
    drawPaths.current[currentPage]._current = { color: activeColor, points: [pos] };
  }

  function onMouseMove(e: React.MouseEvent) {
    if (!isDrawing || activeTool !== 'draw' || !wrapperRef.current || !annotRef.current) return;
    const pos = getRelPos(e, wrapperRef.current);
    const path = drawPaths.current[currentPage]?._current;
    if (!path) return;
    path.points.push(pos);
    redraw();
    const ctx = annotRef.current.getContext('2d')!;
    ctx.beginPath();
    ctx.strokeStyle = activeColor;
    ctx.lineWidth = lineWeight;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.85;
    const pts = path.points;
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function onMouseUp() {
    if (!isDrawing || activeTool !== 'draw') return;
    setIsDrawing(false);
    const path = drawPaths.current[currentPage]?._current;
    if (path && path.points.length > 1) {
      onAnnotationsChange((prev) => {
        const copy = { ...prev };
        const p = { ...(copy[pageKey] ?? emptyPage()) };
        p.draws = [...p.draws, path];
        copy[pageKey] = p;
        return copy;
      });
    }
    delete drawPaths.current[currentPage]?._current;
    redraw();
  }

  function onHighlightMouseUp() {
    if (activeTool !== 'highlight' || !wrapperRef.current) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;
    const text = sel.toString().trim();
    if (!text) return;
    const rects = sel.getRangeAt(0).getClientRects();
    if (!rects.length) return;
    const wRect = wrapperRef.current.getBoundingClientRect();
    const canvas = canvasRef.current!;
    const scaleX = canvas.width / wRect.width;
    const scaleY = canvas.height / wRect.height;
    const boxes = Array.from(rects).map((r) => ({
      x: (r.left - wRect.left) * scaleX,
      y: (r.top - wRect.top) * scaleY,
      w: r.width * scaleX,
      h: r.height * scaleY,
    }));
    sel.removeAllRanges();
    onAnnotationsChange((prev) => {
      const copy = { ...prev };
      const p = { ...(copy[pageKey] ?? emptyPage()) };
      p.highlights = [...p.highlights, { text, color: activeColor, boxes }];
      copy[pageKey] = p;
      return copy;
    });
    onHint(`Highlighted: "${text.slice(0, 48)}${text.length > 48 ? '…' : ''}"`);
  }

  function onNoteClick(e: React.MouseEvent) {
    if (activeTool !== 'note' || !wrapperRef.current) return;
    if ((e.target as HTMLElement).closest('.sticky-note')) return;
    const pos = getRelPos(e, wrapperRef.current);
    const id = `note_${Date.now()}`;
    onAnnotationsChange((prev) => {
      const copy = { ...prev };
      const p = { ...(copy[pageKey] ?? emptyPage()) };
      p.notes = [...p.notes, { id, px: pos.px, py: pos.py, text: '', page: currentPage }];
      copy[pageKey] = p;
      return copy;
    });
  }

  if (!pdfDoc || !fileName) {
    return (
      <main className="relative flex flex-1 items-center justify-center overflow-auto bg-gray-950 p-8">
        <PdfDropzone onFileSelect={onFileSelect} />
      </main>
    );
  }

  return (
    <main className="relative flex flex-1 flex-col overflow-auto bg-gray-950">
      <div className="flex flex-1 items-start justify-center p-8">
        <div
          ref={wrapperRef}
          className="page-wrapper relative max-w-4xl rounded-lg bg-white shadow-2xl ring-1 ring-white/10"
          style={{ cursor: activeTool === 'note' || activeTool === 'draw' ? 'crosshair' : 'default' }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={() => {
            onMouseUp();
            if (activeTool === 'highlight') onHighlightMouseUp();
          }}
          onClick={onNoteClick}
        >
          <canvas ref={canvasRef} className="page-canvas block w-full" />
          <canvas
            ref={annotRef}
            className="annotation-layer pointer-events-none absolute inset-0 h-full w-full"
          />
          <div ref={noteLayerRef} className="note-layer pointer-events-none absolute inset-0" />
          <div className="absolute right-3 bottom-2 rounded bg-white/90 px-2 py-0.5 text-[11px] text-gray-500">
            Page {currentPage}
          </div>
        </div>
      </div>

      <FloatingPageNav
        currentPage={currentPage}
        totalPages={totalPages}
        onPrev={() => onPageChange(currentPage - 1)}
        onNext={() => onPageChange(currentPage + 1)}
      />
    </main>
  );
}
