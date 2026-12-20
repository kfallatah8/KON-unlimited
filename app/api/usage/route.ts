import { isAuthed, deny } from "@/lib/auth";
import { spentToday } from "@/lib/ledger";

export async function GET() {
  if (!(await isAuthed())) return deny();
  const spent = await spentToday();
  return Response.json({ spentUsd: spent, capUsd: Number(process.env.DAILY_USD_CAP || 40) });
}
