import json, sys, urllib.parse, os, html
sys.path.insert(0, os.path.dirname(__file__))
from data import AR, EN, FONTSHARE, FS_STATIC
from pairs import PAIRS, MARKS, MARK_EN, CRIT
meta = {f['family']: f for f in json.load(open(sys.argv[1]))['familyMetadataList']}
OUT = sys.argv[2]

def gspec(fam):
    f = meta[fam]; ax = {a['tag']: a for a in f.get('axes', [])}
    keys = [k for k in sorted(ax) if k in ('opsz','wdth','wght','SOFT','WONK')]
    if keys:
        # Google wants lowercase-first ordering: uppercase axes after? css2 requires alphabetical with lowercase first
        keys = sorted(keys, key=lambda k: (k.isupper(), k))
        vals = ",".join(f"{int(ax[k]['min']) if ax[k]['min'].is_integer() else ax[k]['min']}..{int(ax[k]['max'])}" for k in keys)
        return f"{fam}:{','.join(keys)}@{vals}"
    ws = sorted({int(w) for w in f['fonts'] if w.isdigit()})
    return fam + (":wght@" + ";".join(map(str, ws)) if ws and ws != [400] else "")

def info(fam):
    if fam in FONTSHARE:
        return dict(src="fs", url=f"https://api.fontshare.com/v2/css?f[]={FONTSHARE[fam]}@{'400' if fam in FS_STATIC else '1'}&display=swap", designers=["Indian Type Foundry"], wdth=None)
    f = meta[fam]; ax = {a['tag']: a for a in f.get('axes', [])}
    return dict(src="gf", spec=gspec(fam), designers=f.get('designers', []), wdth=[ax['wdth']['min'], ax['wdth']['max']] if 'wdth' in ax else None,
                wght=[ax['wght']['min'], ax['wght']['max']] if 'wght' in ax else sorted({int(w) for w in f['fonts'] if w.isdigit()}), year=(f.get('dateAdded') or '')[:4])

used = set()
for p in PAIRS:
    for k in ('ar_h','ar_s','ar_b','mark','en_h','en_b'): used.add(p[k][0])
for m in MARKS: used.add(m[0]); used.add(MARK_EN[m[0]])
used |= {"Noto Naskh Arabic","IBM Plex Sans Arabic","Instrument Serif","Zain","Alexandria"}
gf = sorted(u for u in used if u not in FONTSHARE)
fs = sorted(u for u in used if u in FONTSHARE)
gurl = "https://fonts.googleapis.com/css2?" + "&".join("family=" + urllib.parse.quote(gspec(u), safe=':@;,.') for u in gf) + "&display=swap"
fslinks = "\n".join(f'<link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]={FONTSHARE[u]}@{"400" if u in FS_STATIC else "1"}&amp;display=swap">' for u in fs)

lib = dict(ar=[dict(n=a, g=b, r=c, d=e, **info(a)) for a, b, c, e in AR],
           en=[dict(n=a, g=b, r=c, d=e, **info(a)) for a, b, c, e in EN])
E = html.escape

BS={"Markazi Text":1.2,"Amiri":1.12,"Noto Naskh Arabic":1.05,"Lateef":1.25,"Beiruti":1.12}
def fb(t): return ff(t)+f"font-size:{BS.get(t[0],1)}em;"
def ff(t): return f"font-family:'{t[0]}';font-weight:{t[1]};" + (f"font-variation-settings:{t[2]};" if t[2] else "")

