// Lafta AI matcher: reranks the shortlist the browser scored, writes reasons and a card message in Arabic.
// Auth is the deployment's OIDC token through Vercel AI Gateway (no key stored). The browser keeps a full
// deterministic fallback, so a slow or failed model call never blocks a result.
import { generateText } from 'ai';

const MODELS = (process.env.LAFTA_MODELS || 'zai/glm-5.3,moonshotai/kimi-k3').split(',');
const clip = (s, n) => String(s || '').slice(0, n);

function extractJson(text) {
  const a = text.indexOf('{'); const b = text.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('no json');
  return JSON.parse(text.slice(a, b + 1));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const t0 = Date.now();
  let body = req.body;
  try { if (typeof body === 'string') body = JSON.parse(body); } catch { return res.status(400).json({ error: 'bad json' }); }
  const p = body && body.profile; const cands = (body && body.candidates || []).slice(0, 10);
  if (!p || !cands.length) return res.status(400).json({ error: 'missing profile or candidates' });

  const ids = new Set(cands.map(c => c.id));
  const profile = {
    name: clip(p.name, 40), relation: clip(p.relation, 40), gender: clip(p.gender, 6), age: clip(p.age, 20),
    occasion: clip(p.occasion, 40), budget: clip(p.budget, 40), choices: (p.choices || []).slice(0, 10).map(x => clip(x, 40)),
    traits: (p.traits || []).slice(0, 6).map(x => clip(x, 40)), loves: clip(p.loves, 60), avoid: (p.avoid || []).slice(0, 7).map(x => clip(x, 30)),
    note: clip(p.note, 280), surprise: clip(p.surprise, 40), giver: clip(p.giver, 40)
  };
  const list = cands.map(c => `- id=${clip(c.id, 20)} | ${clip(c.name, 80)} | ${clip(c.cat, 20)} | ${Number(c.price) || 0} ريال | ${clip(c.d, 200)}`).join('\n');

  const system = `أنت خبير سعودي في اختيار الهدايا وعلم النفس الاستهلاكي تعمل في منصة لفتة
تختار من قائمة المرشحين فقط ولا تخترع منتجات
اكتب بالعربية الفصحى البسيطة الودودة كما يكتب صديق راق
لا تستخدم الفواصل ولا النقاط في الجمل ولا اللهجة العامية ولا التشكيل ولا الرموز التعبيرية
اربط كل سبب بشيء قاله المستخدم عن الشخص ولا تكرر نفس الفكرة
إذا ذكر المستخدم ملاحظة أو شكوى فاقرأ ما خلفها كحاجة حقيقية واستخدمها في الترتيب
لا تنقل كلام المستخدم حرفيا بل أعد صياغته بعربية فصحى بسيطة واكتب الأسماء الأجنبية بالعربية
كل سبب جملة قصيرة لا تزيد عن ثماني كلمات
احترم الميزانية وما يجب تجنبه وطبيعة العلاقة`;

  const prompt = `معلومات عن الشخص الذي ستهدى إليه الهدية
${JSON.stringify(profile, null, 0)}

المرشحون
${list}

أعد JSON فقط بهذا الشكل
{"persona":"وصف قصير جدا لشخصيته في أربع كلمات","picks":[{"id":"...","fit":0-100,"reasons":["سبب","سبب","سبب"]}],"card":{"warm":"رسالة بطاقة دافئة سطران","light":"رسالة مرحة سطر","formal":"رسالة رسمية راقية سطر"},"tip":"نصيحة واحدة في التقديم"}
اختر ثلاثة بالضبط مرتبة من الأنسب وكل سبب أقل من ١٢ كلمة واذكر اسمه إن وجد`;

  let lastErr = null;
  for (const model of MODELS) {
    try {
      const { text } = await generateText({ model: model.trim(), system, prompt, temperature: 0.6, maxOutputTokens: 900, abortSignal: AbortSignal.timeout(22000) });
      const j = extractJson(text);
      const picks = (j.picks || []).filter(x => ids.has(x.id)).slice(0, 3).map(x => ({
        id: x.id, fit: Math.max(50, Math.min(99, parseInt(x.fit, 10) || 80)),
        reasons: (x.reasons || []).slice(0, 3).map(r => clip(r, 120).replace(/[.,،]/g, ' ').trim()).filter(Boolean)
      }));
      if (picks.length < 2) throw new Error('too few picks');
      const clean = s => clip(s, 260).replace(/[.,،]/g, ' ').replace(/\s+/g, ' ').trim();
      return res.status(200).json({
        ok: true, model, ms: Date.now() - t0, persona: clean(j.persona),
        picks, card: { warm: clean(j.card && j.card.warm), light: clean(j.card && j.card.light), formal: clean(j.card && j.card.formal) }, tip: clean(j.tip)
      });
    } catch (e) { lastErr = String(e && e.message || e).slice(0, 200); }
  }
  return res.status(200).json({ ok: false, error: lastErr, ms: Date.now() - t0 });
}
