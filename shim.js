/* KON team site runtime: gives each page the same claude.use() API it has inside Claude artifacts.
   db -> /api/db (shared team data, per page), sample -> /api/sample (Claude via Vercel AI Gateway), downloads -> browser download.
   Anything else (connectors, rooms...) resolves null, exactly like an artifact opened where a capability is not available. */
(function () {
  const H = window.KON_HUB || {}, NS = H.ns || 'site', TEAM = !!H.team, PUB = !!H.pubdb
  const later = v => new Promise(r => setTimeout(() => r(v), 0))
  const clone = v => v == null ? v : JSON.parse(JSON.stringify(v))
  const err = (code, message) => Object.assign(new Error(message || code), { code })
  async function api(method, q, payload) {
    const r = await fetch('/api/db' + (q ? '?' + new URLSearchParams(q) : ''), method === 'GET' ? { cache: 'no-store' } :
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    if (r.status === 401) throw err('not_granted', 'sign in again')
    if (!r.ok) throw err('unavailable', 'db ' + r.status)
    return r.json()
  }
  /* ---------- db ---------- */
  const norm = p => String(p).split('/').filter(Boolean).join('/')
  const C = {}, D = {}, subs = new Set()
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
  function docSnap(path, rec) {
    const id = path.split('/').pop(), d = rec && rec.exists ? rec.data : undefined
    return { id, exists: !!(rec && rec.exists), data: () => clone(d), get: f => d == null ? undefined : f.split('.').reduce((o, k) => o == null ? o : o[k], d), ref: docRef(path) }
  }
  const OPS = {
    '==': (a, b) => JSON.stringify(a) === JSON.stringify(b), '!=': (a, b) => JSON.stringify(a) !== JSON.stringify(b),
    '<': (a, b) => a < b, '<=': (a, b) => a <= b, '>': (a, b) => a > b, '>=': (a, b) => a >= b,
    'in': (a, b) => Array.isArray(b) && b.some(x => OPS['=='](a, x)), 'not-in': (a, b) => Array.isArray(b) && !b.some(x => OPS['=='](a, x)),
    'array-contains': (a, b) => Array.isArray(a) && a.some(x => OPS['=='](x, b)), 'array-contains-any': (a, b) => Array.isArray(a) && Array.isArray(b) && a.some(x => b.some(y => OPS['=='](x, y)))
  }
  const field = (o, f) => f.split('.').reduce((x, k) => x == null ? x : x[k], o)
  function querySnap(path, mods) {
    let docs = (C[path] || []).map(d => docSnap(path + '/' + d.id, { exists: true, data: d.data }))
    for (const [f, op, v] of mods.where) docs = docs.filter(d => (OPS[op] || (() => true))(field(d.data(), f), v))
    for (const [f, dir] of [...mods.order].reverse()) docs = [...docs].sort((a, b) => { const x = field(a.data(), f), y = field(b.data(), f); return (x == null ? -1 : y == null ? 1 : x < y ? -1 : x > y ? 1 : 0) * (dir === 'desc' ? -1 : 1) })
    if (mods.limit) docs = docs.slice(0, mods.limit)
    return { docs, size: docs.length, empty: !docs.length, forEach: fn => docs.forEach(fn), docChanges: () => docs.map(doc => ({ type: 'added', doc })) }
  }
  async function pullCol(path) { const j = await api('GET', { ns: NS, path }); C[path] = j.docs || []; for (const d of C[path]) D[path + '/' + d.id] = { exists: true, data: d.data } }
  async function pullDoc(path) { const j = await api('GET', { ns: NS, path }); D[path] = { exists: !!j.exists, data: j.data } }
  function emit() { subs.forEach(s => { try { s.fire() } catch (e) { console.error(e) } }) }
  function local(path, op, data) {
    const prev = D[path] && D[path].exists ? D[path].data : null
    let next = data
    if (op === 'delete') next = null
    else if (op === 'update' || op === 'merge') { next = clone(prev) || {}; for (const [f, v] of Object.entries(data)) { const ks = f.split('.'); let o = next; for (let i = 0; i < ks.length - 1; i++) o = (o[ks[i]] = (o[ks[i]] && typeof o[ks[i]] === 'object') ? o[ks[i]] : {}); if (v && v.__op === 'delete') delete o[ks.at(-1)]; else o[ks.at(-1)] = v } }
    D[path] = next ? { exists: true, data: clone(next) } : { exists: false }
    const col = path.split('/').slice(0, -1).join('/'), id = path.split('/').pop()
    if (C[col]) { C[col] = C[col].filter(d => d.id !== id); if (next) C[col].push({ id, data: clone(next), t: Date.now() }) }
    emit()
  }
  let chain = Promise.resolve()
  function write(path, op, data) {
    if (op !== 'delete' && (!data || typeof data !== 'object')) return Promise.reject(err('invalid', 'data must be an object'))
    data = clone(data); local(path, op, data)
    const p = chain.then(() => api('POST', null, { ns: NS, path, op, data }))
    chain = p.catch(() => {})
    return p.then(() => undefined, e => { pullDoc(path).then(emit, () => {}); throw e })
  }
  function listen(read, pull, cb, onErr) {
    let alive = true, last = null
    const s = { fire() { if (!alive) return; const v = read(); const k = JSON.stringify(v, (key, x) => typeof x === 'function' ? undefined : x) + JSON.stringify(v.docs ? v.docs.map(d => d.data()) : v.data && v.data()); if (k !== last) { last = k; cb(v) } } }
    subs.add(s)
    const tick = () => pull().then(() => s.fire(), e => onErr && onErr(e))
    tick()
    const t = setInterval(() => { if (!document.hidden) tick() }, TEAM ? 15000 : 60000)
    const vis = () => { if (!document.hidden) tick() }
    document.addEventListener('visibilitychange', vis)
    return () => { alive = false; subs.delete(s); clearInterval(t); document.removeEventListener('visibilitychange', vis) }
  }
  function docRef(path) {
    path = norm(path)
    return {
      id: path.split('/').pop(), path,
      get: async () => { await pullDoc(path); return docSnap(path, D[path]) },
      set: (d, o) => write(path, o && o.merge ? 'merge' : 'set', d),
      update: d => write(path, 'update', d),
      delete: () => write(path, 'delete'),
      onSnapshot: (cb, e) => listen(() => docSnap(path, D[path]), () => pullDoc(path), cb, e),
      collection: c => colRef(path + '/' + c)
    }
  }
  function colRef(path, mods = { where: [], order: [], limit: 0 }) {
    path = norm(path)
    const q = {
      id: path.split('/').pop(), path,
      where: (f, op, v) => colRef(path, { ...mods, where: [...mods.where, [f, op, v]] }),
      orderBy: (f, dir = 'asc') => colRef(path, { ...mods, order: [...mods.order, [f, dir]] }),
      limit: n => colRef(path, { ...mods, limit: n }),
      get: async () => { await pullCol(path); return querySnap(path, mods) },
      onSnapshot: (cb, e) => listen(() => querySnap(path, mods), () => pullCol(path), cb, e),
      doc: id => docRef(path + '/' + (id || newId())),
      add: async d => { const id = newId(); await write(path + '/' + id, 'set', d); return docRef(path + '/' + id) }
    }
    return q
  }
  const db = Object.freeze({ doc: docRef, collection: p => colRef(p), deleteField: () => ({ __op: 'delete' }) })
  /* ---------- sample (Claude) ---------- */
  let LIM = null
  const toURL = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b) })
  async function ask(input, o = {}, json) {
    const images = []
    for (const b of (o.images || [])) images.push(typeof b === 'string' ? b : await toURL(b))
    const r = await fetch('/api/sample', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: o.signal, body: JSON.stringify({ input, images, tier: o.modelTier, json }) })
    const j = await r.json().catch(() => ({}))
    if (!r.ok) throw err(j.code || 'unavailable', j.message)
    if (o.onText) try { o.onText({ text: j.text, delta: j.text }) } catch (e) {}
    return j
  }
  function parseJSON(t) {
    t = String(t || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '')
    try { return JSON.parse(t) } catch {}
    const a = Math.min(...['{', '['].map(c => { const i = t.indexOf(c); return i < 0 ? Infinity : i }))
    const b = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'))
    if (a < b) try { return JSON.parse(t.slice(a, b + 1)) } catch {}
    throw err('invalid_json', 'Claude did not answer with JSON')
  }
  const sample = Object.assign((input, o) => ask(input, o, false).then(j => ({ text: j.text, truncated: !!j.truncated, modelApplied: j.modelApplied })), {
    json: (input, o) => ask(input, o, true).then(j => parseJSON(j.text)),
    limits: async () => LIM || { images: true, maxImageBytes: 2400000 }
  })
  /* ---------- downloads ---------- */
  const downloads = Object.freeze({
    save: async ({ filename, data, type }) => {
      const blob = data instanceof Blob ? data : new Blob([data], { type: type || 'application/octet-stream' })
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: filename || 'download' })
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000)
      return { ok: true }
    }
  })
  /* ---------- user ---------- */
  const uid = () => { let v = localStorage.getItem('kon_uid'); if (!v) { v = 'u' + newId(); localStorage.setItem('kon_uid', v) } return v }
  const user = Object.freeze({ id: async () => uid(), name: async () => localStorage.getItem('kon_name') || 'فريق كُن' })
  const memo = {}
  function use(name) {
    if (memo[name]) return memo[name]
    let v = null
    if (name === 'downloads') v = later(downloads)
    else if (name === 'user') v = later(user)
    else if (name === 'db') v = later(TEAM || PUB ? db : null)
    else if (name === 'sample') v = TEAM ? fetch('/api/sample', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (!j || !j.ok) return null; LIM = { images: true, maxImageBytes: j.maxImageBytes }; return sample }).catch(() => null) : later(null)
    else v = later(null)
    return (memo[name] = v)
  }
  window.claude = Object.freeze({ use })
})();
