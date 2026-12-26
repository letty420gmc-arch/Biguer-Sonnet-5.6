// Optional AI fallback for the receptionist (Cloudflare Pages Function).
// Works with any OpenAI-compatible API. Set these as SECRETS in the host, never in the code:
//   LLM_API_KEY   your DeepSeek or NVIDIA key
//   LLM_BASE_URL  https://api.deepseek.com/v1  or  https://integrate.api.nvidia.com/v1
//   LLM_MODEL     a model name from that provider
// Without a key this returns 503 and the site keeps using its built-in answers.
// Before going live with a key, add a rate limit for /api/chat in the host dashboard.
const FACTS = `Bubble Tea House, Santa Cruz de la Sierra, Bolivia. Branches: Mall Ventura and Canal Isuto.
Hours: Tuesday to Sunday 9:00-21:00, closed Monday. Orders and bookings by WhatsApp +591 62297897.
Prices: menu bubble teas Bs 18 medium / Bs 22 large, Taro Bs 19/23, Watermelon&Coconut and Açaí Bs 39 (700ml), Mochi Bites Bs 30.
Extras: boba +3, popping boba +4, flan +4 (Bs).`;

export async function onRequestPost({ request, env }) {
  if (!env.LLM_API_KEY || !env.LLM_BASE_URL || !env.LLM_MODEL) return new Response('not configured', { status: 503 });
  const origin = request.headers.get('origin');
  if (origin !== new URL(request.url).origin) return new Response('forbidden', { status: 403 });
  let body;
  try {
    const raw = await request.text();
    if (raw.length > 6000) return new Response('too large', { status: 413 });
    body = JSON.parse(raw);
  } catch { return new Response('bad request', { status: 400 }); }
  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-6).map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));
  if (!messages.length) return new Response('bad request', { status: 400 });
  const system = `You are Boba, the receptionist of this shop. Reply in ${body.lang === 'en' ? 'English' : 'Spanish'}, in at most 3 short sentences.
Use only these facts. If the answer is not there, tell them to ask on WhatsApp. Never invent prices or promotions.\n${FACTS}`;
  try {
    const res = await fetch(`${env.LLM_BASE_URL.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${env.LLM_API_KEY}` },
      body: JSON.stringify({ model: env.LLM_MODEL, max_tokens: 220, temperature: 0.4, messages: [{ role: 'system', content: system }, ...messages] }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return new Response('upstream error', { status: 502 });
    const data = await res.json();
    return Response.json({ reply: data.choices?.[0]?.message?.content?.slice(0, 700) ?? '' });
  } catch { return new Response('upstream error', { status: 502 }); }
}
