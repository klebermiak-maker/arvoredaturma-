import fs from 'fs';
import os from 'os';
import path from 'path';

const TMP_GALLERY_FILE = path.join(os.tmpdir(), 'arvore-da-turma-gallery.json');

function extractId(request: Request): string {
  const url = new URL(request.url);
  // Pathname format: /api/gallery/<id>
  const segments = url.pathname.split('/').filter(Boolean);
  const idFromPath = segments.length >= 3 ? decodeURIComponent(segments[2]) : '';
  return idFromPath || url.searchParams.get('id') || '';
}

export async function GET(request: Request): Promise<Response> {
  const id = extractId(request);
  if (!id) {
    return Response.json({ error: 'ID inválido.' }, { status: 400 });
  }

  try {
    if (fs.existsSync(TMP_GALLERY_FILE)) {
      const items = JSON.parse(fs.readFileSync(TMP_GALLERY_FILE, 'utf-8'));
      if (Array.isArray(items)) {
        const found = items.find((item: { id: string }) => item.id === id);
        if (found) {
          return Response.json({ item: found }, { status: 200 });
        }
      }
    }
  } catch {
    // ignore cold-start read errors
  }

  return Response.json({ error: 'Criação não encontrada.' }, { status: 404 });
}

export async function DELETE(request: Request): Promise<Response> {
  const id = extractId(request);
  if (!id) {
    return Response.json({ error: 'ID inválido.' }, { status: 400 });
  }

  try {
    if (fs.existsSync(TMP_GALLERY_FILE)) {
      const items = JSON.parse(fs.readFileSync(TMP_GALLERY_FILE, 'utf-8'));
      if (Array.isArray(items)) {
        const next = items.filter((item: { id: string }) => item.id !== id);
        if (next.length !== items.length) {
          fs.writeFileSync(TMP_GALLERY_FILE, JSON.stringify(next), 'utf-8');
          return Response.json({ deleted: id }, { status: 200 });
        }
      }
    }
  } catch {
    // ignore storage errors on cold start
  }

  return Response.json({ deleted: id }, { status: 200 });
}

export async function OPTIONS(): Promise<Response> {
  return new Response(null, { status: 204 });
}
