export type Tool = 'select' | 'highlight' | 'note' | 'draw';
export type LineStyle = 'solid' | 'wavy' | 'dashed';
export type AnnotationFilter = 'all' | 'highlights' | 'notes' | 'drawings';
export type RightPanelTab = 'annotations' | 'properties' | 'links';
export type SaveStatus = 'saved' | 'saving' | 'unsaved';

export const HIGHLIGHT_COLORS = [
  { value: '#fde68a', label: 'Yellow' },
  { value: '#86efac', label: 'Green' },
  { value: '#93c5fd', label: 'Blue' },
  { value: '#f9a8d4', label: 'Pink' },
  { value: '#fca5a5', label: 'Red' },
] as const;

export type HighlightBox = { x: number; y: number; w: number; h: number };
export type DrawPoint = { x: number; y: number };

export type PageAnnotations = {
  highlights: { text: string; color: string; boxes: HighlightBox[] }[];
  notes: { id: string; px: number; py: number; text: string; page: number }[];
  draws: { color: string; points: DrawPoint[] }[];
};

export type AnnotationsMap = Record<string, PageAnnotations>;

export type AnnotationListItem = {
  id: string;
  page: number;
  kind: 'highlight' | 'note' | 'drawing';
  text: string;
  color?: string;
  time: string;
};
