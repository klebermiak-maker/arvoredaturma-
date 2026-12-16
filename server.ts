import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const GALLERY_FILE = path.join(DATA_DIR, 'gallery.json');

interface OrnamentPayload {
  id: string;
  type: string;
  color: string;
  finish: string;
  position: [number, number, number];
  scale: number;
  rotationY: number;
}

interface HolidayMessagePayload {
  title: string;
  message: string;
  wish: string;
  recipient: string;
  tone: string;
}

interface GiftPayload {
  id: string;
  fromName: string;
  toName: string;
  surpriseTitle: string;
  surpriseMessage: string;
  wrapStyle: string;
  ribbonColor: string;
  ribbonStyle?: string;
  bowStyle?: string;
  slotIndex: number;
}

interface GalleryItem {
  id: string;
  studentName: string;
  className: string;
  treeTitle: string;
  topper: string;
  lightPattern: string;
  ledStripTheme?: string;
  ledStripCustomColor?: string;
  ledStripPattern?: string;
  ledStripSpeed?: number;
  snowColor?: string;
  stardustColor?: string;
  ornaments: OrnamentPayload[];
  gifts?: GiftPayload[];
  holidayMessage: HolidayMessagePayload | null;
  thumbnail: string;
  likes: number;
  createdAt: string;
}

const DEFAULT_GALLERY: GalleryItem[] = [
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
      { id: 's7', type: 'bauble', color: '#e2b959', finish: 'metallic', position: [0.62, 1.82, -0.45], scale: 1, rotationY: 2.1 },
      { id: 's8', type: 'star', color: '#dce5f2', finish: 'glossy', position: [-0.48, 2.45, -0.35], scale: 1, rotationY: 1.7 },
    ],
    holidayMessage: {
      title: 'Luzes que Unem o 5º Ano B',
      message: 'Que cada enfeite dourado e cada sino desta árvore lembre as risadas, os trabalhos em grupo e tudo o que aprendemos juntos neste ano incrível. Boas festas para toda a turma!',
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
      { id: 'l5', type: 'bauble', color: '#dce5f2', finish: 'matte', position: [0.12, 1.38, 0.88], scale: 1.08, rotationY: 0.2 },
      { id: 'l6', type: 'bell', color: '#285ca8', finish: 'metallic', position: [-0.55, 1.98, -0.42], scale: 1, rotationY: 2.3 },
    ],
    holidayMessage: {
      title: 'Sob a Aurora do Natal',
      message: 'Como flocos de cristal brilhando sob a aurora boreal, cada colega trouxe um brilho único para nossa sala de aula. Obrigado por fazerem deste ano uma grande aventura!',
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
      { id: 'h4', type: 'candycane', color: '#c82d3b', finish: 'glossy', position: [-0.42, 2.35, 0.42], scale: 1, rotationY: 1.1 },
      { id: 'h5', type: 'bell', color: '#e2b959', finish: 'metallic', position: [0.22, 2.85, 0.31], scale: 0.95, rotationY: 0.4 },
      { id: 'h6', type: 'bauble', color: '#d98c9a', finish: 'glossy', position: [0.05, 1.85, 0.72], scale: 1.05, rotationY: 0.7 },
    ],
    holidayMessage: {
      title: 'Bengalas Doces e Abraços',
      message: 'Caprichei nas bengalas doces e nos presentes coloridos para desejar um Natal super divertido para a Professora Marina e todos os amigos do 4º Ano C!',
      wish: 'Muita alegria, brincadeiras nas férias e um Ano Novo cheio de sorrisos!',
      recipient: 'Professora Marina e Turma',
      tone: 'Divertida',
    },
    thumbnail: '',
    likes: 18,
    createdAt: '2026-12-12T16:10:00.000Z',
  },
];

