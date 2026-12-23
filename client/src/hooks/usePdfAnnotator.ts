import '../lib/pdfSetup';
import { getDocument, type PDFDocumentProxy } from 'pdfjs-dist';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  deleteAnnotationItem,
  emptyPageAnnotations,
  flattenAnnotations,
  hashPdfFile,
} from '../lib/annotationHelpers';
import type {
  AnnotationsMap,
  AnnotationListItem,
  LineStyle,
  SaveStatus,
  Tool,
} from '../types';
import { HIGHLIGHT_COLORS } from '../types';

const toolHints: Record<Tool, string> = {
  select: 'Drag to select text, or double-click a single word. Ctrl+C to copy.',
  highlight: 'Drag carefully across text to highlight. Click and drag in short strokes for best results.',
  note: 'Click the page to add a note. Drag the note header to reposition.',
  draw: 'Click and drag to draw on the page.',
};

const MAX_HISTORY = 50;

function cloneAnnotations(data: AnnotationsMap): AnnotationsMap {
  return structuredClone(data);
}

export function usePdfAnnotator() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileHash, setFileHash] = useState<string | null>(null);
  const [annotations, setAnnotations] = useState<AnnotationsMap>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [activeTool, setActiveTool] = useState<Tool>('select');
  const [activeColor, setActiveColor] = useState<string>(HIGHLIGHT_COLORS[0].value);
  const [lineStyle, setLineStyle] = useState<LineStyle>('solid');
  const [lineWeight, setLineWeight] = useState(2);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [hint, setHint] = useState('Open a PDF to start studying.');
  const [saveMessage, setSaveMessage] = useState('Waiting for document');
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [focusNoteId, setFocusNoteId] = useState<string | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const historyPast = useRef<AnnotationsMap[]>([]);
  const historyFuture = useRef<AnnotationsMap[]>([]);
  const skipHistory = useRef(false);

  const syncHistoryFlags = useCallback(() => {
    setCanUndo(historyPast.current.length > 0);
    setCanRedo(historyFuture.current.length > 0);
  }, []);

  const listItems = useMemo(() => flattenAnnotations(annotations), [annotations]);
  const totalPages = pdfDoc?.numPages ?? 0;

  const resetHistory = useCallback(() => {
    historyPast.current = [];
    historyFuture.current = [];
    syncHistoryFlags();
  }, [syncHistoryFlags]);

  const persist = useCallback(
    async (data: AnnotationsMap, name: string, hash: string) => {
      setSaveStatus('saving');
      try {
        const res = await fetch(`/api/annotations/${hash}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileName: name, data }),
        });
        if (!res.ok) throw new Error('save failed');
        setSaveStatus('saved');
        setSaveMessage('Auto-saved just now');
      } catch {
        setSaveStatus('unsaved');
        setSaveMessage('Could not reach server — start API with npm run dev:server');
      }
    },
    [],
  );

  const scheduleSave = useCallback(
    (data: AnnotationsMap, name: string, hash: string) => {
      setSaveStatus('unsaved');
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => persist(data, name, hash), 600);
    },
    [persist],
  );

  const updateAnnotations = useCallback(
    (updater: (prev: AnnotationsMap) => AnnotationsMap, options?: { skipHistory?: boolean }) => {
      setAnnotations((prev) => {
        const next = updater(prev);
        if (!options?.skipHistory && !skipHistory.current) {
          historyPast.current.push(cloneAnnotations(prev));
          if (historyPast.current.length > MAX_HISTORY) historyPast.current.shift();
          historyFuture.current = [];
          syncHistoryFlags();
        }
        if (fileName && fileHash) scheduleSave(next, fileName, fileHash);
        return next;
      });
    },
    [fileHash, fileName, scheduleSave, syncHistoryFlags],
  );

  const undo = useCallback(() => {
    if (!historyPast.current.length) return;
    setAnnotations((current) => {
      historyFuture.current.push(cloneAnnotations(current));
      const previous = historyPast.current.pop()!;
      syncHistoryFlags();
      if (fileName && fileHash) scheduleSave(previous, fileName, fileHash);
      setHint('Undid last change.');
      return previous;
    });
  }, [fileHash, fileName, scheduleSave, syncHistoryFlags]);

  const redo = useCallback(() => {
    if (!historyFuture.current.length) return;
    setAnnotations((current) => {
      historyPast.current.push(cloneAnnotations(current));
      const next = historyFuture.current.pop()!;
      syncHistoryFlags();
      if (fileName && fileHash) scheduleSave(next, fileName, fileHash);
      setHint('Redid last change.');
      return next;
    });
  }, [fileHash, fileName, scheduleSave, syncHistoryFlags]);

  const deleteListItem = useCallback(
    (item: AnnotationListItem) => {
      updateAnnotations((prev) => deleteAnnotationItem(prev, item));
      setHint(`Deleted ${item.kind}.`);
    },
    [updateAnnotations],
  );

  const copyListItemText = useCallback(async (item: AnnotationListItem) => {
    try {
      await navigator.clipboard.writeText(item.text);
      setHint('Copied to clipboard.');
    } catch {
      setHint('Could not copy — check browser permissions.');
    }
  }, []);

  const openListItem = useCallback(
    (item: AnnotationListItem) => {
      setCurrentPage(item.page);
      if (item.kind === 'note') {
        setActiveTool('note');
        setFocusNoteId(item.id);
        setHint(toolHints.note);
      } else if (item.kind === 'highlight') {
        setActiveTool('select');
        setHint(toolHints.select);
      } else {
        setActiveTool('draw');
        setHint(toolHints.draw);
      }
    },
    [],
  );

  const loadFile = useCallback(async (file: File) => {
    if (file.type !== 'application/pdf') {
      setHint('Please choose a valid PDF file.');
      return;
    }
    const hash = await hashPdfFile(file);
    const buffer = await file.arrayBuffer();
    const doc = await getDocument({ data: buffer }).promise;
    setFileName(file.name);
    setFileHash(hash);
    setPdfDoc(doc);
    setCurrentPage(1);
    setFocusNoteId(null);
    resetHistory();
    setHint(toolHints.select);

    try {
      const res = await fetch(`/api/annotations/${hash}`);
      const json = await res.json();
      skipHistory.current = true;
      setAnnotations(json.data ?? {});
      skipHistory.current = false;
      setSaveStatus('saved');
      setSaveMessage('Loaded from PostgreSQL');
    } catch {
      skipHistory.current = true;
      setAnnotations({});
      skipHistory.current = false;
      setSaveStatus('unsaved');
      setSaveMessage('Offline — annotations stay in this session');
    }
  }, [resetHistory]);

  const setTool = useCallback((tool: Tool) => {
    setActiveTool(tool);
    setHint(toolHints[tool]);
  }, []);

  const clearAll = useCallback(() => {
    updateAnnotations(() => ({}));
    setFocusNoteId(null);
    setHint('All annotations cleared.');
    setClearModalOpen(false);
  }, [updateAnnotations]);

  const goToPage = useCallback(
    (page: number) => {
      if (!totalPages) return;
      setCurrentPage(Math.max(1, Math.min(totalPages, page)));
    },
    [totalPages],
  );

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  return {
    fileInputRef,
    pdfDoc,
    fileName,
    fileHash,
    annotations,
    updateAnnotations,
    currentPage,
    setCurrentPage: goToPage,
    totalPages,
    zoom,
    setZoom,
    activeTool,
    setTool,
    activeColor,
    setActiveColor,
    lineStyle,
    setLineStyle,
    lineWeight,
    setLineWeight,
    saveStatus,
    hint,
    saveMessage,
    clearModalOpen,
    setClearModalOpen,
    listItems,
    loadFile,
    clearAll,
    emptyPageAnnotations,
    setHint,
    focusNoteId,
    setFocusNoteId,
    undo,
    redo,
    canUndo,
    canRedo,
    deleteListItem,
    copyListItemText,
    openListItem,
  };
}

export type { AnnotationListItem };
