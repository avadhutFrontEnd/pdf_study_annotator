import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { PageViewport } from 'pdfjs-dist';
import { useCallback, useEffect, useRef, useState } from 'react';
import { clientRectsToOverlayPercent, normalizeHighlightBoxes } from '../lib/highlightBoxes';
import { clientToCanvas } from '../lib/pageCoords';
import { mountPdfPageLayers, textLayerMode, type PageLayersHandle } from '../lib/pdfPageLayers';
import { applyStageViewport, ensureScaleDefaults, syncPageScale } from '../lib/pageScale';
import type { AnnotationsMap, LineStyle, PageAnnotations, Tool } from '../types';
import FloatingPageNav from './FloatingPageNav';
import HighlightLayer from './HighlightLayer';
import PdfDropzone from './PdfDropzone';
import StickyNote from './StickyNote';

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
  focusNoteId: string | null;
  onFocusNoteIdChange: (id: string | null) => void;
};

type DrawPaths = Record<number, { _current?: { color: string; points: { x: number; y: number }[] } }>;

function selectionInside(container: HTMLElement | null): boolean {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || !sel.rangeCount || !container) return false;
  const range = sel.getRangeAt(0);
  const nodes = [range.startContainer, range.endContainer, sel.anchorNode, sel.focusNode];
  return nodes.some((node) => node && container.contains(node));
}

