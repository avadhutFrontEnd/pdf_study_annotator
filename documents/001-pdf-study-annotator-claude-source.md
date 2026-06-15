# PDF Study Annotator — Claude source archive

Archived from Claude on **Monday, June 15, 2026** so the chat can be deleted without losing the original artifact.

## Links

- Claude share: https://claude.ai/share/ecfa3965-8eb6-4705-8a64-251d1067f1dc
- Original download: `C:\Users\Avadhut\Downloads\pdf_study_annotator.html`

## Requirement (from user)

Build a PDF viewer tool where you can:

- Open/upload a PDF
- Highlight text, add notes, draw underlines
- Persist annotations so study notes are not lost between sessions

**Use case:** student studying textbooks and reference PDFs.

## Claude summary (June 15, 2026)

> **PDF Study Annotator** — interactive PDF annotation with persistent storage.
>
> **Tools:** Highlight (select text), Note (sticky notes), Draw (freehand/underline), Select (cursor).
>
> **Colors:** yellow, green, blue, pink, red.
>
> **Zoom:** + / − buttons.
>
> **Persistence:** annotations auto-save to browser storage by filename.
>
> **Sidebar:** all notes and highlights listed on the right.
>
> **Study tip:** yellow = definitions, green = examples, blue = revisit, sticky notes = summarize in your own words.

## Notes on the original download

The file from Claude was an **HTML fragment**, not a complete page:

- No `<!DOCTYPE html>`, `<html>`, or `<head>`
- CSS relied on Claude UI variables (`--color-background-primary`, etc.)
- Drag-and-drop used invalid inline arrow functions in HTML attributes
- Tabler Icons assumed but not linked

The runnable version lives at `../index.html` with a self-contained dark theme and fixed drag-and-drop.

## Original source (`pdf_study_annotator.html`)

```html

<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: var(--font-sans); }
#app { display: flex; flex-direction: column; height: 100vh; min-height: 600px; background: var(--color-background-tertiary); }
#toolbar { display: flex; align-items: center; gap: 8px; padding: 10px 14px; background: var(--color-background-primary); border-bottom: 0.5px solid var(--color-border-tertiary); flex-wrap: wrap; }
#toolbar .tool-group { display: flex; align-items: center; gap: 6px; }
#toolbar .sep { width: 0.5px; height: 28px; background: var(--color-border-tertiary); margin: 0 4px; }
.tool-btn { display: flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: var(--border-radius-md); border: 0.5px solid var(--color-border-secondary); background: var(--color-background-primary); color: var(--color-text-primary); font-size: 13px; cursor: pointer; transition: background 0.15s; }
.tool-btn:hover { background: var(--color-background-secondary); }
.tool-btn.active { background: var(--color-background-info); color: var(--color-text-info); border-color: transparent; }
.color-dot { width: 14px; height: 14px; border-radius: 50%; border: 1.5px solid rgba(0,0,0,0.15); cursor: pointer; flex-shrink: 0; }
.color-dot.selected { box-shadow: 0 0 0 2px var(--color-border-primary); }
#main { display: flex; flex: 1; overflow: hidden; }
#pdf-area { flex: 1; overflow: auto; display: flex; flex-direction: column; align-items: center; padding: 24px; gap: 16px; position: relative; }
#drop-zone { width: 100%; max-width: 680px; border: 2px dashed var(--color-border-secondary); border-radius: var(--border-radius-lg); padding: 60px 32px; text-align: center; cursor: pointer; background: var(--color-background-primary); transition: border-color 0.2s, background 0.2s; }
#drop-zone:hover, #drop-zone.drag-over { border-color: var(--color-border-info); background: var(--color-background-info); }
#drop-zone i { font-size: 48px; color: var(--color-text-secondary); margin-bottom: 16px; display: block; }
#drop-zone h2 { font-size: 18px; font-weight: 500; color: var(--color-text-primary); margin-bottom: 8px; }
#drop-zone p { font-size: 14px; color: var(--color-text-secondary); }
#file-input { display: none; }
#pages-container { width: 100%; max-width: 780px; display: flex; flex-direction: column; gap: 20px; }
.page-wrapper { position: relative; background: white; border-radius: var(--border-radius-md); border: 0.5px solid var(--color-border-tertiary); overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
.page-canvas { display: block; width: 100%; }
.annotation-layer { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; }
.note-layer { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; }
.sticky-note { position: absolute; background: #fef9c3; border: 1px solid #fde047; border-radius: 4px; padding: 6px 8px; font-size: 12px; min-width: 120px; max-width: 200px; word-break: break-word; cursor: move; pointer-events: all; box-shadow: 1px 2px 6px rgba(0,0,0,0.12); line-height: 1.4; }
.sticky-note .note-delete { position: absolute; top: 3px; right: 4px; font-size: 11px; cursor: pointer; color: #b45309; background: none; border: none; padding: 0; line-height: 1; }
.sticky-note .note-text { outline: none; background: transparent; border: none; width: 100%; font-size: 12px; font-family: var(--font-sans); resize: none; min-height: 36px; color: #713f12; }
#sidebar { width: 240px; min-width: 200px; background: var(--color-background-primary); border-left: 0.5px solid var(--color-border-tertiary); overflow-y: auto; display: flex; flex-direction: column; }
#sidebar-header { padding: 12px 14px; border-bottom: 0.5px solid var(--color-border-tertiary); font-weight: 500; font-size: 14px; color: var(--color-text-primary); display: flex; align-items: center; gap: 6px; }
#notes-list { flex: 1; overflow-y: auto; padding: 8px; display: flex; flex-direction: column; gap: 6px; }
.note-item { padding: 8px 10px; background: var(--color-background-secondary); border-radius: var(--border-radius-md); font-size: 12px; border: 0.5px solid var(--color-border-tertiary); cursor: pointer; }
.note-item .ni-page { font-size: 11px; color: var(--color-text-secondary); margin-bottom: 3px; }
.note-item .ni-text { color: var(--color-text-primary); word-break: break-word; }
#status { padding: 6px 14px; background: var(--color-background-secondary); border-top: 0.5px solid var(--color-border-tertiary); font-size: 12px; color: var(--color-text-secondary); display: flex; align-items: center; gap: 8px; }
#page-info { margin-left: auto; font-size: 12px; color: var(--color-text-secondary); }
.highlight-colors { display: flex; gap: 5px; align-items: center; }
.pg-num { position: absolute; bottom: 6px; right: 10px; font-size: 11px; color: #999; background: rgba(255,255,255,0.8); padding: 1px 6px; border-radius: 4px; }
#zoom-btns { display: flex; gap: 4px; align-items: center; }
#zoom-level { font-size: 13px; color: var(--color-text-secondary); min-width: 38px; text-align: center; }
</style>

<!-- HTML + JavaScript: see pdf_study_annotator.html in Downloads or ../index.html for full runnable version -->
```

The complete 510-line original file is preserved in this project's `index.html` (enhanced for standalone use). Key persistence logic:

```javascript
// Storage key per PDF filename
localStorage.setItem('pdf_ann_' + pdfFileName, JSON.stringify(annotations));
```

Annotation shape per page:

```javascript
annotations[pageNum] = {
  highlights: [{ text, color, boxes }],
  notes: [{ id, px, py, text, page }],
  draws: [{ color, points: [{ x, y }] }]
};
```
