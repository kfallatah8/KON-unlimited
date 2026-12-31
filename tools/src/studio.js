// «عيان» studio
import { icon } from './icons.js';
import { qrDataUrl, qrSvg, qrCanvas } from './qr.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const root = $('#root');
const ORIGIN = location.origin;
const TYPE_NAME = { image: 'صورة تتحرك', place: 'ضعها في مكانك', face: 'جربها على وجهك' };
const KIND_NAME = { video: 'فيديو', model: 'مجسم', image: 'صورة', text: 'نص' };
const ACT_NAME = { whatsapp: 'واتساب', call: 'اتصال', link: 'رابط', map: 'خريطة', email: 'بريد', vcard: 'حفظ جهة الاتصال', lead: 'اترك رقمك', book: 'حجز موعد' };
const ANCHORS = { 168: 'بين العينين للنظارات', 10: 'الجبهة للقبعات والتيجان', 1: 'طرف الأنف', 152: 'الذقن', 234: 'الأذن اليمنى للأقراط', 454: 'الأذن اليسرى للأقراط' };

let S = { key: localStorage.getItem('ayan.key') || '', me: null, view: 'list', exp: null };

/* ---------- api ---------- */
async function api(path, body, method) {
  const r = await fetch('/api/' + path, { method: method || (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', 'x-ayan-key': S.key }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) { logout(); throw new Error(j.error || 'سجل الدخول'); }
  if (!r.ok) throw new Error(j.error || 'تعذر الطلب');
  return j;
}
function toast(msg, err) { const t = document.createElement('div'); t.className = 'toast' + (err ? ' err' : ''); t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 2800); }
const guard = fn => async (...a) => { try { return await fn(...a); } catch (e) { console.error(e); toast(e.message || 'حدث خطأ', true); } };

async function upload(file, kind, onProg) {
  const t = await api('upload', { kind, name: file.name || (kind + '.bin') });
  if (t.local) {
    const r = await fetch(`/api/local-upload?p=${encodeURIComponent(t.pathname)}`, { method: 'POST', headers: { 'x-ayan-key': S.key, 'content-type': file.type || 'application/octet-stream' }, body: file });
    const j = await r.json(); if (!r.ok) throw new Error(j.error); onProg?.(100); return j.url;
  }
  const { put } = await import('@vercel/blob/client');
  const type = file.type || ({ glb: 'model/gltf-binary', usdz: 'model/vnd.usdz+zip', mind: 'application/octet-stream' }[t.pathname.split('.').pop()] || 'application/octet-stream');
  const r = await put(t.pathname, file, { access: 'public', token: t.token, contentType: type, multipart: file.size > 8e6, onUploadProgress: p => onProg?.(p.percentage) });
  return r.url;
}
function pick(accept) {
  return new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => res(i.files[0] || null); i.click(); });
}

/* ---------- shell ---------- */
function logout() { localStorage.removeItem('ayan.key'); S.key = ''; S.me = null; render(); }
async function boot() {
  const hk = new URLSearchParams(location.hash.slice(1)).get('k');
  if (hk) { S.key = hk; localStorage.setItem('ayan.key', hk); history.replaceState(null, '', location.pathname); }
  if (S.key) { try { S.me = await api('me'); } catch { S.me = null; } }
  render();
}
function render() {
  if (!S.me) return renderLogin();
  root.innerHTML = `<div class="app"><aside class="side">
    <div class="logo"><b>عيان</b><small>من كُن</small></div>
    <button class="nav ${['list', 'edit', 'stats'].includes(S.view) ? 'on' : ''}" data-v="list">${icon('ar', 19)}<span>التجارب</span></button>
    <button class="nav ${S.view === 'brand' ? 'on' : ''}" data-v="brand">${icon('image', 19)}<span>الهوية</span></button>
    ${S.me.super ? `<button class="nav ${S.view === 'clients' ? 'on' : ''}" data-v="clients">${icon('users', 19)}<span>العملاء</span></button>` : ''}
    <a class="nav" href="/" target="_blank">${icon('eye', 19)}<span>صفحة المنصة</span></a>
    <div class="foot">${esc(S.me.ws.name)}<br><button id="out">تسجيل خروج</button></div>
  </aside><main id="main"></main></div>`;
  $$('.nav[data-v]').forEach(b => b.onclick = () => { S.view = b.dataset.v; render(); });
  $('#out').onclick = logout;
  const v = { list: viewList, edit: viewEdit, stats: viewStats, brand: viewBrand, clients: viewClients }[S.view] || viewList;
  guard(v)($('#main'));
}
function renderLogin() {
  root.innerHTML = `<div class="login"><form><div class="logo" style="margin:0"><b>عيان</b><small>استوديو الواقع المعزز من كُن</small></div>
    <h1>ادخل مساحتك</h1><p>اكتب مفتاح الدخول الذي وصلك من فريق كُن</p>
    <label class="f">مفتاح الدخول<input name="k" type="password" autocomplete="current-password" dir="ltr" required></label>
    <button class="btn pri" style="height:50px">دخول</button></form></div>`;
  $('form').onsubmit = guard(async e => { e.preventDefault(); S.key = e.target.k.value.trim(); S.me = await api('me'); localStorage.setItem('ayan.key', S.key); S.view = 'list'; render(); });
}

