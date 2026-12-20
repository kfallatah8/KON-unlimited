import { put } from "@vercel/blob";
import { isAuthed, deny } from "@/lib/auth";

// Accepts one compressed image or PDF (client compresses to stay under 4 MB).
export async function POST(req: Request) {
  if (!(await isAuthed())) return deny();
  const form = await req.formData();
  const f = form.get("file");
  if (!(f instanceof File)) return Response.json({ error: "ما وصل ملف" }, { status: 400 });
  const okType = /^image\/(png|jpe?g|webp)$/.test(f.type) || f.type === "application/pdf";
  if (!okType) return Response.json({ error: "الصيغ المقبولة صور أو PDF" }, { status: 400 });
  if (f.size > 4_200_000) return Response.json({ error: "الملف أكبر من 4MB" }, { status: 413 });
  const ext = f.type === "application/pdf" ? "pdf" : f.type.split("/")[1].replace("jpeg", "jpg");
  const blob = await put(`inputs/${new Date().toISOString().slice(0, 10)}/in.${ext}`, f, {
    access: "public", addRandomSuffix: true, contentType: f.type,
  });
  return Response.json({ url: blob.url, type: f.type });
}
