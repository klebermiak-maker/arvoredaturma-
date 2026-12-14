export async function GET(): Promise<Response> {
  const apiKey = process.env.GEMINI_API_KEY;
  const aiConfigured = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');

  return Response.json(
    {
      status: 'ok',
      runtime: 'vercel',
      aiConfigured,
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}

export async function OPTIONS(): Promise<Response> {
  return new Response(null, { status: 204 });
}
