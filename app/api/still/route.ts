import { generateText, generateImage } from "ai";
import { put } from "@vercel/blob";
import { isAuthed, deny } from "@/lib/auth";
import { guard, record, friendly } from "@/lib/ledger";
import { stillPrompt, STILL_TIERS, type StillTier } from "@/lib/doctrine";

export const maxDuration = 300;
const BLOB_HOST = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\//i;

async function viaNanoBananaPro(prompt: string, refs: string[], aspect: string, size: StillTier) {
  const r = await generateText({
    model: "google/gemini-3-pro-image",
    messages: [{
      role: "user",
      content: [
        ...refs.map((u) => ({ type: "file" as const, data: new URL(u), mediaType: "image" })),
        { type: "text" as const, text: prompt },
      ],
    }],
    providerOptions: {
      google: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: aspect, imageSize: size } },
    },
  });
  const f = r.files.find((x) => x.mediaType?.startsWith("image/"));
  if (!f) throw new Error("no image returned");
  return { bytes: f.uint8Array, type: f.mediaType };
}

async function viaGptImage(prompt: string, refs: string[], aspect: string) {
  const imgs = await Promise.all(refs.map(async (u) => new Uint8Array(await (await fetch(u)).arrayBuffer())));
  const size = aspect === "9:16" ? "1024x1536" : aspect === "16:9" ? "1536x1024" : aspect === "4:5" ? "1024x1536" : "1024x1024";
  const r = await generateImage({ model: "openai/gpt-image-2", prompt: { images: imgs, text: prompt }, size: size as `${number}x${number}` });
  return { bytes: r.image.uint8Array, type: r.image.mediaType || "image/png" };
}

export async function POST(req: Request) {
  if (!(await isAuthed())) return deny();
  const b = await req.json();
  const refs: string[] = (b.refs || []).filter((u: string) => BLOB_HOST.test(u)).slice(0, 3);
  // "sample" mode: no product photo yet, render a sample product from text (used for demos and new-product mockups)
  if (b.sample && typeof b.sample === "string") {
    const blocked0 = await guard(0.14);
    if (blocked0) return blocked0;
    let out0;
    try { out0 = await viaNanoBananaPro(String(b.sample).slice(0, 1500), [], "4:5", "2K"); }
    catch (e) { return Response.json(friendly(e, "تعذر تجهيز المنتج التجريبي"), { status: 502 }); }
    const bl = await put(`inputs/samples/sample.png`, Buffer.from(out0.bytes), { access: "public", addRandomSuffix: true, contentType: out0.type });
    await record("sample", 0.14);
    return Response.json({ url: bl.url });
  }
  if (!refs.length || !b.shot?.still_prompt) return Response.json({ error: "ناقص صورة المنتج أو اللقطة" }, { status: 400 });
  const size: StillTier = b.size === "4K" ? "4K" : "2K";
  const aspect = ["4:5", "9:16", "1:1", "16:9"].includes(b.aspect) ? b.aspect : "4:5";
  const est = STILL_TIERS[size].usd;
  const blocked = await guard(est);
  if (blocked) return blocked;

  const prompt = stillPrompt(String(b.lock || ""), String(b.world || ""), b.shot, b.palette, b.wear ? String(b.wear).slice(0, 600) : undefined);
  let out: { bytes: Uint8Array; type: string } | null = null, engine = "nano-banana-pro", lastErr: unknown;
  try {
    out = await viaNanoBananaPro(prompt, refs, aspect, size);
  } catch (e: any) {
    console.error("nano banana failed, falling back", e?.message);
    try { out = await viaGptImage(prompt, refs, aspect); engine = "gpt-image-2"; }
    catch (e2: any) { lastErr = e2; console.error("gpt-image failed", e2?.message); }
  }
  if (!out) return Response.json(friendly(lastErr, "تعذر إنتاج الصورة. أعد المحاولة"), { status: 502 });
  const ext = out.type.includes("png") ? "png" : out.type.includes("webp") ? "webp" : "jpg";
  const blob = await put(`stills/${new Date().toISOString().slice(0, 10)}/still.${ext}`, Buffer.from(out.bytes), {
    access: "public", addRandomSuffix: true, contentType: out.type,
  });
  await record("still", est, { engine, size });
  return Response.json({ url: blob.url, engine, usd: est });
}
