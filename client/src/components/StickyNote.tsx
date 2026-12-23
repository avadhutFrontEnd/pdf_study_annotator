import { useEffect, useRef } from 'react';
import type { Tool } from '../types';

type StickyNoteData = {
  id: string;
  px: number;
  py: number;
  text: string;
};

type StickyNoteProps = {
  note: StickyNoteData;
  activeTool: Tool;
  autoFocus?: boolean;
  onTextChange: (id: string, text: string) => void;
  onPositionChange: (id: string, px: number, py: number) => void;
  onDelete: (id: string) => void;
  onAutoFocusDone?: () => void;
};

function canMoveNote(tool: Tool) {
  return tool === 'select' || tool === 'note';
}

export default function StickyNote({
  note,
  activeTool,
  autoFocus,
  onTextChange,
  onPositionChange,
  onDelete,
  onAutoFocusDone,
}: StickyNoteProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pendingPos = useRef<{ px: number; py: number } | null>(null);
  const dragged = useRef(false);

  useEffect(() => {
    if (!autoFocus) return;
    const ta = textareaRef.current;
    if (!ta) return;
    ta.focus();
    onAutoFocusDone?.();
  }, [autoFocus, onAutoFocusDone]);

  function onDragStart(e: React.MouseEvent) {
    if (!canMoveNote(activeTool)) return;

    e.preventDefault();
    e.stopPropagation();
    dragged.current = false;

    const el = rootRef.current;
    if (!el) return;

    const parent = el.parentElement;
    if (!parent) return;

    const originX = e.clientX;
    const originY = e.clientY;
    const startLeft = note.px;
    const startTop = note.py;

    const onMove = (mv: MouseEvent) => {
      const dx = mv.clientX - originX;
      const dy = mv.clientY - originY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragged.current = true;

      const pr = parent.getBoundingClientRect();
      const px = Math.max(0, Math.min(80, startLeft + (dx / pr.width) * 100));
      const py = Math.max(0, Math.min(85, startTop + (dy / pr.height) * 100));
      el.style.left = `${px}%`;
      el.style.top = `${py}%`;
      pendingPos.current = { px, py };
    };

    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      if (pendingPos.current) {
        onPositionChange(note.id, pendingPos.current.px, pendingPos.current.py);
        pendingPos.current = null;
      }
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }

  return (
    <div
      ref={rootRef}
      className="sticky-note"
      style={{ left: `${note.px}%`, top: `${note.py}%` }}
      data-id={note.id}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className="note-drag-handle"
        title={canMoveNote(activeTool) ? 'Drag to move' : 'Switch to Select or Note to move'}
        onMouseDown={onDragStart}
      >
        <span className="note-drag-grip" aria-hidden />
        <span className="note-drag-label">Note</span>
        <button
          type="button"
          className="note-delete"
          aria-label="Delete note"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(note.id);
          }}
        >
          ✕
        </button>
      </div>
      <textarea
        ref={textareaRef}
        className="note-text"
        placeholder="Type your note…"
        rows={3}
        value={note.text}
        onChange={(e) => onTextChange(note.id, e.target.value)}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}
