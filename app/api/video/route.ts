import { experimental_generateVideo as generateVideo } from "ai";
import { put } from "@vercel/blob";
import { after } from "next/server";
import { randomUUID } from "node:crypto";
import { isAuthed, deny } from "@/lib/auth";
import { guard, record } from "@/lib/ledger";
import { motionPrompt, VIDEO_TIERS, type VideoTier } from "@/lib/doctrine";

export const maxDuration = 800;
const BLOB_HOST = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\//i;

async function mark(id: string, state: string, data: Record<string, unknown> = {}) {
  await put(`jobs/${id}/${state}.json`, JSON.stringify({ id, state, at: new Date().toISOString(), ...data }), {
    access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json",
  });
}

export async function POST(req: Request) {
  if (!(await isAuthed())) return deny();
  const b = await req.json();
  if (!BLOB_HOST.test(b.image || "") || !b.shot?.motion_prompt) return Response.json({ error: "ناقص الإطار أو الحركة" }, { status: 400 });
  const tier: VideoTier = (b.tier in VIDEO_TIERS ? b.tier : "draft") as VideoTier;
  const t = VIDEO_TIERS[tier];
  const duration = tier === "motion" ? 10 : 8;
  const vertical = b.aspect === "9:16" || b.aspect === "4:5";
  const est = t.usdPerSec * duration;
  const blocked = await guard(est);
  if (blocked) return blocked;

  const id = randomUUID();
  await mark(id, "queued", { tier });
  const prompt = motionPrompt(String(b.lock || ""), b.shot, b.wear ? String(b.wear).slice(0, 600) : undefined);

  after(async () => {
    try {
      await mark(id, "running", { tier });
      const res = vertical
        ? (tier === "cinema" ? "2160x3840" : "1080x1920")
        : t.resolution;
      const { video } = await generateVideo({
        model: t.model,
        prompt: { image: b.image, text: prompt },
        aspectRatio: vertical ? "9:16" : "16:9",
        resolution: res as `${number}x${number}`,
        duration,
        generateAudio: t.audio,
        poll: { intervalMs: 5000, timeoutMs: 760000 },
      });
      const blob = await put(`videos/${new Date().toISOString().slice(0, 10)}/ad.mp4`, Buffer.from(video.uint8Array), {
        access: "public", addRandomSuffix: true, contentType: video.mediaType || "video/mp4",
      });
      await record("video", est, { tier, duration });
      await mark(id, "done", { url: blob.url, tier, usd: est });
    } catch (e: any) {
      console.error("video failed", tier, e?.message);
      await mark(id, "error", { message: /credit|Token Pass|balance/i.test(String(e?.message)) ? "رصيد التوليد انتهى" : String(e?.message || e).slice(0, 200) });
    }
  });
  return Response.json({ id, est });
}
