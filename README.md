# PDF Study Annotator

A browser-based PDF viewer for students. Open any PDF, highlight text, add sticky notes, and draw underlines — all annotations are saved automatically in your browser so nothing is lost between study sessions.

## Features

- **Highlight** — select text and color it (yellow, green, blue, pink, or red)
- **Note** — click to place draggable sticky notes and type your own summaries
- **Draw** — freehand underline or circle important sections
- **Select** — default cursor mode for scrolling and interacting
- **Zoom** — zoom in/out with + / − buttons
- **My Notes sidebar** — all highlights and notes listed for quick review
- **Persistence** — annotations auto-save to `localStorage` keyed by PDF filename

## Quick start

No install required. Open `index.html` in any modern browser (Chrome, Edge, Firefox).

```bash
# Optional: serve locally if your browser blocks file:// PDF loading
npx serve .
# Then open http://localhost:3000
```

Or double-click `index.html` — PDF.js loads from CDN and works offline after first load.

## Study tips

- Yellow → key definitions
- Green → important examples
- Blue → revisit later
- Sticky notes → rewrite concepts in your own words

## Source

Built from a Claude artifact. Original download and chat context are archived in `documents/001-pdf-study-annotator-claude-source.md`.

## Tech

- [PDF.js](https://mozilla.github.io/pdf.js/) for rendering
- Vanilla HTML/CSS/JS — no build step
- Browser `localStorage` for annotation persistence