function collectSelectionRects(range: Range): DOMRect[] {
  const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
  if (rects.length) return rects;
  const fallback = range.getBoundingClientRect();
  if (fallback.width > 0 && fallback.height > 0) return [fallback];
  return [];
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
  focusNoteId,
  onFocusNoteIdChange,
}: PdfWorkspaceProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasWrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const annotRef = useRef<HTMLCanvasElement>(null);
  const pageLayersRef = useRef<PageLayersHandle | null>(null);
  const pageLayersAbort = useRef<AbortController | null>(null);
  const viewportRef = useRef<PageViewport | null>(null);
  const [layersReady, setLayersReady] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [pagePixelSize, setPagePixelSize] = useState({ w: 1, h: 1 });
  const clearFocusNoteId = useCallback(() => onFocusNoteIdChange(null), [onFocusNoteIdChange]);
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
    if (!pdfDoc || !canvasRef.current || !canvasWrapperRef.current || !stageRef.current) return;
    let cancelled = false;

    (async () => {
      pageLayersRef.current?.destroy();
      pageLayersRef.current = null;
      pageLayersAbort.current?.abort();
      pageLayersAbort.current = new AbortController();
      const signal = pageLayersAbort.current.signal;

      stageRef.current!.querySelectorAll('.textLayer').forEach((el) => el.remove());

      const page = await pdfDoc.getPage(currentPage);
      if (cancelled) return;

      const viewport = page.getViewport({ scale: zoom * 1.4 });
      const canvas = canvasRef.current!;
      const annot = annotRef.current!;
      const stage = stageRef.current!;
      const canvasWrapper = canvasWrapperRef.current!;

      applyStageViewport(stage, viewport);
      ensureScaleDefaults(stage);

      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      annot.width = canvas.width;
      annot.height = canvas.height;

      const ctx = canvas.getContext('2d')!;
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      if (cancelled) return;

      syncPageScale(stage, viewport);
      pageLayersRef.current = await mountPdfPageLayers(
        page,
        currentPage - 1,
        viewport,
        stage,
        canvasWrapper,
        signal,
      );

      viewportRef.current = viewport;
      setPagePixelSize({ w: canvas.width, h: canvas.height });
      setLayersReady((n) => n + 1);

      requestAnimationFrame(() => {
        if (!cancelled && stageRef.current && viewportRef.current) {
          syncPageScale(stageRef.current, viewportRef.current);
        }
      });
      redraw();
    })();

    return () => {
      cancelled = true;
      pageLayersRef.current?.destroy();
      pageLayersRef.current = null;
      pageLayersAbort.current?.abort();
    };
  }, [pdfDoc, currentPage, zoom, redraw]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new ResizeObserver(() => {
      const viewport = viewportRef.current;
      if (viewport) syncPageScale(stage, viewport);
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [pdfDoc, currentPage, zoom]);

  useEffect(() => {
    redraw();
  }, [redraw, annotations]);

  useEffect(() => {
    const tl = pageLayersRef.current?.textLayerDiv;
    if (!tl) return;
    const mode = textLayerMode(activeTool);
    tl.classList.toggle('blocked', !mode.interactive);
    tl.classList.toggle('highlighting', mode.highlighting);
  }, [activeTool, layersReady]);

  const applyHighlightFromSelection = useCallback(() => {
    if (activeTool !== 'highlight' || !stageRef.current) return;
    const textLayer = pageLayersRef.current?.textLayerDiv;
    if (!textLayer || !selectionInside(textLayer)) return;

    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return;

    const text = sel.toString().trim();
    if (!text) return;

    const rects = collectSelectionRects(sel.getRangeAt(0));
    if (!rects.length) return;

    const boxes = normalizeHighlightBoxes(clientRectsToOverlayPercent(stageRef.current, rects));
    if (!boxes.length) return;

    sel.removeAllRanges();

    onAnnotationsChange((prev) => {
      const copy = { ...prev };
      const p = { ...(copy[pageKey] ?? emptyPage()) };
      p.highlights = [...p.highlights, { text, color: activeColor, boxes }];
      copy[pageKey] = p;
      return copy;
    });
    onHint(`Highlighted: "${text.slice(0, 48)}${text.length > 48 ? '…' : ''}"`);
  }, [activeColor, activeTool, emptyPage, onAnnotationsChange, onHint, pageKey]);

  useEffect(() => {
    if (activeTool !== 'highlight') return;
    const onUp = () => requestAnimationFrame(applyHighlightFromSelection);
    document.addEventListener('mouseup', onUp);
    return () => document.removeEventListener('mouseup', onUp);
  }, [activeTool, applyHighlightFromSelection]);

  const updateNote = useCallback(
    (noteId: string, patch: Partial<{ text: string; px: number; py: number }>) => {
      onAnnotationsChange((prev) => {
        const copy = { ...prev };
        const p = { ...(copy[pageKey] ?? emptyPage()) };
        p.notes = p.notes.map((n) => (n.id === noteId ? { ...n, ...patch } : n));
        copy[pageKey] = p;
        return copy;
      });
    },
    [emptyPage, onAnnotationsChange, pageKey],
  );

  const deleteNote = useCallback(
    (noteId: string) => {
      onAnnotationsChange((prev) => {
        const copy = { ...prev };
        const p = { ...(copy[pageKey] ?? emptyPage()) };
        p.notes = p.notes.filter((n) => n.id !== noteId);
        copy[pageKey] = p;
        return copy;
      });
    },
    [emptyPage, onAnnotationsChange, pageKey],
  );

  function onMouseDown(e: React.MouseEvent) {
    if (activeTool !== 'draw' || !canvasRef.current) return;
    e.preventDefault();
    setIsDrawing(true);
    const pos = clientToCanvas(canvasRef.current, e.clientX, e.clientY);
    if (!drawPaths.current[currentPage]) drawPaths.current[currentPage] = {};
    drawPaths.current[currentPage]._current = {
      color: activeColor,
      points: [{ x: pos.x, y: pos.y }],
    };
  }

  function onMouseMove(e: React.MouseEvent) {
    if (!isDrawing || activeTool !== 'draw' || !canvasRef.current || !annotRef.current) return;
    const pos = clientToCanvas(canvasRef.current, e.clientX, e.clientY);
    const path = drawPaths.current[currentPage]?._current;
    if (!path) return;
    path.points.push({ x: pos.x, y: pos.y });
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
    if (isDrawing && activeTool === 'draw') {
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
  }

  function onNoteClick(e: React.MouseEvent) {
    if (activeTool !== 'note' || !canvasRef.current) return;
    if ((e.target as HTMLElement).closest('.sticky-note')) return;

    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) return;

    const pos = clientToCanvas(canvasRef.current, e.clientX, e.clientY);
    const id = `note_${Date.now()}`;
    onAnnotationsChange((prev) => {
      const copy = { ...prev };
      const p = { ...(copy[pageKey] ?? emptyPage()) };
      p.notes = [...p.notes, { id, px: pos.px, py: pos.py, text: '', page: currentPage }];
      copy[pageKey] = p;
      return copy;
    });
    onFocusNoteIdChange(id);
  }

  const cursor =
    activeTool === 'note' || activeTool === 'draw'
      ? 'crosshair'
      : activeTool === 'highlight' || activeTool === 'select'
        ? 'text'
        : 'default';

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
          style={{ cursor }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onClick={onNoteClick}
        >
          <div ref={stageRef} className="page-stage">
            <div ref={canvasWrapperRef} className="canvasWrapper">
              <canvas ref={canvasRef} className="page-canvas" />
            </div>
            <div className="page-overlays">
              <HighlightLayer
                highlights={pageAnn.highlights}
                legacyCanvasWidth={pagePixelSize.w}
                legacyCanvasHeight={pagePixelSize.h}
              />
              <canvas ref={annotRef} className="annotation-layer" />
              <div className="note-layer">
                {pageAnn.notes.map((n) => (
                  <StickyNote
                    key={n.id}
                    note={n}
                    activeTool={activeTool}
                    autoFocus={n.id === focusNoteId}
                    onTextChange={(noteId, text) => updateNote(noteId, { text })}
                    onPositionChange={(noteId, px, py) => updateNote(noteId, { px, py })}
                    onDelete={deleteNote}
                    onAutoFocusDone={clearFocusNoteId}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="pointer-events-none absolute right-3 bottom-2 z-10 rounded bg-white/90 px-2 py-0.5 text-[11px] text-gray-500">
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
