# PDF Study Annotator — Web App Architecture

Branch: `feat/web-app`

## Goal

Turn the standalone `index.html` prototype into a React + Express web app:

- **React (Vite)** — PDF viewer UI, annotation tools, sidebar
- **Node + Express** — REST API for annotation persistence only
- **PostgreSQL** — annotation JSON keyed by PDF content hash

**No auth.** **No PDF upload.** PDFs stay on the user's machine and are opened via the browser file picker.

---

## Local PostgreSQL (your Docker setup)

| Container | ID (short) | Image | Port |
|-----------|------------|-------|------|
| `postgres-db` | `ae6908e4bd6f` | `postgres` (16) | `5432` |
| `pgadmin` | `b8f39c6ee293` | `dpage/pgadmin4` | `5050` |

Start Postgres:

```bash
docker start postgres-db
# optional UI
docker start pgadmin   # http://localhost:5050
```

Create the app database (once):

```bash
docker exec -it postgres-db psql -U postgres -c "CREATE DATABASE pdf_study_annotator;"
```

Connection string (set in `server/.env` — never commit real passwords):

```
postgresql://postgres:<password>@localhost:5432/pdf_study_annotator?schema=public
```

Password is whatever you set in `POSTGRES_PASSWORD` when the container was created.

---

## Why PostgreSQL

| Option | Verdict |
|--------|---------|
| **PostgreSQL** | **Chosen** — `JSONB` for nested per-page annotations; easy to query/list recent PDFs; you already run it in Docker |
| SQLite | Simpler, but you asked for PostgreSQL and already have a container |
| MongoDB | Unnecessary — annotation blob maps cleanly to one JSONB column |

### Annotation shape (same as `index.html`)

```json
{
  "1": {
    "highlights": [{ "text": "...", "color": "#fde68a", "boxes": [{ "x", "y", "w", "h" }] }],
    "notes": [{ "id": "note_...", "px": 12, "py": 34, "text": "...", "page": 1 }],
    "draws": [{ "color": "#fde68a", "points": [{ "x", "y" }] }]
  }
}
```

### PDF files

- Opened locally in the browser (`<input type="file">` / drag-and-drop)
- SHA-256 hash of file bytes = stable key (survives renames)
- Never sent to the server

---

## API

| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/api/health` | DB connectivity check |
| GET | `/api/annotations` | List PDFs with saved annotations (hash + filename) |
| GET | `/api/annotations/:fileHash` | Load annotation JSON |
| PUT | `/api/annotations/:fileHash` | Save annotation JSON `{ fileName, data }` |
| DELETE | `/api/annotations/:fileHash` | Clear annotations for that PDF |

---

## Run locally

```bash
docker start postgres-db

cd server
cp .env.example .env   # set DATABASE_URL with your postgres password
npm install
npm run db:push
npm run dev

cd ../client
npm install
npm run dev
```

- Frontend: http://localhost:5173  
- API: http://localhost:3001/api/health  
- pgAdmin: http://localhost:5050 (if container started)

---

## Next steps

1. Port PDF viewer + tools from `index.html` into React
2. Compute SHA-256 in browser on file open
3. Debounced `PUT /api/annotations/:fileHash` instead of `localStorage`