/* ---------- list ---------- */
async function viewList(m) {
  m.innerHTML = `<div class="head"><div><h1>تجاربك</h1><p>كل تجربة لها رابط ورمز خاص وإحصاءات حية</p></div><button class="btn pri" id="new">${icon('plus', 18)}<span>تجربة جديدة</span></button></div><div id="items"><div class="spin"></div></div>`;
  $('#new').onclick = newExp;
  const list = await api('exps');
  const box = $('#items');
  if (!list.length) {
    box.innerHTML = `<div class="empty"><p style="margin:0 0 18px">ابدأ أول تجربة واختر نوعها</p>${typeCards()}</div>`;
    $$('.type', box).forEach(t => t.onclick = () => newExp(t.dataset.t));
    return;
  }
  box.innerHTML = `<div class="grid">${list.map(e => `<div class="card">
    <div class="thumb" style="${e.thumb ? `background-image:url('${esc(e.thumb)}')` : ''}">${e.thumb ? '' : icon(e.type === 'face' ? 'face' : e.type === 'place' ? 'ar' : 'scan', 34)}${statusPill(e)}</div>
    <div class="cardBody"><h3>${esc(e.title)}</h3><div class="meta"><span>${TYPE_NAME[e.type]}</span><span>·</span><span dir="ltr">/x/${esc(e.slug)}</span></div>
    <div class="row"><button class="btn sm" data-ed="${e.slug}">تعديل</button><button class="btn sm" data-st="${e.slug}">${icon('chart', 16)}<span>الأرقام</span></button>${e.status === 'live' ? `<a class="btn sm icon" href="/x/${e.slug}" target="_blank" title="فتح">${icon('eye', 16)}</a>` : ''}</div></div></div>`).join('')}</div>`;
  $$('[data-ed]').forEach(b => b.onclick = () => openExp(b.dataset.ed));
  $$('[data-st]').forEach(b => b.onclick = () => { S.statsSlug = b.dataset.st; S.view = 'stats'; render(); });
}
function statusPill(e) {
  if (e.status === 'live') return `<span class="pill live">منشورة</span>`;
  if (e.status === 'paused') return `<span class="pill">موقوفة</span>`;
  return `<span class="pill">مسودة</span>`;
}
function typeCards(sel) {
  return `<div class="types">
   <button class="type ${sel === 'image' ? 'on' : ''}" data-t="image">${icon('scan', 26)}<h3>صورة تتحرك</h3><p>بطاقة عمل أو منيو أو بوستر أو علبة منتج تتحول إلى فيديو ومجسم وأزرار تواصل عند توجيه الجوال عليها</p></button>
   <button class="type ${sel === 'place' ? 'on' : ''}" data-t="place">${icon('ar', 26)}<h3>ضعها في مكانك</h3><p>أثاث أو طبق أو منتج يظهر بحجمه الحقيقي في بيت العميل قبل أن يشتري</p></button>
   <button class="type ${sel === 'face' ? 'on' : ''}" data-t="face">${icon('face', 26)}<h3>جربها على وجهك</h3><p>نظارات وقبعات وأقراط يجربها العميل بالكاميرا الأمامية ويصور نفسه ويشارك</p></button></div>`;
}
function newExp(type) {
  let t = typeof type === 'string' ? type : 'image';
  const md = document.createElement('div'); md.className = 'modal';
  md.innerHTML = `<div><h2>تجربة جديدة</h2>${typeCards(t)}
    <div class="two"><label class="f">اسم التجربة<input id="nt" placeholder="مثال بطاقة خالد" maxlength="80"></label>
    <label class="f">رابط مخصص اختياري<input id="nv" dir="ltr" placeholder="khalid" maxlength="40"><small>يظهر هكذا ${ORIGIN.replace(/^https?:\/\//, '')}/x/khalid</small></label></div>
    <div class="row" style="justify-content:flex-end"><button class="btn" data-x>إلغاء</button><button class="btn pri" id="mk">إنشاء</button></div></div>`;
  document.body.append(md);
  $$('.type', md).forEach(b => b.onclick = () => { t = b.dataset.t; $$('.type', md).forEach(x => x.classList.toggle('on', x === b)); });
  md.querySelector('[data-x]').onclick = () => md.remove();
  md.onclick = e => { if (e.target === md) md.remove(); };
  $('#mk', md).onclick = guard(async () => {
    const body = { type: t, title: $('#nt', md).value.trim() || TYPE_NAME[t] };
    const v = $('#nv', md).value.trim().toLowerCase(); if (v) body.vanity = v;
    if (t === 'place') body.place = { scale: 'fixed' };
    if (t === 'face') body.face = { anchor: 168, occlude: true };
    const e = await api('exp', body); md.remove(); S.exp = e; S.view = 'edit'; S.sel = null; S.tab = 'content'; render();
  });
  setTimeout(() => $('#nt', md).focus(), 50);
}
async function openExp(slug) { S.exp = await api('exp?slug=' + slug); S.view = 'edit'; S.sel = null; S.tab = 'content'; render(); }

/* ---------- editor ---------- */
let PV = null; // preview controller
let saveTimer = null;
function markDirty() { S.dirty = true; $('#saveState') && ($('#saveState').textContent = 'تغييرات غير محفوظة'); clearTimeout(saveTimer); saveTimer = setTimeout(() => save(true), 1600); }
const save = guard(async (quiet) => {
  clearTimeout(saveTimer);
  const e = S.exp; const st = $('#saveState'); if (st) st.textContent = 'نحفظ';
  const saved = await api('exp', { slug: e.slug, title: e.title, intro: e.intro, hint: e.hint, target: e.target, layers: e.layers, actions: e.actions, place: e.place, face: e.face, settings: e.settings });
  Object.assign(S.exp, { status: saved.status, dirty: saved.dirty, updated: saved.updated });
  S.dirty = false; if ($('#saveState')) $('#saveState').textContent = 'محفوظة'; renderStatus();
  if (!quiet) toast('تم الحفظ');
});

async function viewEdit(m) {
  const e = S.exp; if (!e) { S.view = 'list'; return render(); }
  e.layers ||= []; e.actions ||= []; e.settings ||= {};
  m.innerHTML = `<div class="edTop"><button class="btn icon" id="back" title="رجوع">${icon('arrow', 18)}</button>
    <input class="title" id="title" value="${esc(e.title)}" maxlength="80">
    <span id="status"></span><small id="saveState" style="color:var(--faint);font-size:12.5px">محفوظة</small>
    <button class="btn" id="test">${icon('qr', 18)}<span>جربها على جوالك</span></button>
    <button class="btn pri" id="pub">${icon('check', 18)}<span>نشر</span></button></div>
    <div class="ed"><div class="preview" id="pv"></div><div class="panel"><div class="tabs">
      <button data-tab="content">المحتوى</button><button data-tab="actions">الأزرار</button><button data-tab="text">النصوص</button><button data-tab="share">الرابط والرمز</button></div><div class="pane" id="pane"></div></div></div>`;
  renderStatus();
  $('#back').onclick = async () => { if (S.dirty) await save(true); PV?.dispose(); PV = null; S.view = 'list'; render(); };
  $('#title').oninput = ev => { e.title = ev.target.value; markDirty(); };
  $('#pub').onclick = guard(async () => { await save(true); const r = await api('publish', { slug: e.slug }); Object.assign(e, { status: r.status, dirty: false, version: r.version }); renderStatus(); toast('نشرت التجربة'); S.tab = 'share'; renderPane(); });
  $('#test').onclick = guard(async () => { await save(true); testModal(); });
  $$('.tabs button').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; renderPane(); });
  PV?.dispose(); PV = null;
  if (e.type === 'place') PV = await placePreview($('#pv'));
  else PV = await scenePreview($('#pv'));
  renderPane();
}
function renderStatus() {
  const e = S.exp, el = $('#status'); if (!el) return;
  el.innerHTML = e.status === 'live' ? (e.dirty ? `<span class="pill dirty">تعديلات لم تنشر</span>` : `<span class="pill live">منشورة</span>`) : statusPill(e);
  const p = $('#pub'); if (p) p.querySelector('span').textContent = e.status === 'live' ? (e.dirty ? 'نشر التعديلات' : 'منشورة') : 'نشر';
}
function testModal() {
  const e = S.exp; const live = e.status === 'live';
  const url = live ? `${ORIGIN}/x/${e.slug}?s=test` : `${ORIGIN}/x/${e.slug}?preview=1&draft=1`;
  const md = document.createElement('div'); md.className = 'modal';
  md.innerHTML = `<div style="width:min(460px,100%);align-items:center;text-align:center"><h2>جربها على جوالك</h2>
   <img src="${qrDataUrl(url)}" style="width:220px;height:220px;border-radius:16px;background:#fff;padding:10px" alt="">
   <p style="margin:0;color:var(--mute);line-height:1.8">${live ? 'امسح الرمز بكاميرا الجوال' : 'هذه نسخة المسودة وتحتاج أن تكون مسجل الدخول في الجوال نفسه أو انشر التجربة أولا ثم امسح الرمز'}</p>
   ${e.type === 'image' && e.target?.img ? `<p style="margin:0;color:var(--faint);font-size:13px">وجه الجوال نحو صورة الهدف على هذه الشاشة</p><img src="${esc(e.target.img)}" style="max-width:100%;max-height:240px;border-radius:12px">` : ''}
   <div class="row"><a class="btn" href="${esc(url)}" target="_blank">افتح هنا</a><button class="btn" data-x>إغلاق</button></div></div>`;
  document.body.append(md); md.querySelector('[data-x]').onclick = () => md.remove(); md.onclick = ev => { if (ev.target === md) md.remove(); };
}

function renderPane() {
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  const p = $('#pane'); if (!p) return;
  ({ content: paneContent, actions: paneActions, text: paneText, share: paneShare }[S.tab] || paneContent)(p);
}

