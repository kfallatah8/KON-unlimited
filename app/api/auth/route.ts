import { checkCode, setSession } from "@/lib/auth";

export async function POST(req: Request) {
  const { code } = await req.json().catch(() => ({ code: "" }));
  await new Promise((r) => setTimeout(r, 400));
  if (!checkCode(String(code || "").trim())) return Response.json({ ok: false }, { status: 401 });
  await setSession();
  return Response.json({ ok: true });
}
