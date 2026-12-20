import { list, put } from "@vercel/blob";

// Spend ledger: one tiny blob per billable call, cost encoded in the name.
// Lets us enforce a daily USD cap and show real spend without a database.
const day = () => new Date().toISOString().slice(0, 10);

export async function spentToday(): Promise<number> {
  let cursor: string | undefined, total = 0;
  do {
    const r = await list({ prefix: `ledger/${day()}/`, cursor, limit: 1000 });
    for (const b of r.blobs) {
      const m = b.pathname.match(/-(\d+)c-/);
      if (m) total += Number(m[1]) / 100;
    }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return total;
}

export async function guard(estimateUsd: number) {
  const cap = Number(process.env.DAILY_USD_CAP || 40);
  const spent = await spentToday();
  if (spent + estimateUsd > cap) {
    return Response.json(
      { error: `وصلنا سقف الصرف اليومي (${cap}$). المصروف اليوم ${spent.toFixed(2)}$`, code: "cap" },
      { status: 429 },
    );
  }
  return null;
}

export async function record(kind: string, usd: number, meta: Record<string, unknown> = {}) {
  const cents = Math.max(1, Math.round(usd * 100));
  const name = `ledger/${day()}/${Date.now()}-${kind}-${cents}c-.json`;
  await put(name, JSON.stringify({ kind, usd, at: new Date().toISOString(), ...meta }), {
    access: "public", addRandomSuffix: true, contentType: "application/json",
  });
}

export function friendly(e: unknown, fallback: string) {
  const m = String((e as any)?.message || e || "");
  if (/credit|Token Pass|insufficient|balance|402/i.test(m)) return { error: "رصيد التوليد في Vercel AI Gateway انتهى. اشحن الرصيد ثم أعد المحاولة", code: "credit" };
  return { error: fallback };
}
