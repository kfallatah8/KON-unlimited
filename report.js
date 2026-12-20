/* لمحة كُن  shared engine: encode / decode / render. No data leaves the browser: the report lives inside the link itself */
(function(){
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const b64u = bytes => { let s=''; bytes.forEach(b=>s+=String.fromCharCode(b)); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); };
  const unb64u = str => { str=str.replace(/-/g,'+').replace(/_/g,'/'); while(str.length%4) str+='='; const bin=atob(str); return Uint8Array.from(bin,c=>c.charCodeAt(0)); };
  const canZip = typeof CompressionStream !== 'undefined';
  async function pipe(bytes, Stream, fmt){ const s=new Blob([bytes]).stream().pipeThrough(new Stream(fmt)); return new Uint8Array(await new Response(s).arrayBuffer()); }

  // keep only what the report shows, short keys = shorter link
  function pack(d){
    return {v:1,l:d.lang||'ar',c:d.co||'',s:d.sector||'',y:d.city||'',t:d.date||'',n:d.contact||'',
      m:[d.me?.name||'',d.me?.role||'',d.me?.phone||'',d.me?.org||''],
      g:(d.strengths||[]).filter(x=>x&&x.trim()),
      o:(d.ops||[]).filter(o=>o&&o.title).map(o=>[o.title||'',o.seen||'',o.impact||'',o.step||'',o.evidence||''])};
  }
  function unpack(p){
    return {lang:p.l,co:p.c,sector:p.s,city:p.y,date:p.t,contact:p.n,
      me:{name:p.m[0],role:p.m[1],phone:p.m[2],org:p.m[3]},strengths:p.g||[],
      ops:(p.o||[]).map(a=>({title:a[0],seen:a[1],impact:a[2],step:a[3],evidence:a[4]}))};
  }
  async function encode(d){
    const raw = new TextEncoder().encode(JSON.stringify(pack(d)));
    if(canZip){ try{ return 'z'+b64u(await pipe(raw,CompressionStream,'deflate-raw')); }catch(e){} }
    return 'u'+b64u(raw);
  }
  async function decode(str){
    const kind=str[0], bytes=unb64u(str.slice(1));
    const raw = kind==='z' ? await pipe(bytes,DecompressionStream,'deflate-raw') : bytes;
    return unpack(JSON.parse(new TextDecoder().decode(raw)));
  }

  const L = {
    ar:{dir:'rtl',kick:'لمحة كُن',title:c=>`ثلاث ملاحظات أعددناها لكم في ${c}`,
      lead:(n)=>`${n?`أهلا ${n}\n`:''}هذي الصفحة جهزناها بعد قراءة هادئة لحضوركم في السوق\nفيها ما لفت انتباهنا فيكم وثلاث فرص بسيطة نشوف إنها ممكن تفرق معكم مع خطوة عملية لكل وحدة`,
      read:'قراءة ٣ دقائق',strengths:'ما لفتنا فيكم',ops:'ثلاث فرص على الطاولة',seen:'وش لاحظنا',why:'ليش تفرق',step:'خطوة هالأسبوع',src:'المصدر',
      how:'كيف جهزناها: من مصادر عامة فقط مثل موقعكم وحساباتكم وخرائط قوقل والتقييمات بدون أي بيانات داخلية وقد تكون عندكم صورة أوضح منا',
      end:'هذي الملاحظات لكم بدون أي مقابل ولا أي التزام\nطبقوها بأنفسكم أو مع فريقكم\nوإذا حبيتوا نجلس ٢٠ دقيقة ونرتب أولوياتها معكم فأنا موجود',
      prep:'أعدها',wa:'رد على واتساب',call:'اتصال',pdf:'حفظ PDF',waText:c=>`السلام عليكم قرأت لمحة كُن عن ${c}`,org:'كُن'},
    en:{dir:'ltr',kick:'KON Glimpse',title:c=>`Three notes we prepared for ${c}`,
      lead:(n)=>`${n?`Hi ${n}\n`:''}We put this page together after a quiet look at how you show up in the market\nIt holds what stood out to us and three simple opportunities we believe can make a difference with one practical step for each`,
      read:'3 minute read',strengths:'What stood out',ops:'Three opportunities on the table',seen:'What we noticed',why:'Why it matters',step:'A step for this week',src:'Source',
      how:'How we prepared it: from public sources only such as your website, social accounts, Google Maps and reviews. No internal data, so you may well see a clearer picture than we do',
      end:'These notes are yours with no fee and no commitment\nUse them yourselves or hand them to your team\nAnd if a 20 minute call to prioritise them together would help, I am here',
      prep:'Prepared by',wa:'Reply on WhatsApp',call:'Call',pdf:'Save PDF',waText:c=>`Hello, I read the KON Glimpse for ${c}`,org:'KON Unlimited'}
  };
  const digits = p => String(p||'').replace(/[^\d+]/g,'').replace(/^\+/,'').replace(/^0(?=5)/,'966');
  const link = e => { e=String(e||'').trim(); if(!/^https?:\/\//i.test(e)) return esc(e);
    let h=e; try{ h=new URL(e).hostname.replace(/^www\./,''); }catch(x){} return `<a href="${esc(e)}" target="_blank" rel="noopener nofollow">${esc(h)}</a>`; };

  function render(d, el, opts={}){
    const t = L[d.lang]||L.ar, me=d.me||{}, ph=digits(me.phone);
    const ops=(d.ops||[]).filter(o=>o&&o.title), str=(d.strengths||[]).filter(x=>x&&x.trim());
    const nums = d.lang==='en'?['1','2','3']:['١','٢','٣'];
    const chips=[d.sector,d.city,t.read].filter(Boolean).map(x=>`<span class="lm-chip">${esc(x)}</span>`).join('');
    el.innerHTML = `<article class="lm" dir="${t.dir}" lang="${d.lang||'ar'}">
      <header class="lm-top"><img src="${opts.base||''}/kon-mark.png" alt="KON" width="111" height="30"><div class="lm-meta">${esc(d.date||'')}<br>${esc(t.prep)} ${esc(me.name||'')}</div></header>
      <div class="lm-kick">${t.kick}</div>
      <h1>${esc(t.title(d.co||'…'))}</h1>
      <p class="lm-lead">${esc(t.lead(d.contact))}</p>
      <div class="lm-chips">${chips}</div>
      ${str.length?`<h2>${t.strengths}</h2><ul class="lm-str">${str.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:''}
      <h2>${t.ops}</h2>
      ${ops.map((o,i)=>`<section class="lm-op"><div class="lm-op-h"><span class="lm-n">${nums[i]||i+1}</span><h3>${esc(o.title)}</h3></div>
        <div class="lm-rows">
          ${o.seen?`<div class="lm-row"><b>${t.seen}</b><p>${esc(o.seen)}</p></div>`:''}
          ${o.impact?`<div class="lm-row"><b>${t.why}</b><p>${esc(o.impact)}</p></div>`:''}
          ${o.step?`<div class="lm-row step"><b>${t.step}</b><p>${esc(o.step)}</p></div>`:''}
        </div>${o.evidence?`<div class="lm-src">${t.src}: ${link(o.evidence)}</div>`:''}</section>`).join('')}
      <p class="lm-how">${t.how}</p>
      <div class="lm-end"><p>${esc(t.end)}</p>
        <div class="lm-sig"><div>${esc(me.name||'')}<small>${esc([me.role,me.org||t.org].filter(Boolean).join(' · '))}</small></div>
        <div class="lm-btns">${ph?`<a class="lm-btn pri" href="https://wa.me/${ph}?text=${encodeURIComponent(t.waText(d.co||''))}" target="_blank" rel="noopener">${t.wa}</a><a class="lm-btn" href="tel:+${ph}">${t.call}</a>`:''}<button class="lm-btn" type="button" onclick="window.print()">${t.pdf}</button></div></div>
      </div>
      <div class="lm-slogan">Any challenge... Any way... Anywhere... We'll be there</div>
    </article>`;
  }
  window.Lamha = {encode, decode, render, esc, digits};
})();
