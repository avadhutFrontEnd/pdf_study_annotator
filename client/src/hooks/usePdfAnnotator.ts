import '../lib/pdfSetup';
import { getDocument, type PDFDocumentProxy } from 'pdfjs-dist';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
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
  select: 'Ready — scroll and interact with the document.',
  highlight: 'Select text to highlight.',
  note: 'Click on the page to place a sticky note.',
  draw: 'Click and drag to draw on the page.',
};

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
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const listItems = useMemo(() => flattenAnnotations(annotations), [annotations]);
  const totalPages = pdfDoc?.numPages ?? 0;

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
    (updater: (prev: AnnotationsMap) => AnnotationsMap) => {
      setAnnotations((prev) => {
        const next = updater(prev);
        if (fileName && fileHash) scheduleSave(next, fileName, fileHash);
        return next;
      });
    },
    [fileHash, fileName, scheduleSave],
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
    setHint(toolHints.select);

    try {
      const res = await fetch(`/api/annotations/${hash}`);
      const json = await res.json();
      setAnnotations(json.data ?? {});
      setSaveStatus('saved');
      setSaveMessage('Loaded from PostgreSQL');
    } catch {
      setAnnotations({});
      setSaveStatus('unsaved');
      setSaveMessage('Offline — annotations stay in this session');
    }
  }, []);

  const setTool = useCallback((tool: Tool) => {
    setActiveTool(tool);
    setHint(toolHints[tool]);
  }, []);

  const clearAll = useCallback(() => {
    updateAnnotations(() => ({}));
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
  };
}

export type { AnnotationListItem };