/* content pane */
function paneContent(p) {
  const e = S.exp;
  if (e.type === 'place') return panePlace(p);
  let html = '';
  if (e.type === 'image') {
    const t = e.target;
    const q = t?.score ? (t.score >= 70 ? ['good', 'ممتازة'] : t.score >= 40 ? ['mid', 'مقبولة'] : ['weak', 'ضعيفة']) : null;
    html += `<div class="sec"><h4>صورة الهدف</h4>
      <div class="drop" id="tgt">${t?.img ? `<img src="${esc(t.img)}" alt="">` : icon('upload', 28)}<div><b>${t?.img ? 'استبدل صورة الهدف' : 'ارفع الصورة التي سيوجه العميل الجوال نحوها'}</b>بطاقة أو منيو أو بوستر أو غلاف بصيغة JPG أو PNG</div></div>
      <div class="prog hide" id="tp"><i></i></div><small id="tmsg" style="color:var(--faint)"></small>
      ${q ? `<div class="q"><span>قابلية التتبع</span><b class="${q[0]}">${q[1]} · ${t.score}</b></div><div class="meter"><i style="width:${t.score}%"></i></div>${t.score < 40 ? '<small style="color:var(--faint);line-height:1.6">الصورة فيها تفاصيل قليلة لذا قد يتأخر ظهور التجربة ويمكن تحسينها بإضافة نقش أو نص أو صورة غنية بالتفاصيل</small>' : ''}` : ''}</div>`;
  } else {
    html += `<div class="sec"><h4>مكان القطعة على الوجه</h4><label class="f"><select id="anc">${Object.entries(ANCHORS).map(([k, v]) => `<option value="${k}" ${+k === (e.face?.anchor ?? 168) ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="tog">إخفاء ما خلف الرأس<input type="checkbox" id="occ" ${e.face?.occlude !== false ? 'checked' : ''}></label></div>`;
  }
  html += `<div class="sec"><h4>المحتوى الذي يظهر</h4><div class="layers">${e.layers.map(l => `<button class="lyr ${S.sel === l.id ? 'on' : ''}" data-l="${l.id}">${icon(l.kind === 'model' ? 'ar' : l.kind, 18)}<span>${esc(l.name || KIND_NAME[l.kind])}</span><small style="color:var(--faint)">${KIND_NAME[l.kind]}</small></button>`).join('') || '<small style="color:var(--faint)">لم تضف محتوى بعد</small>'}</div>
    <div class="adds"><button data-add="video">${icon('video', 20)}فيديو</button><button data-add="model">${icon('ar', 20)}مجسم</button><button data-add="image">${icon('image', 20)}صورة</button><button data-add="text">${icon('text', 20)}نص</button></div>
    <div class="prog hide" id="lp"><i></i></div></div>`;
  const L = e.layers.find(l => l.id === S.sel);
  if (L) html += layerProps(L);
  p.innerHTML = html;

  $('#tgt', p)?.addEventListener('click', guard(async () => { const f = await pick('image/jpeg,image/png,image/webp'); if (f) await setTarget(f); }));
  dropZone($('#tgt', p), f => setTarget(f));
  $('#anc', p)?.addEventListener('change', ev => { e.face.anchor = +ev.target.value; markDirty(); PV?.refresh(); });
  $('#occ', p)?.addEventListener('change', ev => { e.face.occlude = ev.target.checked; markDirty(); });
  $$('[data-l]', p).forEach(b => b.onclick = () => { S.sel = b.dataset.l; PV?.select(S.sel); renderPane(); });
  $$('[data-add]', p).forEach(b => b.onclick = guard(() => addLayer(b.dataset.add)));
  if (L) bindProps(p, L);
}
function dropZone(el, fn) {
  if (!el) return;
  el.addEventListener('dragover', ev => { ev.preventDefault(); el.classList.add('over'); });
  el.addEventListener('dragleave', () => el.classList.remove('over'));
  el.addEventListener('drop', guard(async ev => { ev.preventDefault(); el.classList.remove('over'); const f = ev.dataTransfer.files[0]; if (f) await fn(f); }));
}
function setProg(id, v) { const el = $(id); if (!el) return; el.classList.toggle('hide', v == null); el.querySelector('i').style.width = (v || 0) + '%'; }

async function loadImage(src) { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = src; await i.decode(); return i; }
function resizeTo(img, max) {
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
}
const toBlob = (c, type = 'image/jpeg', q = 0.9) => new Promise(r => c.toBlob(r, type, q));

const setTarget = guard(async (file) => {
  const e = S.exp; const msg = $('#tmsg');
  const url = URL.createObjectURL(file); const img = await loadImage(url);
  if (Math.min(img.naturalWidth, img.naturalHeight) < 320) throw new Error('الصورة صغيرة جدا ارفع صورة أوضح');
  setProg('#tp', 3); msg.textContent = 'نحلل تفاصيل الصورة لتتبعها بدقة';
  const { Compiler } = await import('mind-ar/dist/mindar-image.prod.js');
  const work = resizeTo(img, 1000);
  const wimg = await loadImage(work.toDataURL('image/jpeg', 0.95));
  const compiler = new Compiler();
  const data = await compiler.compileImageTargets([wimg], p => setProg('#tp', Math.max(3, Math.min(70, p * 0.7))));
  const score = trackScore(data[0]);
  const buf = compiler.exportData();
  msg.textContent = 'نرفع الملفات';
  const disp = resizeTo(img, 1600);
  const [imgUrl, mindUrl] = await Promise.all([
    upload(new File([await toBlob(disp)], 'target.jpg', { type: 'image/jpeg' }), 'image', v => setProg('#tp', 70 + v * 0.15)),
    upload(new File([buf], 'target.mind', { type: 'application/octet-stream' }), 'mind', v => setProg('#tp', 85 + v * 0.15))
  ]);
  e.target = { img: imgUrl, mind: mindUrl, w: disp.width, h: disp.height, score };
  setProg('#tp', null); msg.textContent = '';
  URL.revokeObjectURL(url);
  await save(true); PV?.refresh(); renderPane();
  toast(score >= 40 ? 'صورة الهدف جاهزة' : 'جاهزة لكن تفاصيلها قليلة');
});
function trackScore(d) {
  try {
    const m = d.matchingData || []; const pts = m.reduce((a, x) => a + (x.maximaPoints?.length || 0) + (x.minimaPoints?.length || 0), 0);
    const tr = (d.trackingData || []).reduce((a, x) => a + (x.points?.length || 0), 0);
    return Math.max(5, Math.min(100, Math.round(Math.sqrt(pts) * 3.2 + Math.sqrt(tr) * 2)));
  } catch { return 50; }
}

async function addLayer(kind) {
  const e = S.exp; const id = Math.random().toString(36).slice(2, 8);
  const face = e.type === 'face';
  const L = { id, kind, name: '', p: [0, 0, 0.001], r: [0, 0, 0], s: 1, anim: 'rise', loop: true, sound: kind === 'video' };
  if (kind === 'text') { L.text = 'اكتب رسالتك هنا'; L.color = '#ffffff'; L.bg = '#03191c'; L.s = 0.8; L.p = [0, -0.5, 0.02]; }
  else {
    const f = await pick({ video: 'video/mp4,video/quicktime,video/webm', model: '.glb,model/gltf-binary', image: 'image/png,image/jpeg,image/webp' }[kind]);
    if (!f) return;
    if (kind === 'model' && !/\.glb$/i.test(f.name)) throw new Error('المجسم يجب أن يكون بصيغة GLB');
    setProg('#lp', 2);
    L.src = await upload(f, kind, v => setProg('#lp', v)); setProg('#lp', null);
    L.name = f.name.replace(/\.[^.]+$/, '').slice(0, 40);
    if (kind === 'model') { L.r = face ? [0, 0, 0] : [Math.PI / 2, 0, 0]; L.s = face ? 1 : 0.6; L.anim = 'pop'; }
    if (kind === 'image' && face) { L.s = 1; L.p = [0, 0, 0.02]; }
  }
  e.layers.push(L); S.sel = id; markDirty(); await PV?.refresh(); PV?.select(id); renderPane();
}

function layerProps(L) {
  const r2 = v => Math.round(v * 100) / 100;
  return `<div class="props"><div class="row" style="justify-content:space-between"><b style="font-weight:500">${KIND_NAME[L.kind]}</b><button class="btn sm danger" id="del">${icon('trash', 15)}<span>حذف</span></button></div>
   <label class="f">الاسم<input id="pn" value="${esc(L.name)}" maxlength="40"></label>
   ${L.kind === 'text' ? `<label class="f">النص<textarea id="ptx" maxlength="300">${esc(L.text)}</textarea></label><div class="two"><label class="f">لون الخط<input type="color" id="pc" value="${L.color || '#ffffff'}"></label><label class="f">الخلفية<input type="color" id="pbg" value="${L.bg || '#03191c'}"></label></div><label class="tog">بدون خلفية<input type="checkbox" id="pnobg" ${L.bg ? '' : 'checked'}></label>` : ''}
   ${L.kind === 'video' ? `<label class="tog">تشغيل بالصوت<input type="checkbox" id="psnd" ${L.sound ? 'checked' : ''}></label><label class="tog">تكرار<input type="checkbox" id="ploop" ${L.loop !== false ? 'checked' : ''}></label>
     <label class="tog">إزالة الخلفية الخضراء<input type="checkbox" id="pchk" ${L.chroma ? 'checked' : ''}></label>${L.chroma ? `<label class="f">لون الخلفية المراد إزالتها<input type="color" id="pchc" value="${L.chroma}"></label>` : ''}` : ''}
   <label class="f">طريقة الظهور<select id="pan">${[['rise', 'صعود هادئ'], ['pop', 'ظهور مرن'], ['float', 'طفو'], ['spin', 'دوران'], ['none', 'بدون حركة']].map(([k, v]) => `<option value="${k}" ${L.anim === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
   <div class="range">الحجم<input type="range" id="ps" min="0.05" max="3" step="0.01" value="${L.s}"><output>${r2(L.s)}</output></div>
   <div class="range">بعدها عن السطح<input type="range" id="pz" min="-0.5" max="1.5" step="0.01" value="${L.p[2]}"><output>${r2(L.p[2])}</output></div>
   ${S.exp.type === 'image' ? `<div class="row"><button class="btn sm" id="flat">ملاصق للصورة</button><button class="btn sm" id="stand">واقف فوقها</button><button class="btn sm" id="ctr">في المنتصف</button></div>` : `<div class="row"><button class="btn sm" id="ctr">إعادة ضبط</button></div>`}
   <small style="color:var(--faint);line-height:1.6">اسحب العنصر في المعاينة لتحريكه واستخدم أزرار الأعلى للتدوير والتكبير</small></div>`;
}
function bindProps(p, L) {
  const upd = (fn, rebuild) => ev => { fn(ev); markDirty(); rebuild ? PV?.refresh() : PV?.sync(L); };
  $('#del', p).onclick = () => { S.exp.layers = S.exp.layers.filter(x => x !== L); S.sel = null; markDirty(); PV?.refresh(); renderPane(); };
  $('#pn', p).oninput = ev => { L.name = ev.target.value; markDirty(); };
  $('#ptx', p) && ($('#ptx', p).onchange = upd(ev => { L.text = ev.target.value; }, true));
  $('#pc', p) && ($('#pc', p).onchange = upd(ev => { L.color = ev.target.value; }, true));
  $('#pbg', p) && ($('#pbg', p).onchange = upd(ev => { L.bg = ev.target.value; $('#pnobg', p).checked = false; }, true));
  $('#pnobg', p) && ($('#pnobg', p).onchange = upd(ev => { L.bg = ev.target.checked ? '' : ($('#pbg', p).value || '#03191c'); }, true));
  $('#psnd', p) && ($('#psnd', p).onchange = ev => { L.sound = ev.target.checked; markDirty(); });
  $('#ploop', p) && ($('#ploop', p).onchange = ev => { L.loop = ev.target.checked; markDirty(); });
  $('#pchk', p) && ($('#pchk', p).onchange = upd(ev => { L.chroma = ev.target.checked ? '#00ff00' : ''; renderPane(); }, true));
  $('#pchc', p) && ($('#pchc', p).onchange = upd(ev => { L.chroma = ev.target.value; }, true));
  $('#pan', p).onchange = ev => { L.anim = ev.target.value; markDirty(); };
  $('#ps', p).oninput = upd(ev => { L.s = +ev.target.value; ev.target.nextElementSibling.textContent = (+ev.target.value).toFixed(2); });
  $('#pz', p).oninput = upd(ev => { L.p[2] = +ev.target.value; ev.target.nextElementSibling.textContent = (+ev.target.value).toFixed(2); });
  $('#flat', p) && ($('#flat', p).onclick = upd(() => { L.r = [0, 0, 0]; L.p[2] = 0.005; }));
  $('#stand', p) && ($('#stand', p).onclick = upd(() => { L.r = [Math.PI / 2, 0, 0]; L.p[2] = 0; }));
  $('#ctr', p).onclick = upd(() => { L.p = [0, 0, L.p[2]]; if (S.exp.type === 'face') { L.r = [0, 0, 0]; L.s = 1; } });
}

/* place pane */
function panePlace(p) {
  const e = S.exp; const P = e.place ||= { scale: 'fixed' };
  P.variants ||= [];
  p.innerHTML = `<div class="sec"><h4>المجسم ثلاثي الأبعاد</h4>
    <div class="drop" id="mdl">${icon('ar', 28)}<div><b>${P.model ? 'استبدل المجسم' : 'ارفع مجسم بصيغة GLB'}</b>${P.model ? esc(e.layers[0]?.name || 'مجسم مرفوع') : 'حتى 60 ميجا ويفضل أقل من 8 ميجا ليفتح بسرعة'}</div></div>
    <div class="prog hide" id="lp"><i></i></div>
    <small style="color:var(--faint);line-height:1.6">في الآيفون نحول المجسم تلقائيا إلى صيغة الواقع المعزز في أبل ويمكنك رفع ملف USDZ جاهز إن وجد</small>
    <div class="row"><button class="btn sm" id="usdz">${P.usdz ? 'استبدل ملف USDZ' : 'رفع USDZ اختياري'}</button>${P.usdz ? '<button class="btn sm danger" id="nousdz">إزالة</button>' : ''}</div></div>
   <div class="sec"><h4>خيارات إضافية</h4><div class="layers">${P.variants.map((v, i) => `<div class="lyr"><span>${esc(v.name)}</span><button class="btn sm icon danger" data-rv="${i}">${icon('trash', 14)}</button></div>`).join('')}</div>
    <button class="btn sm" id="addv">${icon('plus', 15)}<span>أضف لون أو مقاس آخر</span></button></div>
   <div class="sec"><h4>طريقة الظهور</h4>
    <label class="tog">بالحجم الحقيقي<input type="checkbox" id="real" ${P.scale !== 'auto' ? 'checked' : ''}></label>
    <label class="tog">يعلق على الجدار<input type="checkbox" id="wall" ${P.wall ? 'checked' : ''}></label>
    <label class="f">سطر تحت الزر<input id="note" value="${esc(P.note || '')}" maxlength="160" placeholder="مثال المقاس 90 في 80 سم"></label></div>`;
  const setModel = guard(async f => {
    if (!/\.glb$/i.test(f.name)) throw new Error('المجسم يجب أن يكون بصيغة GLB');
    setProg('#lp', 2); P.model = await upload(f, 'model', v => setProg('#lp', v)); setProg('#lp', null);
    e.layers = [{ id: 'm', kind: 'model', src: P.model, name: f.name.replace(/\.[^.]+$/, '').slice(0, 40), p: [0, 0, 0], r: [0, 0, 0], s: 1 }];
    P.poster = ''; await save(true); PV?.refresh(); renderPane();
    PV?.poster?.().then(async blob => { if (!blob) return; P.poster = await upload(new File([blob], 'poster.webp', { type: 'image/webp' }), 'image'); e.thumb = P.poster; save(true); }).catch(() => {});
  });
  $('#mdl', p).onclick = async () => { const f = await pick('.glb,model/gltf-binary'); if (f) setModel(f); };
  dropZone($('#mdl', p), setModel);
  $('#usdz', p).onclick = guard(async () => { const f = await pick('.usdz,model/vnd.usdz+zip'); if (!f) return; P.usdz = await upload(f, 'model'); markDirty(); renderPane(); });
  $('#nousdz', p) && ($('#nousdz', p).onclick = () => { P.usdz = ''; markDirty(); renderPane(); });
  $('#addv', p).onclick = guard(async () => {
    const f = await pick('.glb,model/gltf-binary'); if (!f) return; const name = prompt('اسم الخيار مثل اللون الرملي', f.name.replace(/\.[^.]+$/, '')) || 'خيار';
    setProg('#lp', 2); const url = await upload(f, 'model', v => setProg('#lp', v)); setProg('#lp', null);
    P.variants.push({ name: name.slice(0, 40), model: url }); markDirty(); renderPane();
  });
  $$('[data-rv]', p).forEach(b => b.onclick = () => { P.variants.splice(+b.dataset.rv, 1); markDirty(); renderPane(); });
  $('#real', p).onchange = ev => { P.scale = ev.target.checked ? 'fixed' : 'auto'; markDirty(); };
  $('#wall', p).onchange = ev => { P.wall = ev.target.checked; markDirty(); };
  $('#note', p).oninput = ev => { P.note = ev.target.value; markDirty(); };
}

/* actions pane */
function paneActions(p) {
  const e = S.exp;
  const vc = a => { const [n, ph, em, o, t, u] = (a.value || '').split('|'); return { n, ph, em, o, t, u }; };
  p.innerHTML = `<div class="sec"><h4>أزرار تظهر للعميل أثناء التجربة</h4>${e.actions.map((a, i) => `<div class="act" data-i="${i}">
     <div class="two"><label class="f">النوع<select data-k="kind">${Object.entries(ACT_NAME).map(([k, v]) => `<option value="${k}" ${a.kind === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
     <label class="f">النص على الزر<input data-k="label" value="${esc(a.label)}" maxlength="40" placeholder="${ACT_NAME[a.kind]}"></label></div>
     ${a.kind === 'vcard' ? (() => { const v = vc(a); return `<div class="two"><label class="f">الاسم<input data-v="0" value="${esc(v.n)}"></label><label class="f">الجوال<input data-v="1" dir="ltr" value="${esc(v.ph)}"></label><label class="f">البريد<input data-v="2" dir="ltr" value="${esc(v.em)}"></label><label class="f">الجهة<input data-v="3" value="${esc(v.o)}"></label><label class="f">المسمى<input data-v="4" value="${esc(v.t)}"></label><label class="f">الموقع<input data-v="5" dir="ltr" value="${esc(v.u)}"></label></div>`; })()
       : a.kind === 'lead' ? `<small style="color:var(--faint)">يفتح نموذج الاسم والرقم وتصلك الطلبات في صفحة الأرقام</small>`
       : `<label class="f">${{ whatsapp: 'رقم الواتساب', call: 'رقم الجوال', email: 'البريد', map: 'رابط الخريطة أو العنوان' }[a.kind] || 'الرابط'}<input data-k="value" dir="ltr" value="${esc(a.value)}"></label>`}
     <div class="row" style="justify-content:space-between"><label class="tog" style="gap:10px;padding:0">زر رئيسي<input type="checkbox" data-k="primary" ${a.primary ? 'checked' : ''}></label><button class="btn sm danger" data-rm>${icon('trash', 14)}</button></div></div>`).join('')}
   ${e.actions.length < 6 ? `<button class="btn" id="adda">${icon('plus', 16)}<span>أضف زر</span></button>` : ''}</div>`;
  $$('.act', p).forEach(box => {
    const a = e.actions[+box.dataset.i];
    $$('[data-k]', box).forEach(inp => inp.addEventListener(inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input', () => {
      const k = inp.dataset.k; a[k] = inp.type === 'checkbox' ? inp.checked : inp.value;
      if (k === 'kind') { a.value = ''; paneActions(p); } markDirty();
    }));
    $$('[data-v]', box).forEach(inp => inp.addEventListener('input', () => { const parts = $$('[data-v]', box).map(x => x.value.replace(/\|/g, ' ')); a.value = parts.join('|'); markDirty(); }));
    box.querySelector('[data-rm]').onclick = () => { e.actions.splice(+box.dataset.i, 1); markDirty(); paneActions(p); };
  });
  $('#adda', p) && ($('#adda', p).onclick = () => { e.actions.push({ kind: 'whatsapp', label: '', value: '' }); markDirty(); paneActions(p); });
}

/* text pane */
function paneText(p) {
  const e = S.exp; const s = e.settings;
  p.innerHTML = `<div class="sec"><h4>ما يقرأه العميل قبل البدء</h4>
    <label class="f">سطر التعريف<textarea id="ti" maxlength="160" placeholder="جملة قصيرة تقول للعميل ماذا سيرى">${esc(e.intro)}</textarea></label>
    ${e.type !== 'place' ? `<label class="f">إرشاد أثناء البحث<input id="th" maxlength="80" value="${esc(e.hint)}" placeholder="${e.type === 'face' ? 'انظر إلى الكاميرا' : 'وجه الكاميرا نحو الصورة'}"></label>` : ''}
    <label class="f">رسالة نموذج اترك رقمك<input id="tl" maxlength="120" value="${esc(s.lead)}" placeholder="نتواصل معك في أقرب وقت"></label></div>
   <div class="sec"><h4>الإعدادات</h4>
    <label class="f">لون التجربة<input type="color" id="tc" value="${s.color || S.me.ws.brand?.color || '#74baad'}"></label>
    ${e.type !== 'place' ? `<label class="tog">زر التصوير والمشاركة<input type="checkbox" id="tcap" ${s.capture !== false ? 'checked' : ''}></label>` : ''}
    ${e.type === 'image' ? `<label class="tog">يكمل الفيديو على الشاشة إذا ابتعد الجوال<input type="checkbox" id="tst" ${s.stick !== false ? 'checked' : ''}></label>` : ''}</div>`;
  $('#ti', p).oninput = ev => { e.intro = ev.target.value; markDirty(); };
  $('#th', p) && ($('#th', p).oninput = ev => { e.hint = ev.target.value; markDirty(); });
  $('#tl', p).oninput = ev => { s.lead = ev.target.value; markDirty(); };
  $('#tc', p).onchange = ev => { s.color = ev.target.value; markDirty(); };
  $('#tcap', p) && ($('#tcap', p).onchange = ev => { s.capture = ev.target.checked; markDirty(); });
  $('#tst', p) && ($('#tst', p).onchange = ev => { s.stick = ev.target.checked; markDirty(); });
}

/* share pane */
function paneShare(p) {
  const e = S.exp; const live = e.status === 'live';
  const url = `${ORIGIN}/x/${e.slug}`; const qrUrl = url + '?s=qr';
  if (!live) { p.innerHTML = `<div class="sec"><h4>الرابط والرمز</h4><p style="margin:0;color:var(--mute);line-height:1.8">انشر التجربة أولا ليعمل الرابط والرمز</p><button class="btn pri" id="pb2">نشر الآن</button></div>`; $('#pb2', p).onclick = () => $('#pub').click(); return; }
  let fg = '#03191c';
  const draw = () => { $('#qri', p).src = qrDataUrl(qrUrl, { fg, size: 720, ecl: 'Q' }); };
  p.innerHTML = `<div class="sec"><h4>رابط التجربة</h4><div class="link">${esc(url)}</div><div class="row"><button class="btn sm" id="cp">${icon('copy', 15)}<span>نسخ</span></button><a class="btn sm" href="${esc(url)}" target="_blank">${icon('eye', 15)}<span>فتح</span></a><button class="btn sm" id="sh">${icon('share', 15)}<span>مشاركة</span></button></div></div>
   <div class="sec"><h4>رمز QR للطباعة</h4><div class="qrWrap"><img id="qri" alt=""><div class="sec" style="gap:8px">
     <div class="row"><button class="btn sm" data-fg="#03191c">داكن</button><button class="btn sm" data-fg="${esc(e.settings.color || S.me.ws.brand?.color || '#74baad')}">بلون الهوية</button></div>
     <div class="row"><button class="btn sm" id="png">PNG</button><button class="btn sm" id="svg">SVG للطباعة</button></div>
     <button class="btn sm" id="poster">${icon('image', 15)}<span>ملصق جاهز للطباعة</span></button></div></div>
     <small style="color:var(--faint);line-height:1.6">الرمز يحمل علامة تفرق بين من مسح الرمز ومن فتح الرابط في صفحة الأرقام</small></div>
   <div class="sec"><h4>داخل موقعك</h4><div class="code" id="emb">&lt;iframe src="${esc(url)}?s=site" allow="camera; gyroscope; accelerometer; xr-spatial-tracking" style="width:100%;height:640px;border:0;border-radius:16px"&gt;&lt;/iframe&gt;</div><button class="btn sm" id="cpe">${icon('copy', 15)}<span>نسخ الكود</span></button></div>
   <div class="sec"><h4>الإيقاف</h4><button class="btn sm danger" id="unp">إيقاف الرابط مؤقتا</button><button class="btn sm danger" id="rm">حذف التجربة</button></div>`;
  draw();
  $$('[data-fg]', p).forEach(b => b.onclick = () => { fg = b.dataset.fg; draw(); });
  $('#cp', p).onclick = () => { navigator.clipboard.writeText(url); toast('نسخ الرابط'); };
  $('#sh', p).onclick = () => navigator.share ? navigator.share({ url, title: e.title }).catch(() => {}) : (navigator.clipboard.writeText(url), toast('نسخ الرابط'));
  $('#cpe', p).onclick = () => { navigator.clipboard.writeText($('#emb', p).textContent); toast('نسخ الكود'); };
  const dl = (href, name) => { const a = document.createElement('a'); a.href = href; a.download = name; a.click(); };
  $('#png', p).onclick = () => dl(qrDataUrl(qrUrl, { fg, size: 2048, ecl: 'Q' }), `${e.slug}-qr.png`);
  $('#svg', p).onclick = () => dl(URL.createObjectURL(new Blob([qrSvg(qrUrl, { fg, ecl: 'Q' })], { type: 'image/svg+xml' })), `${e.slug}-qr.svg`);
  $('#poster', p).onclick = () => poster(e, qrUrl, fg);
  $('#unp', p).onclick = guard(async () => { if (!confirm('سيتوقف الرابط والرمز حتى تنشر مرة أخرى')) return; const r = await api('publish', { slug: e.slug, on: false }); e.status = r.status; renderStatus(); paneShare(p); });
  $('#rm', p).onclick = guard(async () => { if (!confirm('حذف التجربة نهائيا مع رابطها')) return; await api('remove', { slug: e.slug }); PV?.dispose(); PV = null; S.view = 'list'; render(); });
}
function poster(e, qrUrl, fg) {
  const w = window.open('', '_blank'); if (!w) return toast('اسمح بالنوافذ المنبثقة', true);
  const verb = e.type === 'face' ? 'امسح الرمز وجربها على وجهك' : e.type === 'place' ? 'امسح الرمز وشاهدها في مكانك' : 'امسح الرمز ثم وجه الجوال نحو الصورة';
  w.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(e.title)}</title><link rel="stylesheet" href="${ORIGIN}/base.css"><style>@page{size:A5;margin:0}body{margin:0;background:#03191c;color:#f2ecdd;font-family:var(--h);-webkit-print-color-adjust:exact;print-color-adjust:exact}.p{width:148mm;height:210mm;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9mm;padding:16mm;box-sizing:border-box;text-align:center}h1{font-weight:500;font-size:26pt;margin:0;line-height:1.3}p{margin:0;font-size:13pt;color:#c6ddd8}.qt{background:#f2ecdd;border-radius:6mm;padding:5mm;box-shadow:0 0 0 .3mm #c6a769}img.q{display:block;width:66mm;height:66mm}img.t{max-width:60mm;max-height:40mm;border-radius:3mm;box-shadow:0 2mm 6mm rgba(0,0,0,.15)}small{font-size:9pt;color:#8fb3ac}.p{background:radial-gradient(120mm 90mm at 85% 0,rgba(14,122,112,.28),transparent 70%)}</style></head><body><div class="p">${e.type === 'image' && e.target?.img ? `<img class="t" src="${esc(e.target.img)}">` : ''}<h1>${esc(e.title)}</h1><div class="qt"><img class="q" src="${qrDataUrl(qrUrl, { fg, size: 1400, ecl: 'Q' })}"></div><p>${verb}</p><small>${esc(qrUrl.replace(/\?.*/, '').replace(/^https?:\/\//, ''))}</small></div><script>document.fonts.ready.then(()=>setTimeout(()=>print(),300))<\/script></body></html>`);
  w.document.close();
}

/* ---------- 3D preview (image + face) ---------- */
async function scenePreview(host) {
  const { THREE, buildLayer } = await import('./scene.js');
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
  const { TransformControls } = await import('three/addons/controls/TransformControls.js');
  const { envLights } = await import('./scene.js');
  const e = S.exp; const face = e.type === 'face';
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  host.innerHTML = `<div class="pvTools"><button class="btn sm icon on" data-m="translate" title="تحريك">${icon('move', 16)}</button><button class="btn sm icon" data-m="rotate" title="تدوير">${icon('rotate', 16)}</button><button class="btn sm icon" data-m="scale" title="تكبير">${icon('scale', 16)}</button></div>
    <div class="pvNote"><span>${face ? 'معاينة تقريبية على وجه افتراضي' : 'معاينة فوق صورة الهدف'}</span><span>اسحب للدوران</span></div>`;
  host.prepend(renderer.domElement);
  const scene = new THREE.Scene(); envLights(renderer, scene);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.01, 100);
  cam.position.set(0, face ? 0.1 : -1.1, face ? 2.4 : 1.6);
  const orbit = new OrbitControls(cam, renderer.domElement); orbit.enableDamping = true; orbit.target.set(0, 0, face ? 0 : 0.1);
  const world = new THREE.Group(); scene.add(world);
  // base: target image or head
  let base;
  if (face) {
    base = new THREE.Group();
    const skin = new THREE.MeshStandardMaterial({ color: 0x8a7a6c, roughness: .7, transparent: true, opacity: .55 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), skin); head.scale.set(1, 1.3, 1.05); head.position.set(0, 0.05, -0.42); base.add(head);
    const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: 0xD6C08F })); eyes.position.set(0, 0, 0.0); base.add(eyes);
    world.add(base);
  }
  const holder = new THREE.Group(); world.add(holder);
  const tc = new TransformControls(cam, renderer.domElement); tc.setSize(0.8); scene.add(tc);
  tc.addEventListener('dragging-changed', ev => { orbit.enabled = !ev.value; if (!ev.value) markDirty(); });
  tc.addEventListener('objectChange', () => {
    const o = tc.object; const L = e.layers.find(l => l.id === o?.userData.layerId); if (!L) return;
    L.p = o.position.toArray().map(v => +v.toFixed(4)); L.r = [o.rotation.x, o.rotation.y, o.rotation.z].map(v => +v.toFixed(4));
    const sc = tc.getMode() === 'scale' ? (o.scale.x + o.scale.y + o.scale.z) / 3 : o.scale.x; o.scale.setScalar(sc); L.s = +sc.toFixed(4);
  });
  let built = [];
  const ANCH_Y = { 168: 0, 10: 0.32, 1: -0.2, 152: -0.62, 234: -0.18, 454: -0.18 };
  const ANCH_X = { 234: 0.46, 454: -0.46 };
  async function refresh() {
    tc.detach(); built.forEach(b => { b.video?.pause(); holder.remove(b.root); }); built = [];
    if (!face) {
      if (base) world.remove(base);
      if (e.target?.img) {
        const tex = await new THREE.TextureLoader().loadAsync(e.target.img); tex.colorSpace = THREE.SRGBColorSpace;
        base = new THREE.Mesh(new THREE.PlaneGeometry(1, e.target.h / e.target.w), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
      } else {
        base = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.62), new THREE.MeshBasicMaterial({ color: 0x14302F, transparent: true, opacity: 0.8 }));
      }
      world.add(base);
    } else {
      const a = e.face?.anchor ?? 168; holder.position.set(ANCH_X[a] || 0, ANCH_Y[a] || 0, 0.02);
    }
    built = e.layers.map(L => buildLayer(L));
    await Promise.allSettled(built.map(b => b.ready));
    built.forEach(b => { holder.add(b.root); b.setFade(1); if (b.video) { b.video.muted = true; b.video.play().catch(() => {}); } });
    if (S.sel) select(S.sel);
  }
  function select(id) { const b = built.find(x => x.L.id === id); if (b) tc.attach(b.root); else tc.detach(); }
  function sync(L) { const b = built.find(x => x.L === L || x.L.id === L.id); if (!b) return; b.root.position.fromArray(L.p); b.root.rotation.set(...L.r); b.root.scale.setScalar(L.s); }
  renderer.domElement.addEventListener('pointerdown', ev => {
    if (tc.dragging) return;
    const r = renderer.domElement.getBoundingClientRect(); const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1), cam);
    const hit = ray.intersectObjects(built.map(b => b.root), true)[0];
    if (hit) { let o = hit.object; while (o && !o.userData.layerId) o = o.parent; if (o && S.sel !== o.userData.layerId) { S.sel = o.userData.layerId; select(S.sel); if (S.tab === 'content') renderPane(); } }
  });
  $$('[data-m]', host).forEach(b => b.onclick = () => { tc.setMode(b.dataset.m); $$('[data-m]', host).forEach(x => x.classList.toggle('on', x === b)); });
  const ro = new ResizeObserver(() => { const { width, height } = host.getBoundingClientRect(); renderer.setSize(width, height, false); cam.aspect = width / height; cam.updateProjectionMatrix(); });
  ro.observe(host);
  const clock = new THREE.Clock(); let alive = true;
  renderer.setAnimationLoop(() => { if (!alive) return; const dt = clock.getDelta(); built.forEach(b => b.update(dt, clock.elapsedTime)); orbit.update(); renderer.render(scene, cam); });
  await refresh();
  return { refresh, select, sync, dispose() { alive = false; ro.disconnect(); renderer.setAnimationLoop(null); built.forEach(b => b.video?.pause()); renderer.dispose(); } };
}

