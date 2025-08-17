export const runtime = 'edge';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

function corsHeaders(origin: string, allowed?: string) {
  const allow = !allowed || allowed === '*' || origin === allowed ? (origin || '*') : '';
  return new Headers({
    'Access-Control-Allow-Origin': allow || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
}

export async function OPTIONS(req: Request) {
  const headers = corsHeaders(req.headers.get('origin') || '', process.env.ALLOWED_ORIGIN);
  return new Response(null, { status: 204, headers });
}

export async function POST(req: Request) {
  const headers = corsHeaders(req.headers.get('origin') || '', process.env.ALLOWED_ORIGIN);
  try {
    const { model, systemPrompt, messages, temperature = 0.85, maxTokens = 700, responseFormat } = await req.json();
    if (!model || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ ok: false, error: 'Missing model or messages[]' }), { status: 400, headers });
    }

    const orMessages: any[] = [];
    if (systemPrompt) orMessages.push({ role: 'system', content: systemPrompt });
    for (const m of messages) orMessages.push({ role: m.role, content: m.content });

    const body: any = { model, messages: orMessages, temperature, max_tokens: maxTokens };
    if (responseFormat) body.response_format = responseFormat;

    const r = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY || ''}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.REFERER || 'https://backintime.chat',
        'X-Title': 'BackInTime Chatrooms',
      },
      body: JSON.stringify(body),
    });

    const data = await r.json();
    if (!r.ok) {
      return new Response(JSON.stringify({ ok: false, error: data?.error || data }), { status: r.status, headers });
    }

    let output = '';
    if (Array.isArray(data?.choices)) {
      output = data.choices.map((c: any) => c?.message?.content || '').join('\n').trim();
    } else if (typeof data?.output_text === 'string') {
      output = data.output_text;
    } else {
      output = JSON.stringify(data);
    }

    return new Response(JSON.stringify({ ok: true, output }), { status: 200, headers });
  } catch (e: any) {
    return new Response(JSON.stringify({ ok: false, error: e?.message || 'Server error' }), { status: 500, headers });
  }
}
