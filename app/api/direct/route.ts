import { generateText, Output } from "ai";
import { isAuthed, deny } from "@/lib/auth";
import { guard, record, friendly } from "@/lib/ledger";
import { BriefSchema, DIRECTOR_SYSTEM, directorPrompt, BRIEF_USD, SECTORS, GOALS, type Sector, type Goal } from "@/lib/doctrine";

export const maxDuration = 300;
const BLOB_HOST = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\//i;

export async function POST(req: Request) {
  if (!(await isAuthed())) return deny();
  const b = await req.json();
  const product: string[] = (b.product || []).filter((u: string) => BLOB_HOST.test(u)).slice(0, 4);
  const brand: { url: string; type: string }[] = (b.brand || []).filter((x: { url: string }) => BLOB_HOST.test(x.url)).slice(0, 4);
  if (!product.length) return Response.json({ error: "ارفع صورة المنتج أولا" }, { status: 400 });
  const sector = (b.sector in SECTORS ? b.sector : "other") as Sector;
  const goal = (b.goal in GOALS ? b.goal : "launch") as Goal;

  const blocked = await guard(BRIEF_USD);
  if (blocked) return blocked;

  const content: any[] = [];
  product.forEach((u, i) => content.push({ type: "text", text: `PRODUCT PHOTO ${i + 1}:` }, { type: "file", data: new URL(u), mediaType: "image" }));
  brand.forEach((x, i) => {
    content.push({ type: "text", text: `BRAND FILE ${i + 1}:` });
    if (x.type === "application/pdf") content.push({ type: "file", data: new URL(x.url), mediaType: "application/pdf" });
    else content.push({ type: "file", data: new URL(x.url), mediaType: "image" });
  });
  content.push({
    type: "text",
    text: directorPrompt({
      sector, goal, brandName: b.brandName, notes: b.notes, audience: b.audience, season: b.season,
      hasBrandFiles: brand.length > 0 || !!b.brandText,
    }) + (b.brandText ? `\n\nBRAND KIT ON FILE (from the agency system):\n${String(b.brandText).slice(0, 3000)}` : ""),
  });

  try {
    const r = await generateText({
      model: "anthropic/claude-opus-5.5",
      system: DIRECTOR_SYSTEM,
      messages: [{ role: "user", content }],
      output: Output.object({ schema: BriefSchema }),
      maxOutputTokens: 16000,
    });
    const u = r.usage;
    const usd = ((u.inputTokens || 0) * 4 + (u.outputTokens || 0) * 20) / 1e6;
    await record("brief", usd, { sector, goal });
    return Response.json({ brief: r.output, usd });
  } catch (e: any) {
    console.error("direct failed", e?.message);
    return Response.json(friendly(e, "تعذر قراءة المنتج الآن. جرب صورة أوضح أو أعد المحاولة"), { status: 502 });
  }
}