/* ---------- place preview ---------- */
async function placePreview(host) {
  await import('/vendor/model-viewer.min.js');
  const e = S.exp;
  host.innerHTML = `<model-viewer camera-controls auto-rotate shadow-intensity="1" environment-image="neutral" exposure="1.05" interaction-prompt="none" camera-orbit="30deg 72deg auto"></model-viewer><div class="pvNote"><span>المعاينة كما تظهر للعميل</span><span>الواقع المعزز يعمل من الجوال</span></div>`;
  const mv = host.querySelector('model-viewer');
  const refresh = async () => { if (e.place?.model) mv.src = e.place.model; else mv.removeAttribute('src'); };
  await refresh();
  return {
    refresh, select() {}, sync() {}, dispose() {},
    async poster() {
      await new Promise(r => { if (mv.loaded) r(); else mv.addEventListener('load', r, { once: true }); setTimeout(r, 10000); });
      await new Promise(r => setTimeout(r, 400));
      return mv.toBlob({ mimeType: 'image/webp', qualityArgument: 0.85, idealAspect: true });
    }
  };
}

/* ---------- stats ---------- */
async function viewStats(m) {
  const slug = S.statsSlug;
  m.innerHTML = `<div class="head"><div><h1>الأرقام</h1><p dir="ltr" style="text-align:right">/x/${esc(slug)}</p></div><div class="row"><select class="btn" id="rng"><option value="7">آخر 7 أيام</option><option value="14" selected>آخر 14 يوم</option><option value="30">آخر 30 يوم</option></select><button class="btn" id="bk">رجوع</button></div></div><div id="sb"><div class="spin"></div></div>`;
  $('#bk').onclick = () => { S.view = 'list'; render(); };
  const load = guard(async days => {
    $('#sb').innerHTML = '<div class="spin"></div>';
    const [st, leads] = await Promise.all([api(`stats?slug=${slug}&days=${days}`), api(`leads?slug=${slug}`)]);
    const D = st.days; const sum = k => D.reduce((a, d) => a + (d[k] || 0), 0);
    const ses = sum('sessions'), started = sum('started'), cam = sum('cam'), found = sum('found');
    const durS = D.reduce((a, d) => a + d.dur, 0), durN = D.reduce((a, d) => a + d.durN, 0);
    const merge = k => { const o = {}; D.forEach(d => Object.entries(d[k] || {}).forEach(([x, v]) => o[x] = (o[x] || 0) + v)); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
    const acts = merge('acts').filter(([k]) => !['sound_on', 'sound_off', 'dock', 'dock_close', 'lead_ok'].includes(k));
    const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '—';
    const max = Math.max(1, ...D.map(d => d.sessions));
    const ACT = { ...ACT_NAME, capture: 'تصوير', share: 'مشاركة', ar: 'فتح الواقع المعزز', variant: 'تغيير الخيار' };
    const SRC = { qr: 'مسح الرمز', link: 'رابط مباشر', ref: 'من موقع آخر', site: 'من الموقع', test: 'تجربة الفريق', desk: 'من شاشة كمبيوتر' };
    const OS = { ios: 'آيفون', android: 'أندرويد', mac: 'ماك', windows: 'ويندوز', other: 'أخرى' };
    const listBox = (title, rows, map = {}) => { const mx = Math.max(1, ...rows.map(r => r[1])); return `<div class="box"><h3>${title}</h3><div class="list">${rows.slice(0, 8).map(([k, v]) => `<div class="li"><span>${esc(map[k] || k)}</span><i style="width:${Math.max(4, v / mx * 100)}%"></i><b>${v}</b></div>`).join('') || '<small style="color:var(--faint)">لا يوجد بعد</small>'}</div></div>`; };
    $('#sb').innerHTML = `<div class="kpis">
      <div class="kpi"><small>زيارات</small><b>${ses}</b><em>من فتح الرابط</em></div>
      <div class="kpi"><small>بدأوا التجربة</small><b>${started}</b><em>${pct(started, ses)} من الزيارات</em></div>
      <div class="kpi"><small>ظهرت لهم</small><b>${found}</b><em>${pct(found, cam || started)} ممن فتحوا الكاميرا</em></div>
      <div class="kpi"><small>متوسط المشاهدة</small><b>${durN ? Math.round(durS / durN / 1000) : 0}<small> ث</small></b><em>وقت أمام التجربة</em></div>
      <div class="kpi"><small>ضغطات الأزرار</small><b>${acts.reduce((a, x) => a + x[1], 0)}</b><em>تواصل وحفظ وحجز</em></div>
      <div class="kpi"><small>عملاء تركوا رقمهم</small><b>${leads.length}</b><em>من نموذج اترك رقمك</em></div></div>
      <div class="box" style="margin-bottom:14px"><h3>كل يوم</h3><div class="bars">${D.map(d => `<div title="${d.d}: ${d.sessions} زيارة / ${d.found} ظهور"><i style="height:${(d.sessions - d.found) / max * 140}px"></i><i class="f" style="height:${d.found / max * 140}px"></i><span>${d.d.slice(6)}</span></div>`).join('')}</div><div class="row" style="margin-top:28px;gap:16px;font-size:12.5px;color:var(--mute)"><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--teal)"></i> ظهرت التجربة</span><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:rgba(243,238,228,.16)"></i> زيارة فقط</span></div></div>
      <div class="cols">${listBox('الأزرار', acts, ACT)}${listBox('مصدر الزيارة', merge('src'), SRC)}${listBox('المدن', merge('city'))}${listBox('الأجهزة', merge('os'), OS)}</div>
      <div class="box" style="margin-top:14px"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3 style="margin:0">العملاء المحتملون</h3>${leads.length ? '<button class="btn sm" id="csv">تنزيل CSV</button>' : ''}</div>
      ${leads.length ? `<table><thead><tr><th>الاسم</th><th>الجوال</th><th>المدينة</th><th>الوقت</th></tr></thead><tbody>${leads.map(l => `<tr><td>${esc(l.name)}</td><td dir="ltr" style="text-align:right"><a href="https://wa.me/${esc(l.phone.replace(/^0/, '966').replace(/\D/g, ''))}" target="_blank">${esc(l.phone)}</a></td><td>${esc(l.city || '')}</td><td>${new Date(l.at).toLocaleString('ar-SA-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' })}</td></tr>`).join('')}</tbody></table>` : '<small style="color:var(--faint)">أضف زر اترك رقمك في التجربة لتصلك الطلبات هنا</small>'}</div>`;
    $('#csv')?.addEventListener('click', () => {
      const rows = [['name', 'phone', 'city', 'time'], ...leads.map(l => [l.name, l.phone, l.city || '', new Date(l.at).toISOString()])];
      const csv = '\ufeff' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `${slug}-leads.csv`; a.click();
    });
  });
  $('#rng').onchange = ev => load(+ev.target.value);
  load(14);
}

/* ---------- brand ---------- */
async function viewBrand(m) {
  const ws = S.me.ws; const b = ws.brand || {};
  m.innerHTML = `<div class="head"><div><h1>الهوية</h1><p>تظهر في كل تجاربك</p></div></div>
   <div class="box" style="max-width:560px;display:flex;flex-direction:column;gap:14px">
    <label class="f">الاسم الظاهر<input id="bn" value="${esc(b.name || ws.name)}" maxlength="60"></label>
    <label class="f">اللون الرئيسي<input type="color" id="bc" value="${b.color || '#74baad'}"></label>
    <div class="drop" id="bl">${b.logo ? `<img src="${esc(b.logo)}" style="object-fit:contain;background:#0B1E21">` : icon('upload', 26)}<div><b>${b.logo ? 'استبدل الشعار' : 'ارفع الشعار'}</b>PNG بخلفية شفافة يفضل</div></div>
    ${S.me.super ? `<label class="tog">إخفاء عبارة صنعت على منصة كُن<input type="checkbox" id="bw" ${b.whiteLabel ? 'checked' : ''}></label>` : ''}
    <button class="btn pri" id="bs">حفظ</button><small style="color:var(--faint)">التغيير يظهر في التجارب بعد نشرها مرة أخرى</small></div>`;
  let logo = b.logo || '';
  $('#bl').onclick = guard(async () => { const f = await pick('image/png,image/webp,image/jpeg'); if (!f) return; logo = await upload(f, 'image'); $('#bl').innerHTML = `<img src="${esc(logo)}" style="object-fit:contain;background:#0B1E21"><div><b>تم رفع الشعار</b>اضغط حفظ</div>`; });
  $('#bs').onclick = guard(async () => { const ws2 = await api('brand', { name: $('#bn').value, color: $('#bc').value, logo, whiteLabel: $('#bw')?.checked }); S.me.ws = ws2; toast('حفظت الهوية'); });
}

/* ---------- clients (super) ---------- */
async function viewClients(m) {
  m.innerHTML = `<div class="head"><div><h1>العملاء</h1><p>لكل عميل مساحة ومفتاح خاص يدير منها تجاربه</p></div><button class="btn pri" id="nc">${icon('plus', 18)}<span>عميل جديد</span></button></div><div id="cl"><div class="spin"></div></div>`;
  const list = await api('ws');
  $('#cl').innerHTML = list.length ? `<div class="box"><table><thead><tr><th>العميل</th><th>المعرف</th><th>أنشئ</th></tr></thead><tbody>${list.map(w => `<tr><td>${esc(w.name)}</td><td dir="ltr" style="text-align:right">${esc(w.id)}</td><td>${new Date(w.created).toLocaleDateString('ar-SA-u-nu-latn')}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">لا يوجد عملاء بعد</div>`;
  $('#nc').onclick = () => {
    const md = document.createElement('div'); md.className = 'modal';
    md.innerHTML = `<div style="width:min(480px,100%)"><h2>عميل جديد</h2><label class="f">اسم العميل<input id="cn" maxlength="60"></label><label class="f">لونه<input type="color" id="cc" value="#74baad"></label><div class="row" style="justify-content:flex-end"><button class="btn" data-x>إلغاء</button><button class="btn pri" id="cm">إنشاء</button></div></div>`;
    document.body.append(md); md.querySelector('[data-x]').onclick = () => md.remove();
    $('#cm', md).onclick = guard(async () => {
      const r = await api('ws', { name: $('#cn', md).value, color: $('#cc', md).value });
      const link = `${ORIGIN}/studio#k=${r.key}`;
      md.firstElementChild.innerHTML = `<h2>جاهز</h2><p style="margin:0;color:var(--mute);line-height:1.8">أرسل هذا الرابط للعميل وحده ولن يظهر مرة أخرى</p><div class="code">${esc(link)}</div><div class="row"><button class="btn pri" id="cpk">نسخ الرابط</button><button class="btn" data-x>تم</button></div>`;
      $('#cpk', md).onclick = () => { navigator.clipboard.writeText(link); toast('نسخ'); };
      md.querySelector('[data-x]').onclick = () => { md.remove(); viewClients(m); };
    });
  };
}

addEventListener('beforeunload', ev => { if (S.dirty) { save(true); ev.preventDefault(); } });
boot();
