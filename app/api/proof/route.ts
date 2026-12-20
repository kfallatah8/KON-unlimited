import { isAuthed, deny } from "@/lib/auth";
import { record } from "@/lib/ledger";
import { BLOB_HOST, newId, previewStill, saveProof, readProof, flag, publicView, type ProofItem } from "@/lib/proof";

export const maxDuration = 120;

/** Create a proof page from studio outputs (team only). */
export async function POST(req: Request) {
  if (!(await isAuthed())) return deny();
  const b = await req.json();
  const raw: { kind: string; url: string; title?: string }[] = (b.items || []).filter((x: any) => BLOB_HOST.test(x?.url || "")).slice(0, 24);
  if (!raw.length) return Response.json({ error: "ما فيه مخرجات تنعرض" }, { status: 400 });
  const mode = b.mode === "gift" ? "gift" : "paid";
  const id = newId();
  const items: ProofItem[] = await Promise.all(raw.map(async (x, i) => {
    const kind = x.kind === "video" ? "video" : "still";
    // gift: no watermark. paid stills: server-side watermarked preview. videos: overlay on the page (phase 2: server-side video watermark)
    const preview = mode === "paid" && kind === "still" ? await previewStill(x.url, id) : x.url;
    return { i, kind, title: String(x.title || "").slice(0, 80), preview, original: x.url };
  }));
  await saveProof({
    id, brand: String(b.brand || "").slice(0, 60), mode, note: String(b.note || "").slice(0, 400),
    whatsapp: String(b.whatsapp || "").replace(/[^\d]/g, "").slice(0, 15), createdAt: new Date().toISOString(), items,
  });
  if (mode === "gift") await record("gift-proof", 0, { brand: b.brand, items: items.length });
  return Response.json({ id, path: `/p/${id}` });
}

/** like (public) or paid unlock (team only). */
export async function PATCH(req: Request) {
  const b = await req.json();
  const id = String(b.id || ""), i = Number(b.i);
  const s = await readProof(id);
  if (!s || !s.items.some((x) => x.i === i)) return Response.json({ error: "not found" }, { status: 404 });
  if (b.action === "like") await flag(id, "like", i, !!b.on);
  else if (b.action === "paid") { if (!(await isAuthed())) return deny(); await flag(id, "paid", i, !!b.on); }
  else return Response.json({ error: "bad action" }, { status: 400 });
  const next = await readProof(id);
  return Response.json(publicView(next!));
}
