import fs from 'fs';
import os from 'os';
import path from 'path';

const TMP_GALLERY_FILE = path.join(os.tmpdir(), 'arvore-da-turma-gallery.json');

const SEED_GALLERY = [
  {
    id: 'seed-sofia-5b',
    studentName: 'Sofia Mendes',
    className: '5º Ano B',
    treeTitle: 'Estrela da Amizade',
    topper: 'bethlehem',
    lightPattern: 'music-sync',
    ornaments: [
      { id: 's1', type: 'bauble', color: '#c82d3b', finish: 'glossy', position: [0.68, 1.45, 0.56], scale: 1, rotationY: 0.4 },
      { id: 's2', type: 'star', color: '#e2b959', finish: 'metallic', position: [-0.52, 2.05, 0.48], scale: 1.05, rotationY: 1.1 },
      { id: 's3', type: 'bell', color: '#e2b959', finish: 'metallic', position: [0.42, 2.55, 0.28], scale: 1, rotationY: 0.2 },
      { id: 's4', type: 'candycane', color: '#c82d3b', finish: 'glossy', position: [-0.72, 1.35, 0.36], scale: 1.05, rotationY: -0.5 },
      { id: 's5', type: 'snowflake', color: '#dce5f2', finish: 'metallic', position: [0.18, 3.05, 0.25], scale: 0.95, rotationY: 0.8 },
      { id: 's6', type: 'gift', color: '#1e8a5c', finish: 'matte', position: [-0.15, 1.65, 0.78], scale: 1, rotationY: 0.3 },
    ],
    holidayMessage: {
      title: 'Luzes que Unem o 5º Ano B',
      message:
        'Que cada enfeite dourado e cada sino desta árvore lembre as risadas, os trabalhos em grupo e tudo o que aprendemos juntos neste ano incrível. Boas festas para toda a turma!',
      wish: 'Que 2027 venha repleto de descobertas, paz e amizade verdadeira.',
      recipient: 'Toda a Turma',
      tone: 'Carinhosa',
    },
    thumbnail: '',
    likes: 14,
    createdAt: '2026-12-10T14:20:00.000Z',
  },
  {
    id: 'seed-lucas-6a',
    studentName: 'Lucas Oliveira',
    className: '6º Ano A',
    treeTitle: 'Noite Polar Cristalina',
    topper: 'classic-star',
    lightPattern: 'golden-cascade',
    ornaments: [
      { id: 'l1', type: 'snowflake', color: '#dce5f2', finish: 'metallic', position: [0.58, 1.62, 0.62], scale: 1.1, rotationY: 0.1 },
      { id: 'l2', type: 'bauble', color: '#285ca8', finish: 'glossy', position: [-0.62, 1.72, 0.54], scale: 1.05, rotationY: 0.6 },
      { id: 'l3', type: 'snowflake', color: '#dce5f2', finish: 'glossy', position: [0.35, 2.38, 0.45], scale: 1, rotationY: 0.9 },
      { id: 'l4', type: 'star', color: '#e2b959', finish: 'metallic', position: [-0.36, 2.68, 0.32], scale: 1, rotationY: 1.5 },
    ],
    holidayMessage: {
      title: 'Sob a Aurora do Natal',
      message:
        'Como flocos de cristal brilhando sob a aurora boreal, cada colega trouxe um brilho único para nossa sala de aula. Obrigado por fazerem deste ano uma grande aventura!',
      wish: 'Férias luminosas, descanso merecido e muitos sonhos realizados.',
      recipient: 'Colegas e Professores',
      tone: 'Poética',
    },
    thumbnail: '',
    likes: 11,
    createdAt: '2026-12-11T10:45:00.000Z',
  },
  {
    id: 'seed-helena-4c',
    studentName: 'Helena Costa',
    className: '4º Ano C',
    treeTitle: 'Doce Natal na Escola',
    topper: 'royal-bow',
    lightPattern: 'rainbow-chase',
    ornaments: [
      { id: 'h1', type: 'candycane', color: '#c82d3b', finish: 'glossy', position: [0.65, 1.52, 0.58], scale: 1.1, rotationY: 0.2 },
      { id: 'h2', type: 'gift', color: '#d98c9a', finish: 'matte', position: [-0.56, 1.55, 0.64], scale: 1.05, rotationY: -0.4 },
      { id: 'h3', type: 'bauble', color: '#1e8a5c', finish: 'glossy', position: [0.46, 2.15, 0.42], scale: 1, rotationY: 0.5 },
      { id: 'h4', type: 'bell', color: '#e2b959', finish: 'metallic', position: [0.22, 2.85, 0.31], scale: 0.95, rotationY: 0.4 },
    ],
    holidayMessage: {
      title: 'Bengalas Doces e Abraços',
      message:
        'Caprichei nas bengalas doces e nos presentes coloridos para desejar um Natal super divertido para a Professora Marina e todos os amigos do 4º Ano C!',
      wish: 'Muita alegria, brincadeiras nas férias e um Ano Novo cheio de sorrisos!',
      recipient: 'Professora Marina e Turma',
      tone: 'Divertida',
    },
    thumbnail: '',
    likes: 18,
    createdAt: '2026-12-12T16:10:00.000Z',
  },
];

