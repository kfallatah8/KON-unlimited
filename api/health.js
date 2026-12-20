import { json } from './_lib/util.js';
export default function handler(req, res) {
  json(res, 200, { ok: true, env: process.env.VERCEL_ENV || 'dev', store: !!process.env.BLOB_READ_WRITE_TOKEN, admin: !!process.env.ADMIN_KEY, ntfy: !!process.env.NTFY_TOPIC });
}
