import type { AnnotationListItem, AnnotationsMap, PageAnnotations } from '../types';

export function emptyPageAnnotations(): PageAnnotations {
  return { highlights: [], notes: [], draws: [] };
}

export function flattenAnnotations(data: AnnotationsMap): AnnotationListItem[] {
  const items: AnnotationListItem[] = [];
  const now = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  Object.keys(data)
    .sort((a, b) => Number(a) - Number(b))
    .forEach((pageKey) => {
      const page = Number(pageKey);
      const ann = data[pageKey];
      if (!ann) return;

      ann.highlights?.forEach((h, i) => {
        items.push({
          id: `h-${page}-${i}`,
          page,
          kind: 'highlight',
          text: h.text,
          color: h.color,
          time: now,
        });
      });

      ann.notes?.forEach((n) => {
        if (!n.text.trim()) return;
        items.push({
          id: n.id,
          page,
          kind: 'note',
          text: n.text,
          time: now,
        });
      });

      ann.draws?.forEach((_, i) => {
        items.push({
          id: `d-${page}-${i}`,
          page,
          kind: 'drawing',
          text: 'Freehand drawing',
          color: ann.draws[i]?.color,
          time: now,
        });
      });
    });

  return items;
}

export async function hashPdfFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hash = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