function loadItems() {
  try {
    if (fs.existsSync(TMP_GALLERY_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(TMP_GALLERY_FILE, 'utf-8'));
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback to seed
  }
  return [...SEED_GALLERY];
}

function writeItems(items: unknown[]) {
  try {
    fs.writeFileSync(TMP_GALLERY_FILE, JSON.stringify(items), 'utf-8');
  } catch {
    // ignore ephemeral write errors
  }
}

export async function GET(): Promise<Response> {
  return Response.json({ items: loadItems() }, { status: 200 });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const studentName = String(body.studentName || '').trim().slice(0, 60);
    const className = String(body.className || '').trim().slice(0, 40);
    const treeTitle = String(body.treeTitle || '').trim().slice(0, 70);

    if (!studentName || !className) {
      return Response.json({ error: 'Informe o nome do aluno e a turma.' }, { status: 400 });
    }

    const safeThumbnail =
      typeof body.thumbnail === 'string' && body.thumbnail.startsWith('data:image/')
        ? body.thumbnail.slice(0, 450_000)
        : '';

    const newItem = {
      id: `tree-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      studentName,
      className,
      treeTitle: treeTitle || `Árvore de ${studentName}`,
      topper: String(body.topper || 'classic-star').slice(0, 30),
      lightPattern: String(body.lightPattern || 'music-sync').slice(0, 30),
      ledStripTheme: typeof body.ledStripTheme === 'string' ? body.ledStripTheme.slice(0, 20) : 'rainbow',
      ledStripCustomColor: typeof body.ledStripCustomColor === 'string' ? body.ledStripCustomColor.slice(0, 20) : '#ff4d94',
      ledStripPattern: typeof body.ledStripPattern === 'string' ? body.ledStripPattern.slice(0, 20) : 'wave',
      ledStripSpeed: Number.isFinite(Number(body.ledStripSpeed))
        ? Math.max(0.2, Math.min(3.5, Number(body.ledStripSpeed)))
        : 1.0,
      snowColor: typeof body.snowColor === 'string' ? body.snowColor.slice(0, 20) : '#f4f9ff',
      stardustColor: typeof body.stardustColor === 'string' ? body.stardustColor.slice(0, 20) : '#ffdf85',
      ornaments: Array.isArray(body.ornaments) ? body.ornaments.slice(0, 80) : [],
      gifts: Array.isArray(body.gifts) ? body.gifts.slice(0, 12) : [],
      holidayMessage: body.holidayMessage ?? null,
      thumbnail: safeThumbnail,
      likes: 1,
      createdAt: new Date().toISOString(),
    };

    const items = [newItem, ...loadItems()].slice(0, 60);
    writeItems(items);
    return Response.json({ item: newItem }, { status: 201 });
  } catch {
    return Response.json({ error: 'Não foi possível salvar na galeria.' }, { status: 500 });
  }
}

export async function OPTIONS(): Promise<Response> {
  return new Response(null, { status: 204 });
}
