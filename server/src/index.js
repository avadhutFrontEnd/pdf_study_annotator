import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;
const HASH_RE = /^[a-f0-9]{64}$/i;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '5mb' }));

function isValidHash(hash) {
  return typeof hash === 'string' && HASH_RE.test(hash);
}

app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, service: 'pdf-study-annotator-api', database: 'connected' });
  } catch {
    res.status(503).json({ ok: false, service: 'pdf-study-annotator-api', database: 'unavailable' });
  }
});

/** List PDFs that have saved annotations (metadata only — no file bytes). */
app.get('/api/annotations', async (_req, res) => {
  const rows = await prisma.pdfAnnotations.findMany({
    select: { fileHash: true, fileName: true, updatedAt: true },
    orderBy: { updatedAt: 'desc' },
  });
  res.json({ documents: rows });
});

/** Load annotation JSON for a PDF identified by content hash. */
app.get('/api/annotations/:fileHash', async (req, res) => {
  const { fileHash } = req.params;
  if (!isValidHash(fileHash)) {
    return res.status(400).json({ error: 'fileHash must be a 64-character SHA-256 hex string' });
  }

  const row = await prisma.pdfAnnotations.findUnique({ where: { fileHash } });
  if (!row) {
    return res.json({ fileHash, fileName: null, data: {} });
  }

  res.json({ fileHash: row.fileHash, fileName: row.fileName, data: row.data });
});

/** Upsert annotations after the user edits a locally opened PDF. */
app.put('/api/annotations/:fileHash', async (req, res) => {
  const { fileHash } = req.params;
  if (!isValidHash(fileHash)) {
    return res.status(400).json({ error: 'fileHash must be a 64-character SHA-256 hex string' });
  }

  const { fileName, data } = req.body ?? {};
  if (typeof fileName !== 'string' || !fileName.trim()) {
    return res.status(400).json({ error: 'fileName is required' });
  }
  if (data === undefined || typeof data !== 'object' || Array.isArray(data)) {
    return res.status(400).json({ error: 'data must be a JSON object' });
  }

  const row = await prisma.pdfAnnotations.upsert({
    where: { fileHash },
    create: { fileHash, fileName: fileName.trim(), data },
    update: { fileName: fileName.trim(), data },
  });

  res.json({ fileHash: row.fileHash, fileName: row.fileName, updatedAt: row.updatedAt });
});

/** Clear stored annotations for a PDF (file stays on disk). */
app.delete('/api/annotations/:fileHash', async (req, res) => {
  const { fileHash } = req.params;
  if (!isValidHash(fileHash)) {
    return res.status(400).json({ error: 'fileHash must be a 64-character SHA-256 hex string' });
  }

  await prisma.pdfAnnotations.deleteMany({ where: { fileHash } });
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