function ensureGalleryStore(): GalleryItem[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(GALLERY_FILE)) {
      fs.writeFileSync(GALLERY_FILE, JSON.stringify(DEFAULT_GALLERY, null, 2), 'utf-8');
      return [...DEFAULT_GALLERY];
    }
    const raw = fs.readFileSync(GALLERY_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (err) {
    console.error('Error reading gallery store:', err);
  }
  return [...DEFAULT_GALLERY];
}

function saveGalleryStore(items: GalleryItem[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(GALLERY_FILE, JSON.stringify(items, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing gallery store:', err);
  }
}

let galleryItems: GalleryItem[] = ensureGalleryStore();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Generate personalized Christmas message via Gemini API
  app.post('/api/generate-message', async (req, res) => {
    try {
      const {
        studentName = 'Estudante',
        className = 'Turma',
        recipient = 'Toda a Turma',
        tone = 'Carinhosa',
        customWish = '',
        ornamentCount = 0,
        ornamentSummary = '',
      } = req.body ?? {};

      const cleanStudent = String(studentName).trim().slice(0, 60) || 'Estudante';
      const cleanClass = String(className).trim().slice(0, 40) || 'Turma';
      const cleanRecipient = String(recipient).trim().slice(0, 60) || 'Toda a Turma';
      const cleanTone = String(tone).trim().slice(0, 30) || 'Carinhosa';
      const cleanWish = String(customWish).trim().slice(0, 140);
      const cleanSummary = String(ornamentSummary).trim().slice(0, 220);

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'A chave da API Gemini não está configurada no servidor. Configure GEMINI_API_KEY no painel Settings > Secrets.',
        });
        return;
      }

      const prompt = [
        `Crie uma mensagem de Natal e Fim de Ano escolar personalizada em português do Brasil.`,
        `Autor (aluno): ${cleanStudent} (${cleanClass}).`,
        `Destinatário: ${cleanRecipient}.`,
        `Tom desejado: ${cleanTone}.`,
        cleanWish ? `Tema ou desejo especial citado pelo aluno: ${cleanWish}.` : '',
        ornamentCount > 0
          ? `A árvore 3D criada pelo aluno possui ${ornamentCount} enfeites (${cleanSummary}). Mencione sutilmente essa criação na mensagem.`
          : 'O aluno está montando sua árvore natalina digital para celebrar com a escola.',
        `Regras: linguagem acolhedora, apropriada para ambiente escolar, inspiradora e natural. Sem emojis excessivos. Título curto (máx 6 palavras), mensagem principal com 2 a 3 frases (máx 320 caracteres) e um voto final de Ano Novo curto (máx 110 caracteres).`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Você é um escritor criativo educacional brasileiro especializado em cartões natalinos calorosos, poéticos e apropriados para dinâmicas escolares.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Título curto e festivo do cartão (máximo 6 palavras).',
              },
              message: {
                type: Type.STRING,
                description: 'Mensagem principal calorosa com 2 a 3 frases em português.',
              },
              wish: {
                type: Type.STRING,
                description: 'Um desejo breve e luminoso para o Ano Novo.',
              },
            },
            required: ['title', 'message', 'wish'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText);

      res.json({
        title: String(parsed.title || 'Boas Festas da Turma').slice(0, 90),
        message: String(parsed.message || '').slice(0, 500),
        wish: String(parsed.wish || 'Um Feliz Natal e um próspero Ano Novo!').slice(0, 200),
        recipient: cleanRecipient,
        tone: cleanTone,
      });
    } catch (err: unknown) {
      console.error('Gemini generate-message error:', err);
      const msg = err instanceof Error ? err.message : 'Erro ao gerar mensagem com IA.';
      res.status(500).json({ error: msg });
    }
  });

  // Class Gallery API
  app.get('/api/gallery', (_req, res) => {
    res.json({ items: galleryItems });
  });

  app.post('/api/gallery', (req, res) => {
    try {
      const body = req.body ?? {};
      const studentName = String(body.studentName || '').trim().slice(0, 60) || 'Estudante';
      const className = String(body.className || '').trim().slice(0, 40) || 'Turma';
      const treeTitle = String(body.treeTitle || '').trim().slice(0, 70);

      const safeOrnaments: OrnamentPayload[] = Array.isArray(body.ornaments)
        ? body.ornaments.slice(0, 80).map((o: OrnamentPayload, idx: number) => ({
            id: String(o.id || `orn-${idx}`).slice(0, 40),
            type: String(o.type || 'bauble').slice(0, 20),
            color: String(o.color || '#c82d3b').slice(0, 20),
            finish: String(o.finish || 'glossy').slice(0, 20),
            position: [
              Number(o.position?.[0]) || 0,
              Number(o.position?.[1]) || 1.5,
              Number(o.position?.[2]) || 0.5,
            ],
            scale: Math.max(0.5, Math.min(2, Number(o.scale) || 1)),
            rotationY: Number(o.rotationY) || 0,
          }))
        : [];

      const safeGifts: GiftPayload[] = Array.isArray(body.gifts)
        ? body.gifts.slice(0, 12).map((g: GiftPayload, idx: number) => ({
            id: String(g.id || `gift-${idx}`).slice(0, 40),
            fromName: String(g.fromName || 'Amigo Secreto').slice(0, 50),
            toName: String(g.toName || 'Turma').slice(0, 50),
            surpriseTitle: String(g.surpriseTitle || 'Presente Surpresa').slice(0, 80),
            surpriseMessage: String(g.surpriseMessage || '').slice(0, 360),
            wrapStyle: String(g.wrapStyle || 'plaid').slice(0, 20),
            ribbonColor: String(g.ribbonColor || '#e6be63').slice(0, 20),
            ribbonStyle: String(g.ribbonStyle || 'satin').slice(0, 20),
            bowStyle: String(g.bowStyle || 'classic').slice(0, 20),
            slotIndex: Number.isFinite(Number(g.slotIndex)) ? Number(g.slotIndex) % 12 : idx % 12,
          }))
        : [];

      const safeThumbnail =
        typeof body.thumbnail === 'string' && body.thumbnail.startsWith('data:image/')
          ? body.thumbnail.slice(0, 450_000)
          : '';

      const newItem: GalleryItem = {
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
        ornaments: safeOrnaments,
        gifts: safeGifts,
        holidayMessage: body.holidayMessage
          ? {
              title: String(body.holidayMessage.title || '').slice(0, 90),
              message: String(body.holidayMessage.message || '').slice(0, 500),
              wish: String(body.holidayMessage.wish || '').slice(0, 200),
              recipient: String(body.holidayMessage.recipient || '').slice(0, 60),
              tone: String(body.holidayMessage.tone || '').slice(0, 30),
            }
          : null,
        thumbnail: safeThumbnail,
        likes: 1,
        createdAt: new Date().toISOString(),
      };

      galleryItems = [newItem, ...galleryItems].slice(0, 60);
      saveGalleryStore(galleryItems);
      res.status(201).json({ item: newItem });
    } catch (err) {
      console.error('Error saving gallery item:', err);
      res.status(500).json({ error: 'Não foi possível salvar na galeria da turma.' });
    }
  });

  app.post('/api/gallery/:id/like', (req, res) => {
    const id = req.params.id;
    const found = galleryItems.find((item) => item.id === id);
    if (!found) {
      res.status(404).json({ error: 'Criação não encontrada.' });
      return;
    }
    found.likes += 1;
    saveGalleryStore(galleryItems);
    res.json({ item: found });
  });

  app.delete('/api/gallery/:id', (req, res) => {
    const id = req.params.id;
    const before = galleryItems.length;
    galleryItems = galleryItems.filter((item) => item.id !== id);
    if (galleryItems.length === before) {
      res.status(404).json({ error: 'Criação não encontrada.' });
      return;
    }
    saveGalleryStore(galleryItems);
    res.json({ deleted: id });
  });

  // Vite dev middleware or static dist
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
