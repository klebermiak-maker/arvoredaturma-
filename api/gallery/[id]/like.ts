import fs from 'fs';
import os from 'os';
import path from 'path';
import type { IncomingMessage, ServerResponse } from 'http';

interface VercelRequest extends IncomingMessage {
  query?: { id?: string | string[] };
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
}

const TMP_GALLERY_FILE = path.join(os.tmpdir(), 'arvore-da-turma-gallery.json');

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const rawId = req.query?.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  if (!id) {
    res.status(400).json({ error: 'ID inválido.' });
    return;
  }

  try {
    if (fs.existsSync(TMP_GALLERY_FILE)) {
      const items = JSON.parse(fs.readFileSync(TMP_GALLERY_FILE, 'utf-8'));
      if (Array.isArray(items)) {
        const found = items.find((item: { id: string }) => item.id === id);
        if (found) {
          found.likes = (Number(found.likes) || 0) + 1;
          fs.writeFileSync(TMP_GALLERY_FILE, JSON.stringify(items), 'utf-8');
          res.status(200).json({ item: found });
          return;
        }
      }
    }
  } catch {
    // ignore storage errors on cold start
  }

  res.status(200).json({ ok: true, id });
}
