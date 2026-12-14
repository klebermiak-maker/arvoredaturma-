import fs from 'fs';
import os from 'os';
import path from 'path';

const TMP_GALLERY_FILE = path.join(os.tmpdir(), 'arvore-da-turma-gallery.json');

export async function POST(request: Request): Promise<Response> {
  const url = new URL(request.url);
  // Pathname format: /api/gallery/<id>/like
  const segments = url.pathname.split('/').filter(Boolean);
  const idFromPath = segments.length >= 3 ? decodeURIComponent(segments[2]) : '';
  const id = idFromPath || url.searchParams.get('id') || '';

  if (!id) {
    return Response.json({ error: 'ID inválido.' }, { status: 400 });
  }

  try {
    if (fs.existsSync(TMP_GALLERY_FILE)) {
      const items = JSON.parse(fs.readFileSync(TMP_GALLERY_FILE, 'utf-8'));
      if (Array.isArray(items)) {
        const found = items.find((item: { id: string }) => item.id === id);
        if (found) {
          found.likes = (Number(found.likes) || 0) + 1;
          fs.writeFileSync(TMP_GALLERY_FILE, JSON.stringify(items), 'utf-8');
          return Response.json({ item: found }, { status: 200 });
        }
      }
    }
  } catch {
    // ignore storage errors on cold start
  }

  return Response.json({ ok: true, id }, { status: 200 });
}

export async function OPTIONS(): Promise<Response> {
  return new Response(null, { status: 204 });
}
