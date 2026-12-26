// «شيفرة كُن» ask-the-book + translate. Vercel AI Gateway through the deployment's OIDC token (no key stored).
// The browser retrieves the closest facets itself and sends only those as context, so every answer is grounded
// in the book. The browser also keeps a local fallback, so a slow or failed call never leaves the reader empty.
import { generateText } from 'ai';

const MODELS = (process.env.BOOK_MODELS || 'anthropic/claude-haiku-5.5,anthropic/claude-sonnet-5.6,anthropic/claude-opus-5.5,google/gemini-3.5-flash,openai/gpt-5.4-mini').split(',');
const clip = (s, n) => String(s == null ? '' : s).slice(0, n);
const hits = new Map(); // light per-instance rate limit
function limited(ip) {
  const now = Date.now(), w = hits.get(ip) || [];
  const recent = w.filter(t => now - t < 60_000); recent.push(now); hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 20;
}

async function run(system, prompt, maxOutputTokens) {
  const errs = [];
  for (const model of MODELS) {
    try {
      const { text } = await generateText({ model: model.trim(), system, prompt, temperature: 0.3, maxOutputTokens, abortSignal: AbortSignal.timeout(28000) });
      if (text && text.trim()) return { text: text.trim(), model };
    } catch (e) { errs.push(model.trim() + ': ' + String(e && e.message || e).slice(0, 90)); }
  }
  throw new Error(errs.join(' | ') || 'no model');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'POST only' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x';
  if (limited(ip)) return res.status(429).json({ ok: false, error: 'slow down' });
  let b = req.body;
  try { if (typeof b === 'string') b = JSON.parse(b); } catch { return res.status(400).json({ ok: false, error: 'bad json' }); }
  b = b || {};
  const t0 = Date.now();
  try {
    if (b.mode === 'translate') {
      const langName = clip(b.langName, 40) || 'English';
      const items = (b.items || []).slice(0, 6).map(x => ({ k: clip(x.k, 12), v: clip(x.v, 6000) }));
      if (!items.length) return res.status(400).json({ ok: false, error: 'no items' });
      const system = `You are the literary translator of "The KON Code", a book on worth, pressure and people.
Translate faithfully into ${langName}. Keep the calm, warm, precise voice. Keep markdown exactly: **bold**, *italic*, lines starting with "- " or "1. ", and blank lines between paragraphs.
Do not add, explain or summarise. Keep the names KON and Halqa. Return JSON only: {"items":[{"k":"...","v":"..."}]} with the same keys in the same order.`;
      const { text, model } = await run(system, JSON.stringify({ items }), 4000);
      const a = text.indexOf('{'), z = text.lastIndexOf('}');
      const j = JSON.parse(text.slice(a, z + 1));
      const out = (j.items || []).filter(x => items.some(i => i.k === x.k)).map(x => ({ k: x.k, v: clip(x.v, 8000) }));
      if (!out.length) throw new Error('empty');
      return res.status(200).json({ ok: true, model, ms: Date.now() - t0, items: out });
    }

    const q = clip(b.q, 600).trim();
    if (!q) return res.status(400).json({ ok: false, error: 'no question' });
    const ctx = (b.ctx || []).slice(0, 8).map(c => ({ id: clip(c.id, 40), chapter: clip(c.chapter, 120), stone: clip(c.stone, 60), title: clip(c.title, 160), text: clip(c.text, 2000) }));
    const langName = clip(b.langName, 40) || 'Arabic';
    const role = clip(b.role, 40);
    const history = (b.history || []).slice(-5).map(m => `${m.r === 'q' ? 'Reader' : 'Book'}: ${clip(m.x, 600)}`).join('\n');
    const system = `You are the voice of "The KON Code" («شيفرة كُن»), KON Unlimited's book on worth, pressure and people. Each chapter is a rare stone.
Answer ONLY from the passages provided. If they do not cover the question, say so in one sentence and point to the closest passage.
Write in ${langName}${langName === 'Arabic' ? ': formal yet friendly Modern Standard Arabic, simple enough for a board chairman, no dialect, no diacritics' : ''}.
Be concrete and short: at most 170 words. Open with the direct answer, then one or two steps the reader can take today${role ? `, applied to a reader who works in ${role}` : ''}.
Never invent facts, numbers, studies or client stories that are not in the passages. Never promise results.
After the answer, on the last line, write CITES: followed by the ids of the passages you actually used, comma separated (max 3).`;
    const prompt = `Passages:\n${ctx.map(c => `[${c.id}] ${c.chapter} · ${c.stone} · ${c.title}\n${c.text}`).join('\n\n')}\n\n${history ? 'Conversation so far:\n' + history + '\n\n' : ''}Reader's question: ${q}`;
    const { text, model } = await run(system, prompt, 700);
    const m = text.match(/CITES:\s*(.*)$/m);
    const cites = m ? m[1].split(/[,\s]+/).map(s => s.replace(/[\[\]]/g, '').trim()).filter(id => ctx.some(c => c.id === id)) : [];
    const answer = text.replace(/\n?CITES:.*$/m, '').trim();
    return res.status(200).json({ ok: true, model, ms: Date.now() - t0, answer, cites });
  } catch (e) {
    return res.status(200).json({ ok: false, error: String(e && e.message || e).slice(0, 700), ms: Date.now() - t0 });
  }
}
