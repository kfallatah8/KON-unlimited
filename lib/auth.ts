import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "marsam_s";
const DAYS = 30;

function sign(payload: string) {
  return createHmac("sha256", process.env.SESSION_SECRET || "dev").update(payload).digest("hex");
}

export function makeToken() {
  const exp = Date.now() + DAYS * 864e5;
  const p = `v1.${exp}`;
  return `${p}.${sign(p)}`;
}

export function verifyToken(t?: string | null) {
  if (!t) return false;
  const i = t.lastIndexOf(".");
  if (i < 0) return false;
  const p = t.slice(0, i), s = t.slice(i + 1);
  const good = sign(p);
  if (s.length !== good.length || !timingSafeEqual(Buffer.from(s), Buffer.from(good))) return false;
  const exp = Number(p.split(".")[1]);
  return Number.isFinite(exp) && exp > Date.now();
}

export async function isAuthed() {
  const c = await cookies();
  return verifyToken(c.get(COOKIE)?.value);
}

export async function setSession() {
  const c = await cookies();
  c.set(COOKIE, makeToken(), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: DAYS * 86400 });
}

export function checkCode(code: string) {
  const want = process.env.ACCESS_CODE || "";
  if (!want || code.length !== want.length) return false;
  return timingSafeEqual(Buffer.from(code), Buffer.from(want));
}

export function deny() {
  return Response.json({ error: "انتهت الجلسة. ادخل الرمز من جديد" }, { status: 401 });
}
