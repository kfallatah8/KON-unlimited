import { list } from "@vercel/blob";
import { isAuthed, deny } from "@/lib/auth";

export async function GET(req: Request) {
  if (!(await isAuthed())) return deny();
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!/^[0-9a-f-]{36}$/.test(id)) return Response.json({ error: "bad id" }, { status: 400 });
  const r = await list({ prefix: `jobs/${id}/` });
  const names = r.blobs.map((b) => b.pathname.split("/").pop());
  const pick = ["done.json", "error.json", "running.json", "queued.json"].find((n) => names.includes(n));
  if (!pick) return Response.json({ state: "unknown" });
  const blob = r.blobs.find((b) => b.pathname.endsWith(pick))!;
  if (pick === "done.json" || pick === "error.json") {
    const data = await (await fetch(blob.url + "?v=" + Date.now(), { cache: "no-store" })).json();
    return Response.json(data);
  }
  return Response.json({ state: pick.replace(".json", "") });
}
