// Shared academy profiles: report (public by link) + full state (needs the restore key). Private Vercel Blob.
import { put, get } from '@vercel/blob';

const ROOT = 'academy/prod/';
const ID = /^[A-Z0-9]{6,12}$/;
const OK_HOSTS = ['kon-academy.vercel.app', 'kon-playbook.vercel.app'];

async function readJSON(path){
  try{ const r = await get(path, { access:'private', useCache:false }); if(!r) return null; return JSON.parse(await new Response(r.stream).text()) }
  catch(e){ return null }
}
const write = (path, obj) => put(path, JSON.stringify(obj), { access:'private', contentType:'application/json', addRandomSuffix:false, allowOverwrite:true });

function originOK(req){
  const o = req.headers.origin || req.headers.referer || '';
  if(!o) return false;
  try{ const h = new URL(o).hostname; return OK_HOSTS.includes(h) || /^kon-academy-[a-z0-9-]+\.vercel\.app$/.test(h) }catch(e){ return false }
}
async function body(req){
  if(req.body && typeof req.body === 'object') return req.body;
  let s = ''; for await (const c of req){ s += c; if(s.length > 400000) throw new Error('big') } return JSON.parse(s || '{}');
}

export default async function handler(req, res){
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  const send = (code, obj) => { res.statusCode = code; res.setHeader('Content-Type','application/json; charset=utf-8'); res.end(JSON.stringify(obj)) };
  try{
    const q = new URL(req.url, 'http://x').searchParams;
    if(req.method === 'GET'){
      if(q.get('list')){ const idx = await readJSON(ROOT+'index.json') || {}; return send(200, { list: idx }) }
      const id = (q.get('id')||'').toUpperCase(); if(!ID.test(id)) return send(400, { error:'id' });
      const p = await readJSON(ROOT+'p/'+id+'.json'); if(!p || p.removed) return send(404, { error:'notfound' });
      if(q.get('k')){ if(q.get('k').toUpperCase() !== p.k) return send(403, { error:'key' }); return send(200, { report:p.report, state:p.state, savedAt:p.savedAt }) }
      return send(200, { report:p.report, savedAt:p.savedAt });
    }
    if(req.method === 'POST'){
      if(!originOK(req)) return send(403, { error:'origin' });
      const b = await body(req);
      const id = String(b.id||'').toUpperCase(), k = String(b.k||'').toUpperCase();
      if(!ID.test(id) || !/^[A-Z0-9]{6,12}$/.test(k)) return send(400, { error:'bad' });
      const prev = await readJSON(ROOT+'p/'+id+'.json');
      if(prev && prev.k !== k) return send(403, { error:'key' });
      if(b.remove){ // owner removes their profile from the team list
        if(!prev) return send(404, { error:'notfound' });
        await write(ROOT+'p/'+id+'.json', { k, removed:true, savedAt:Date.now() });
        const idx = await readJSON(ROOT+'index.json') || {}; delete idx[id]; await write(ROOT+'index.json', idx);
        return send(200, { ok:true });
      }
      if(!b.report || !b.state) return send(400, { error:'bad' });
      const savedAt = Date.now(), R = b.report;
      await write(ROOT+'p/'+id+'.json', { k, report:R, state:b.state, savedAt });
      const idx = await readJSON(ROOT+'index.json') || {};
      idx[id] = { name:String(R.name||'').slice(0,60), role:String(R.role||'').slice(0,80), level:R.level, levelId:R.levelId, xp:+R.xp||0,
        ready: R.exam ? +R.exam.ready : null, done:+R.done||0, total:+R.total||0, savedAt };
      await write(ROOT+'index.json', idx);
      return send(200, { ok:true, savedAt });
    }
    send(405, { error:'method' });
  }catch(e){ send(500, { error:'server' }) }
}
