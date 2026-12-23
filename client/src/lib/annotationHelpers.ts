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
        const text = n.text.trim();
        if (!text) return;
        items.push({
          id: n.id,
          page,
          kind: 'note',
          text,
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

export function deleteAnnotationItem(data: AnnotationsMap, item: AnnotationListItem): AnnotationsMap {
  const pageKey = String(item.page);
  const page = data[pageKey];
  if (!page) return data;

  const copy = { ...data };
  const p = { ...page };

  if (item.kind === 'note') {
    p.notes = p.notes.filter((n) => n.id !== item.id);
  } else if (item.kind === 'highlight') {
    const idx = Number(item.id.split('-').at(-1));
    p.highlights = p.highlights.filter((_, i) => i !== idx);
  } else {
    const idx = Number(item.id.split('-').at(-1));
    p.draws = p.draws.filter((_, i) => i !== idx);
  }

  if (!p.highlights.length && !p.notes.length && !p.draws.length) {
    delete copy[pageKey];
  } else {
    copy[pageKey] = p;
  }

  return copy;
}

export async function hashPdfFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hash = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
