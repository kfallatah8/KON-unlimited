import { after } from "next/server";
import { list, put } from "@vercel/blob";
import { checkKey } from "@/lib/auth";

/* End-to-end check of the whole engine on a real request path, for operators and the Aura integration.
   GET ?key=ENGINE_KEY&sector=jewelry  -> starts, returns { id }
   GET ?key=ENGINE_KEY&id=...           -> progress log + outputs */
export const maxDuration = 800;

const SAMPLES: Record<string, { prompt: string; brand: string; notes: string }> = {
  jewelry: {
    prompt: "Professional e-commerce product photo of a single pair of fine jewellery drop earrings: 18k yellow gold, each earring has a small round brilliant diamond stud at the top and a pear-shaped emerald (about 8mm) hanging below in a thin gold bezel, lying flat side by side on a seamless warm off-white background, soft even light, sharp macro detail, realistic metal reflections, no text, no props, no hands.",
    brand: "LAYAN", notes: "حلق ذهب أصفر عيار 18 بزمرد. مجموعة شبكة جديدة تنزل قبل موسم الأعراس",
  },
  perfume: {
    prompt: "Studio product photo of a luxury perfume bottle, heavy faceted clear glass with deep amber liquid, black lacquered cap with a thin brass ring, small engraved brass plate reading AMBAR on the front, on a seamless warm grey background, soft light, no other text.",
    brand: "AMBAR", notes: "عود كمبودي وورد طائفي. الإطلاق الخميس القادم",
  },
};

async function log(id: string, n: number, step: string, data: Record<string, unknown> = {}) {
  await put(`tests/${id}/${String(n).padStart(2, "0")}-${step}.json`, JSON.stringify({ step, at: new Date().toISOString(), ...data }), {
    access: "public", addRandomSuffix: true, contentType: "application/json",
  });
}

export async function GET(req: Request) {
  const u = new URL(req.url);
  if (!checkKey(u.searchParams.get("key"))) return Response.json({ error: "unauthorized" }, { status: 401 });
  const read = u.searchParams.get("id");
  if (read) {
    if (!/^[a-z0-9]{6,20}$/.test(read)) return Response.json({ error: "bad id" }, { status: 400 });
    const r = await list({ prefix: `tests/${read}/` });
    const steps = await Promise.all(r.blobs.sort((a, b) => a.pathname.localeCompare(b.pathname)).map(async (b) => (await fetch(b.url, { cache: "no-store" })).json()));
    return Response.json({ id: read, steps });
  }
  // proof-only check (no AI spend): builds a proof page from an existing output
  const only = u.searchParams.get("proof");
  if (only && /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\//i.test(only)) {
    const r = await fetch(u.origin + "/api/proof", { method: "POST", headers: { "content-type": "application/json", "x-marsam-key": process.env.ENGINE_KEY || "" },
      body: JSON.stringify({ items: [{ kind: "still", url: only, title: "لقطة تجريبية" }], mode: u.searchParams.get("mode") === "gift" ? "gift" : "paid", brand: "AMBAR", note: "نسخة تجريبية من مرسم كُن" }) });
    const j = await r.json().catch(() => ({}));
    return Response.json(r.ok ? { url: u.origin + j.path } : { error: j.error || r.status }, { status: r.ok ? 200 : 502 });
  }
  const sector = u.searchParams.get("sector") === "perfume" ? "perfume" : "jewelry";
  const goal = u.searchParams.get("goal") || "launch";
  const video = u.searchParams.get("video") !== "0";
  const S = SAMPLES[sector];
  const id = Math.random().toString(36).slice(2, 12);
  const H = { "content-type": "application/json", "x-marsam-key": process.env.ENGINE_KEY || "" };
  const call = async (path: string, body: unknown) => {
    const r = await fetch(u.origin + path, { method: "POST", headers: H, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`${path} ${r.status} ${j.error || ""}`);
    return j;
  };

  after(async () => {
    let n = 0;
    try {
      const t0 = Date.now();
      const sample = await call("/api/still", { sample: S.prompt });
      await log(id, ++n, "sample", { url: sample.url, ms: Date.now() - t0 });
      const t1 = Date.now();
      const d = await call("/api/direct", { product: [sample.url], sector, goal, brandName: S.brand, notes: S.notes });
      const b = d.brief, ci = b.recommended ?? 0, c = b.concepts[ci];
      await log(id, ++n, "brief", { ms: Date.now() - t1, usd: d.usd, product: b.product, concepts: b.concepts.map((x: any) => ({ name: x.name_ar, idea: x.idea_ar, mech: x.mechanism_ar, headline: x.headline_ar, caption: x.caption_ar })), recommended: ci, why: b.recommended_why_ar });
      const wear = b.product.piece_type && b.product.piece_type !== "not_jewelry" ? `${b.product.piece_type}: ${b.product.wear_rule_en}` : "";
      const t2 = Date.now();
      const stills = await Promise.all(c.shots.map((s: any) => call("/api/still", {
        refs: [sample.url], shot: s, aspect: s.aspect, size: "2K", lock: b.product.visual_lock_en, wear, world: c.world_en, palette: b.brand.palette.map((p: any) => p.hex),
      }).then((j) => ({ title: s.title, aspect: s.aspect, url: j.url, engine: j.engine, prompt: s.still_prompt })).catch((e) => ({ title: s.title, error: String(e.message) }))));
      await log(id, ++n, "stills", { ms: Date.now() - t2, stills });
      const ok = stills.filter((x: any) => x.url);
      let vid: any = null;
      if (video && ok.length) {
        const s0 = c.shots[stills.indexOf(ok[0])];
        const v = await call("/api/video", { image: ok[0].url, shot: s0, aspect: s0.aspect, tier: "draft", lock: b.product.visual_lock_en, wear });
        await log(id, ++n, "video-started", { job: v.id });
        const t3 = Date.now();
        while (Date.now() - t3 < 11 * 60e3) {
          await new Promise((r) => setTimeout(r, 8000));
          const r = await list({ prefix: `jobs/${v.id}/` });
          const done = r.blobs.find((x) => /\/(done|error)\.json$/.test(x.pathname));
          if (done) { vid = await (await fetch(done.url, { cache: "no-store" })).json(); break; }
        }
        await log(id, ++n, "video", { ms: Date.now() - t3, ...(vid || { state: "timeout" }) });
      }
      const items = [...ok.map((x: any) => ({ kind: "still", url: x.url, title: x.title })), ...(vid?.url ? [{ kind: "video", url: vid.url, title: "فيديو" }] : [])];
      if (items.length) {
        const p = await call("/api/proof", { items, mode: "paid", brand: S.brand, note: "نسخة تجريبية من مرسم كُن" });
        await log(id, ++n, "proof", { url: u.origin + p.path });
      }
      await log(id, ++n, "done", { totalMs: Date.now() - t0 });
    } catch (e: any) {
      await log(id, ++n, "error", { message: String(e?.message || e).slice(0, 400) });
    }
  });
  return Response.json({ id });
}
