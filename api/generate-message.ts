import { GoogleGenAI, Type } from '@google/genai';

function extractJsonObject(raw: string): Record<string, unknown> {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as Record<string, unknown>;
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const cleanStudent = String(body.studentName || 'Estudante').trim().slice(0, 60) || 'Estudante';
    const cleanClass = String(body.className || 'Turma').trim().slice(0, 40) || 'Turma';
    const cleanRecipient = String(body.recipient || 'Toda a Turma').trim().slice(0, 60) || 'Toda a Turma';
    const cleanTone = String(body.tone || 'Carinhosa').trim().slice(0, 30) || 'Carinhosa';
    const cleanWish = String(body.customWish || '').trim().slice(0, 140);
    const ornamentCount = Number(body.ornamentCount) || 0;
    const cleanSummary = String(body.ornamentSummary || '').trim().slice(0, 220);

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return Response.json(
        {
          error:
            'Configure a variável de ambiente GEMINI_API_KEY nas configurações do projeto na Vercel e faça um novo deploy.',
        },
        { status: 503 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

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

    const parsed = extractJsonObject(response.text ?? '{}');

    return Response.json(
      {
        title: String(parsed.title || 'Boas Festas da Turma').slice(0, 90),
        message: String(parsed.message || '').slice(0, 500),
        wish: String(parsed.wish || 'Um Feliz Natal e um próspero Ano Novo!').slice(0, 200),
        recipient: cleanRecipient,
        tone: cleanTone,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro ao gerar mensagem com IA.';
    return Response.json({ error: msg }, { status: 500 });
  }
}

export async function OPTIONS(): Promise<Response> {
  return new Response(null, { status: 204 });
}