def pair_html(i, p):
    bars = "".join(f'<li><span>{c}</span><i style="--v:{s}"></i><b>{s}</b></li>' for c, s in zip(CRIT, p['scores']))
    total = sum(p['scores'])
    tag = {1: "توصيتي الأولى", 2: "البديل الأجرأ", 3: "الأكثر تفردا"}.get(p['rec'], "")
    spec = [("الشعار", p['mark']), ("العنوان", p['ar_h']), ("العنوان الفرعي", p['ar_s']), ("النص", p['ar_b']), ("English headline", p['en_h']), ("English text", p['en_b'])]
    specs = "".join(f'<li><span>{a}</span><b style="font-family:\'{t[0]}\'">{t[0]}</b><em>{t[1]}</em></li>' for a, t in spec)
    return f'''
<article class="pair" id="p-{p['id']}" data-total="{total}">
  <div class="stage">
    <div class="bar"><span class="mk" style="{ff(p['mark'])}">كُن</span><span class="tagline" style="{ff(p['ar_s'])}">لحلول الأعمال</span><span class="sp"></span><span class="btn-s" style="{ff(p['ar_s'])}">ابدأ</span></div>
    <h3 class="hl" style="{ff(p['ar_h'])}">مهما كان التحدي<br><span class="g">نكون معك</span></h3>
    <p class="sub" style="{ff(p['ar_s'])}">نقرأ عملك ونبني معك ما ينقصه<br>ونبقى حتى تظهر النتيجة</p>
    <div class="row"><span class="btn" style="{ff(p['ar_s'])}">ابدأ من وضعك</span><span class="num"><b style="{ff(p['ar_h'])}">+80</b><span style="{ff(p['ar_b'])}">دراسة حالة منجزة</span></span></div>
    <div class="read">
      <h4 style="{ff(p['ar_h'])}">كيف نعمل</h4>
      <p style="{fb(p['ar_b'])}">ندخل عملك كما يدخله عميلك ونرى ما لا يراه من يعيش داخله كل يوم ثم نبني معك ما ينقصه خطوة بعد خطوة وبعد أن ترى النتيجة بنفسك تحدد أنت قيمة ما قدمناه</p>
    </div>
    <div class="en" dir="ltr">
      <h4 style="{ff(p['en_h'])}">Any challenge. Any way. Anywhere. We’ll be there.</h4>
      <p style="{ff(p['en_b'])}">We read your business, build what it lacks, and stay until the result shows.</p>
    </div>
    <div class="foot"><span style="{ff(p['mark'])}">كُن</span><small style="{ff(p['en_h'])}">KON Unlimited</small></div>
  </div>
  <aside class="card">
    {('<p class="k">' + tag + '</p>') if tag else ''}
    <h3>{p['name']}</h3>
    <p class="why">{p['why']}</p>
    <p class="mind"><b>علم النفس</b> {p['mind']}</p>
    <ul class="spec">{specs}</ul>
    <ul class="score">{bars}</ul>
    <p class="tot">المجموع {total} من 60</p>
    <p class="nt">{p['note']}</p>
    <button class="ghost" data-try='{json.dumps(dict(ah=p['ar_h'][0], ahw=p['ar_h'][1], ab=p['ar_b'][0], eh=p['en_h'][0], eb=p['en_b'][0]))}'>افتحها في المختبر</button>
  </aside>
</article>'''

pairs = "".join(pair_html(i, p) for i, p in enumerate(PAIRS))
marks = "".join(f'<figure><div class="m" style="{ff(m)}">كُن</div><div class="me" style="font-family:\'{MARK_EN[m[0]]}\'">KON</div><figcaption>{m[0]} {m[1]}{(" · عرض " + m[2].split()[-1]) if "wdth" in m[2] else ""}{" · الحالي" if m[0]=="Alexandria" else ""}</figcaption></figure>' for m in MARKS)

tpl = open(os.path.join(os.path.dirname(__file__), 'page.html'), encoding='utf-8').read()
out = (tpl.replace('%%GURL%%', E(gurl)).replace('<link rel="stylesheet" href="%%FSURL%%">', fslinks).replace('%%PAIRS%%', pairs)
          .replace('%%MARKS%%', marks).replace('%%LIB%%', json.dumps(lib, ensure_ascii=False))
          .replace('%%NAR%%', str(len(AR))).replace('%%NEN%%', str(len(EN))))
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(out)
print('ok', len(out), len(gf), len(fs))
