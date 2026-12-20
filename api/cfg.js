import { cfgFor } from './_lib/cfg.js';
import { json } from './_lib/util.js';
export default function handler(req, res) {
  const url = new URL(req.url, 'http://x');
  json(res, 200, cfgFor(url.searchParams.get('slug')));
}
