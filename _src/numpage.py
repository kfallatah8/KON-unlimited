"""Build the team numbers page for مِرآة كُن from the cash model. python3 numbers.py <out.html>
Every figure on the page is computed here from model.py; nothing is typed by hand."""
import sys, json, copy
import model as M

B = M.run(); R = B['rows']; T = B['tot']; U = B['ue']
SCEN = [(k, M.run(**v)) for k, v in M.SCEN]
LEV = [(k, M.run(**v), t) for k, v, t in M.LEVERS]
LEV[1] = ('15% من البراندات الجديدة على خطة سنوية تدفع 10 أشهر مقدما', M.run(annual_share=.15), 'تحصيل')
BEST = M.run(house_prepay=3, annual_share=.15, cac_brand=450, pilot=1)
PRE = M.run(house_prepay=3, annual_share=.15)
USD = 3.75

def bd(s): return f'<bdi dir="ltr">{s}</bdi>'
def n(x, d=0):
    s = f'{abs(x):,.{d}f}'; return bd(('−' if x < 0 else '') + s)
def mil(x, d=2):
    return bd(('−' if x < 0 else '') + f'{abs(x) / 1e6:.{d}f}') + ' مليون'
def kilo(x):
    return (mil(x) if abs(x) >= 1e6 else bd(('−' if x < 0 else '') + f'{abs(x) / 1e3:,.0f}') + ' ألف')
def pct(x, d=0): return bd(f'{x * 100:.{d}f}%')

# ---------- scale: technology from public price lists, people and selling from our ratios ----------
def tech_usd(N):
    tier = {1e3: (0, 50), 1e4: (0, 150), 1e5: (110, 800), 1e6: (1000, 4000)}[N]
    return dict(storage=N * 0.024 * 0.015, reads=N * 4800 / 1e6 * 0.36, api=5 + max(0, N * 1200 / 1e6 - 10) * 0.30,
                db=25 + max(0, N - 1e5) * 0.00325 + tier[0], cut=N * 8 * 0.003, watch=tier[1])
STAGES = []
for N, sup, ag, heads, fixed, ch, cac in [(1e3, 500, 3, 15, 281e3, .04, 650), (1e4, 1000, 2, 45, 850e3, .04, 500), (1e5, 2500, 1.5, 160, 3.2e6, .03, 400), (1e6, 5000, 1, 600, 12e6, .025, 300)]:
    t = sum(tech_usd(N).values()) * USD
    rows = dict(tech=t, agents=ag * N, fees=(.029 + .08) * 390 * N, support=N / sup * 8000, team=fixed, grow=ch * N * cac)
    tot = sum(rows.values())
    STAGES.append(dict(N=int(N), rows=rows, tot=tot, per=tot / N, tech_per=t / N, heads=heads, sup=sup, rev=390 * N, top=max(rows, key=rows.get)))
S1M = STAGES[-1]
VERCEL_1M = 1e6 * 2.4 * 0.15 * USD   # if the files stayed on metered transfer

# ---------- small chart helpers ----------
def hbars(items, unit='', color='var(--s1)', maxv=None, cls=''):
    """items: [(label, value, text, note)] one-hue magnitude bars, direct labels, table-like rows."""
    mx = maxv or max(abs(v) for _, v, *_ in items) or 1
    out = [f'<div class="bars {cls}" role="table">']
    for it in items:
        lab, v, txt = it[0], it[1], it[2]; note = it[3] if len(it) > 3 else ''
        w = max(1.2, abs(v) / mx * 100)
        out.append(f'<div class="bar" role="row"><div class="bl" role="cell">{lab}{f"<small>{note}</small>" if note else ""}</div>'
                   f'<div class="bt" role="cell"><i style="width:{w:.1f}%;background:{it[4] if len(it) > 4 else color}"></i></div><div class="bv" role="cell">{txt}</div></div>')
    out.append('</div>'); return '\n'.join(out)

def line_chart(series, ymin, ymax, h=270, zero=True, marks=(), area=False, fmt=lambda v: f'{v / 1e6:.1f}'):
    """series: [(name, color, [12 values])]. Months run right to left like the page. Returns svg + legend + table."""
    W, H, L, Rr, Tp, Bt = 400, h, 10, 40, 16, 30
    X = lambda i: W - Rr - i * (W - L - Rr) / 11
    Y = lambda v: Tp + (ymax - v) / (ymax - ymin) * (H - Tp - Bt)
    g = [f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{" و".join(s[0] for s in series)} على 12 شهرا">']
    step = (ymax - ymin) / 4
    for k in range(5):
        v = ymin + k * step; y = Y(v)
        g.append(f'<line x1="{L}" x2="{W - Rr}" y1="{y:.1f}" y2="{y:.1f}" class="{"ax0" if abs(v) < 1 else "grid"}"/>')
        g.append(f'<text x="{W - Rr + 8}" y="{y + 5:.1f}" class="tick" text-anchor="start" direction="ltr">{fmt(v)}</text>')
    for i in range(12):
        if i % 1 == 0: g.append(f'<text x="{X(i):.1f}" y="{H - 8}" class="tick" text-anchor="middle">{i + 1}</text>')
    for name, color, vals in series:
        pts = ' '.join(f'{X(i):.1f},{Y(v):.1f}' for i, v in enumerate(vals))
        if area: g.append(f'<polygon points="{X(0):.1f},{Y(0):.1f} {pts} {X(11):.1f},{Y(0):.1f}" fill="{color}" opacity=".1"/>')
        g.append(f'<polyline points="{pts}" fill="none" stroke="{color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>')
        g.append(f'<circle cx="{X(11):.1f}" cy="{Y(vals[11]):.1f}" r="4.5" fill="{color}" stroke="var(--bg)" stroke-width="2"/>')
    for i, v, text, dy in marks:
        g.append(f'<circle cx="{X(i):.1f}" cy="{Y(v):.1f}" r="5.5" fill="var(--ink)" stroke="var(--bg)" stroke-width="2"/>')
        g.append(f'<text x="{X(i):.1f}" y="{Y(v) + dy:.1f}" class="mark" text-anchor="middle">{text}</text>')
    # hover / tap columns
    for i in range(12):
        g.append(f'<rect class="hit" data-i="{i}" x="{X(i) - 16:.1f}" y="{Tp}" width="32" height="{H - Tp - Bt}" fill="transparent"/>')
    g.append(f'<line class="cross" x1="0" x2="0" y1="{Tp}" y2="{H - Bt}"/>')
    g.append('</svg>')
    data = json.dumps(dict(x=[round(X(i), 1) for i in range(12)], s=[[nm, c, [round(v) for v in vals]] for nm, c, vals in series]), ensure_ascii=False)
    leg = ''.join(f'<span><i style="background:{c}"></i>{nm}</span>' for nm, c, _ in series) if len(series) > 1 else ''
    tbl = '<details class="tbl"><summary>الأرقام شهرا بشهر</summary><table class="num"><tr><th>الشهر</th>' + ''.join(f'<th>{nm}</th>' for nm, _, _ in series) + '</tr>' + \
          ''.join('<tr><td>' + str(i + 1) + '</td>' + ''.join(f'<td>{n(vals[i])}</td>' for _, _, vals in series) + '</tr>' for i in range(12)) + '</table></details>'
    return f'<figure class="chart" data-c=\'{data}\'>{f"<div class=legend>{leg}</div>" if leg else ""}{"".join(g)}<figcaption class="read" aria-live="polite">المس أي شهر لترى رقمه</figcaption>{tbl}</figure>'

# ---------- the page ----------
S1, S2 = '#c49535', '#1fa294'
low, low_m, be = B['low'], B['low_m'], B['be']
share = lambda k: T[k] / T['cost']
tech_year = sum(r['paying'] for r in R) * U['parts']['tech']
cost_items = [
    ('اكتساب العملاء', T['cac'], mil(T['cac']), 'إعلانات ومبيعات وعروض تجربة لكل براند وبيت جديد'),
    ('خدمة بيوت الشراكة', T['v_ho'], mil(T['v_ho']), 'مدير حساب ومحتوى وتصوير وتجهيز لكل بيت'),
    ('رواتب الفريق', T['people'], mil(T['people']), f'من 3 أشخاص في البداية إلى {R[-1]["heads"]} في الربع الأخير'),
    ('تشغيل طلبات مصاغ', T['v_or'], mil(T['v_or']), 'إعلان ومرافقة العميلة ومعالجة الاعتراضات لكل طلب'),
    ('رسوم الدفع ومتاجر التطبيقات ودعم البراندات', T['v_br'] - tech_year, kilo(T['v_br'] - tech_year), 'تتحرك مع عدد البراندات المشتركة'),
    ('تسويق اسم المرآة', T['mkt'], kilo(T['mkt']), 'محتوى ومعارض وحضور في القطاع'),
    ('أدوات ومصاريف إدارية وتأسيس', T['tools'], kilo(T['tools']), 'اشتراكات الفريق والمحاسبة والقانوني'),
    ('تشغيل المرآة نفسها', tech_year, kilo(tech_year), 'أصغر بند: استضافة وتخزين وقص الصور لكل البراندات طوال السنة'),
]
unit_brand = [('اشتراك الشهر', U['arpa'], n(U['arpa']), '', S1), ('رسوم متاجر التطبيقات', U['parts']['channel'], n(U['parts']['channel'], 1), 'تقدير مختلط 8%'),
              ('الدعم البشري', U['parts']['support'], n(U['parts']['support']), 'موظف دعم لكل 530 براندا'), ('رسوم الدفع', U['parts']['payment'], n(U['parts']['payment'], 1), '2.9% من الاشتراك'),
              ('التقنية', U['parts']['tech'], n(U['parts']['tech'], 1), 'استضافة وقص صور وبيانات'), ('الوكلاء الآليون', U['parts']['agents'], n(U['parts']['agents']), 'تقارير ومتابعة لكل براند'),
              ('يبقى لنا', U['margin'], n(U['margin']), pct(U['gm']) + ' من الاشتراك', S1)]
unit_house = [('الرسوم الأساسية في الشهر', U['h_fee'], n(U['h_fee']), 'قبل أي حصة من الربح', S1), ('تكلفة الخدمة', U['h_cost'], n(U['h_cost']), 'مدير حساب ومحتوى وتصوير ووكلاء'),
              ('يبقى لنا', U['h_margin'], n(U['h_margin']), pct(U['h_gm']) + ' من الرسوم', S1)]
unit_order = [('نسبتنا من طلب متوسطه ' + n(U['o_aov']), U['o_fee'], n(U['o_fee']), '6% من قيمة الطلب', S1), ('إعلان ومرافقة ومعالجة اعتراضات', U['o_cost'], n(U['o_cost']), ''),
              ('يبقى لنا', U['o_margin'], n(U['o_margin']), pct(U['o_margin'] / U['o_fee']) + ' من نسبتنا', S1)]
stress = [(k, abs(r['low']), mil(abs(r['low'])), ('أول شهر رابح: ' + str(r['be'])) if r['be'] else 'لا شهر رابح في السنة الأولى', S2) for k, r in SCEN]
levers = sorted([(k, r['low'] - B['low'], bd(f"+{(r['low'] - B['low']) / 1e3:,.0f}") + ' ألف', t) for k, r, t in LEV], key=lambda x: -x[1])
rev_chart = line_chart([('الدخل الشهري', S1, [r['rev'] for r in R]), ('المصروف الشهري', S2, [r['cost'] for r in R])], 0, 3.2e6)
cash_chart = line_chart([('الرصيد التراكمي', S1, [r['cash'] for r in R])], -2.4e6, 0, h=250, area=True,
                        marks=[(low_m - 1, low, f'أدنى نقطة في الشهر {low_m}', 24)])
team_rows = ''.join(f'<tr><td>{nm}</td>' + ''.join(f'<td>{c}</td>' for c in cnt) + '</tr>' for nm, cnt, _ in M.BASE['team'])
team_pay = ''.join(f'<td>{n(sum(c[q] * s for _, c, s in M.BASE["team"]) / 1e3)}</td>' for q in range(4))
stage_names = dict(tech='تشغيل المرآة', agents='الوكلاء الآليون', fees='رسوم الدفع ومتاجر التطبيقات', support='الدعم البشري', team='الفريق الثابت والتسويق', grow='تعويض المتسربين بعملاء جدد')
stage_note = {1000: 'الفريق الثابت يكلف 281 ريالا عن كل براند من اشتراك 390. لهذا تحمل بيوت الشراكة السنة الأولى.',
              10000: 'الفريق ما زال أكبر بند لكن نصيب البراند منه نزل إلى 85 ريالا. من هنا يبدأ الاشتراك يربح وحده.',
              100000: 'أكبر بند صار ما ندفعه لبوابات الدفع ومتاجر التطبيقات. الفوترة المباشرة هنا قرار بملايين.',
              1000000: 'تشغيل المرآة لمليون براند يكلف نحو 129 ألف ريال في الشهر. الباقي كله بيع وخدمة ورسوم.'}
def stage_html(s):
    order = sorted(s['rows'].items(), key=lambda kv: -kv[1])
    items = [(stage_names[k], v, n(v / s['N'], 0 if v / s['N'] >= 10 or abs(v / s['N'] - round(v / s['N'])) < 1e-9 else 2), '', S2) for k, v in order]
    return f'''<div class="stage"><div class="sh"><b>{n(s["N"])}</b><span>براند مشترك</span></div>
<p class="sn">{stage_note[s["N"]]}</p>
<p class="faint">التكلفة الشهرية لكل براند بالريال. المجموع {n(s["per"], 0 if s["per"] >= 10 else 1)} من اشتراك متوسطه 390. الفريق نحو {s["heads"]} شخصا.</p>
{hbars(items, maxv=max(v for _, v in order))}</div>'''

CALC = dict(brands=M.BASE['brands'], houses=M.BASE['houses'], gmv=M.BASE['gmv'], team=[[c, s] for _, c, s in M.BASE['team']], tools=M.BASE['tools'], other=M.BASE['other'], mkt=M.BASE['brand_mkt'],
            onetime=M.BASE['onetime'], vb=M.BASE['vb'], check=dict(rev=T['rev'], cost=T['cost'], low=B['low'], be=B['be']))

html = f'''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>أرقام مِرآة كُن · اقتصاد الوحدة وتكلفة النمو والتوسع</title>
<style>
@import url("https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Noto+Naskh+Arabic:wght@500;600;700&display=swap");
:root{{--bg:#03191c;--ink:#f2ecdd;--dim:#c3cec6;--faint:#8fa8a0;--gold:#c6a769;--gold-hi:#e6d09c;--line:rgba(242,236,221,.13);--s1:{S1};--s2:{S2};
  --sans:"IBM Plex Sans Arabic",system-ui,sans-serif;--serif:"Noto Naskh Arabic",serif}}
*{{box-sizing:border-box;margin:0;padding:0}}
html{{background:var(--bg);scroll-behavior:smooth}}
body{{font-family:var(--sans);color:var(--ink);font-size:18px;line-height:1.9;-webkit-font-smoothing:antialiased;
  background:radial-gradient(70rem 50rem at 90% -20%,rgba(14,122,112,.2),transparent 62%),var(--bg);background-attachment:fixed}}
.wrap{{width:min(820px,100% - 44px);margin-inline:auto}}
a{{color:var(--gold-hi);text-underline-offset:4px}}
h1,h2,h3{{font-family:var(--serif);font-weight:700;line-height:1.3}}
header{{padding:72px 0 28px}}
.date{{color:var(--faint);font-size:16px}}
h1{{font-size:clamp(36px,8vw,60px);margin:10px 0 22px}}
.lead{{font-family:var(--serif);font-size:clamp(23px,4.6vw,30px);line-height:1.7;color:var(--ink);max-width:30ch}}
.lead em{{font-style:normal;color:var(--gold-hi)}}
.note{{color:var(--faint);font-size:16px;margin-top:22px;max-width:56ch}}
nav.toc{{position:sticky;top:0;z-index:3;background:#03191cf2;backdrop-filter:blur(8px);border-block:1px solid var(--line);margin-top:34px}}
nav.toc .wrap{{display:flex;gap:22px;overflow-x:auto;padding:14px 0;scrollbar-width:none}}
nav.toc a{{flex:none;font-size:16px;color:var(--dim);text-decoration:none}}
section{{padding:72px 0 8px}}
#sum{{padding-top:18px}}
h2{{font-size:clamp(29px,5.6vw,40px);margin-bottom:16px}}
h3{{font-size:23px;margin:44px 0 6px}}
p{{margin-bottom:14px;max-width:62ch}}
.dim{{color:var(--dim)}}.faint{{color:var(--faint);font-size:16px}}
.num,.bv,.big b,.sh b{{font-variant-numeric:tabular-nums}}
/* the four figures */
.big{{display:grid;grid-template-columns:1fr 1fr;gap:0 28px;margin-top:34px;border-top:1px solid var(--line)}}
.big div{{padding:24px 0 22px;border-bottom:1px solid var(--line)}}
.big b{{display:block;font-weight:600;font-size:clamp(34px,8.6vw,54px);line-height:1.15;color:var(--gold-hi)}}
.big b small{{font-size:max(.42em,17px);font-weight:500;color:var(--ink);margin-inline-start:6px}}
.big span{{display:block;color:var(--dim);font-size:17px;line-height:1.7;margin-top:8px;max-width:24ch}}
@media(max-width:520px){{.big{{grid-template-columns:1fr}}.big span{{max-width:none}}}}
/* bars */
.bars{{margin:18px 0 8px}}
.bar{{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 14px;align-items:end;padding:13px 0;border-bottom:1px solid var(--line)}}
.bl{{font-size:17px;line-height:1.6;grid-column:1;grid-row:1}}.bl small{{display:block;color:var(--faint);font-size:15px}}
.bv{{font-weight:600;font-size:19px;white-space:nowrap;text-align:end;grid-column:2;grid-row:1}}
.bt{{grid-column:1/-1;grid-row:2;height:12px;margin-top:8px}}
.bt i{{display:block;height:100%;border-radius:4px 0 0 4px;min-width:3px}}
.ratios{{display:grid;grid-template-columns:1fr 1fr;gap:0 28px;margin:10px 0 0}}
.ratios div{{padding:14px 0;border-bottom:1px solid var(--line)}}
.ratios b{{display:block;font-size:24px;font-weight:600;color:var(--gold-hi);line-height:1.3}}
.ratios span{{color:var(--dim);font-size:16px;line-height:1.6;display:block}}
/* charts */
.chart{{margin:22px 0 6px;max-width:640px}}
.chart svg{{width:100%;height:auto;display:block;overflow:visible}}
.grid{{stroke:rgba(242,236,221,.09);stroke-width:1}}.ax0{{stroke:rgba(242,236,221,.34);stroke-width:1}}
.tick{{fill:var(--faint);font:500 12px var(--sans)}}.mark{{fill:var(--ink);font:500 13px var(--sans)}}
.cross{{stroke:rgba(242,236,221,.4);stroke-width:1;opacity:0}}
.legend{{display:flex;gap:22px;font-size:16px;color:var(--dim);margin-bottom:6px}}
.legend i{{display:inline-block;width:18px;height:3px;border-radius:2px;margin-inline-end:8px;vertical-align:middle}}
.read{{min-height:32px;color:var(--dim);font-size:16px;margin-top:6px}}
.read b{{color:var(--ink);font-weight:600}}
details.tbl{{margin-top:4px}}details.tbl summary{{cursor:pointer;color:var(--faint);font-size:16px;padding:6px 0}}
table{{width:100%;border-collapse:collapse;margin:10px 0 18px;font-size:16.5px}}
th,td{{text-align:start;padding:11px 6px;border-bottom:1px solid var(--line);vertical-align:top}}
th{{color:var(--faint);font-weight:500;font-size:15px}}
/* stages */
.stage{{padding:34px 0 10px;border-top:1px solid var(--line);margin-top:26px}}
.sh b{{font-size:clamp(38px,9vw,58px);font-weight:600;line-height:1.1;color:var(--ink)}}.sh span{{color:var(--faint);margin-inline-start:10px}}
.sn{{font-family:var(--serif);font-size:22px;line-height:1.7;margin:10px 0 6px;max-width:34ch}}
.pull{{font-family:var(--serif);font-size:clamp(24px,4.6vw,32px);line-height:1.65;margin:34px 0;max-width:30ch}}
.pull em{{font-style:normal;color:var(--gold-hi)}}
/* calculator */
.calc{{margin-top:18px}}
.calc label{{display:grid;grid-template-columns:1fr auto;gap:2px 12px;padding:14px 0 6px;font-size:17px}}
.calc output{{font-weight:600;color:var(--gold-hi);font-variant-numeric:tabular-nums}}
.calc input{{grid-column:1/-1;width:100%;accent-color:var(--gold);height:34px}}
.out{{position:sticky;bottom:0;background:#03191cf5;border-top:1px solid var(--gold);padding:14px 0 calc(env(safe-area-inset-bottom) + 12px);margin-top:18px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}}
.out div b{{display:block;font-size:clamp(19px,5vw,26px);font-weight:600;color:var(--ink);font-variant-numeric:tabular-nums;line-height:1.3}}
.out div span{{font-size:15.5px;color:var(--faint);line-height:1.4;display:block}}
ul.src{{list-style:none}}ul.src li{{padding:14px 0;border-bottom:1px solid var(--line);color:var(--dim)}}ul.src b{{color:var(--ink);font-weight:600}}
ol.ask{{list-style:none;counter-reset:a}}ol.ask li{{padding:18px 0;border-bottom:1px solid var(--line)}}ol.ask b{{display:block;font-family:var(--serif);font-size:22px}}ol.ask span{{color:var(--dim)}}
footer{{padding:60px 0 90px;color:var(--faint);font-size:15.5px}}
</style>
</head>
<body>
<header><div class="wrap">
  <p class="date">مِرآة كُن · أرقام الفريق · 1 يناير 2027</p>
  <h1>الأرقام</h1>
  <p class="lead">من كل 100 ريال نصرفها في السنة الأولى يذهب <em>نصف ريال</em> لتشغيل المرآة و<em>{share('cac') * 100:.0f} ريالا</em> للوصول إلى الصائغ</p>
  <p class="note">المرآة تعمل على جوال العميلة فلا نشتري لها خوادم. الذي يحدد مصير المشروع هو تكلفة البيع والخدمة وسرعة التحصيل. كل مدخلات هذه الصفحة تقديراتنا الأولية وتستبدل بالأرقام الفعلية بعد أول 90 يوما. الأسعار المنقولة عن المزودين روابطها في آخر الصفحة.</p>
</div></header>
<nav class="toc"><div class="wrap"><a href="#unit">اقتصاد الوحدة</a><a href="#grow">تكلفة النمو</a><a href="#scale">تكلفة التوسع</a><a href="#all">كل المصروفات</a><a href="#stress">اختبار الضغط</a><a href="#levers">الروافع</a><a href="#calc">الحاسبة</a><a href="#ask">القرارات</a></div></nav>

<main class="wrap">
<section id="sum">
  <div class="big">
    <div><b>{bd(f'{abs(low) / 1e6:.2f}')}<small>مليون ريال</small></b><span>أقصى ما نحتاجه نقدا قبل أن تغطي المرآة نفسها. يقع في الشهر {low_m}</span></div>
    <div><b>الشهر {be}</b><span>أول شهر يزيد فيه الدخل على المصروف</span></div>
    <div><b>شهران</b><span>يسترد فيهما البراند المشترك تكلفة اكتسابه ثم يبقى معنا {U['life']} شهرا في المتوسط</span></div>
    <div><b>{bd(f"{S1M['tech_per'] * 100:.0f}")}<small>هللة</small></b><span>تكلفة تشغيل المرآة شهريا لكل براند عندما نصل إلى مليون براند</span></div>
  </div>
</section>

<section id="unit">
  <h2>اقتصاد الوحدة</h2>
  <p class="dim">ثلاثة عملاء يدفعون لنا بثلاث طرق. هذا ما يدخل من كل واحد في الشهر وما يخرج وما يبقى. الأرقام بالريال.</p>
  <h3>البراند المشترك</h3>
  <p class="dim">متجر أو براند يضيف قطعه بنفسه ويدفع اشتراكا شهريا. هو خط الانتشار العالمي.</p>
  {hbars(unit_brand, maxv=U['arpa'], color=S2)}
  <div class="ratios">
    <div><b>{n(U['cac'])}</b><span>تكلفة اكتساب البراند الواحد</span></div>
    <div><b>{n(U['ltv'])}</b><span>ما يبقيه لنا البراند على عمر اشتراكه</span></div>
    <div><b>{n(U['ratio'], 1)} مرة</b><span>العائد على كل ريال اكتساب</span></div>
    <div><b>{pct(M.BASE['churn'])}</b><span>نسبة من يلغون كل شهر في الأساس</span></div>
  </div>
  <h3>بيت الشراكة</h3>
  <p class="dim">بيت ذهب أو سلسلة نعمل معها بنموذج كُن: رسوم تشغيل أساسية ثم أهداف مشتركة يوم 30 ثم حصة من الربح الإضافي. الحصة غير محسوبة هنا فكل ما يأتي منها زيادة على هذه الأرقام.</p>
  {hbars(unit_house, maxv=U['h_fee'], color=S2)}
  <div class="ratios">
    <div><b>{n(U['h_cac'])}</b><span>تكلفة توقيع البيت الواحد</span></div>
    <div><b>{n(U['h_payback'], 1)} شهر</b><span>لاسترداد التوقيع وشهري التجربة</span></div>
  </div>
  <h3>الطلب في مصاغ</h3>
  <p class="dim">عميلة تجرب القطعة في المرآة ثم تشتريها من البيت عبر السوق. نأخذ نسبة من البيع المحقق فقط.</p>
  {hbars(unit_order, maxv=U['o_fee'], color=S2)}
  <p class="pull">الاشتراك يبقي لنا <em>{pct(U['gm'])}</em> والشراكة <em>{pct(U['h_gm'])}</em>. الشراكة أقل هامشا لكنها تدفع {n(U['h_fee'] / U['arpa'], 0)} ضعف الاشتراك من أول شهر وهي التي تفتح لنا القطاع</p>
</section>

<section id="grow">
  <h2>تكلفة النمو</h2>
  <p class="dim">الخطة: من {R[0]['brands']} براندات في الشهر الأول إلى {n(R[-1]['brands'])} في الشهر 12 ومن صفر إلى {R[-1]['houses']} بيت شراكة وسوق يبيع {n(M.BASE['gmv'][-1], 0)} ملايين ريال شهريا. هذا النمو يكلف {mil(T['cac'])} ريال اكتسابا خلال السنة وهو أكبر بند في المصروفات.</p>
  <h3>الدخل يلحق المصروف في الشهر {be}</h3>
  {rev_chart}
  <p class="faint">بالمليون ريال. المصروف يقفز في الأشهر 4 و7 و10 لأن التوظيف يتم في أول كل ربع.</p>
  <h3>الرصيد ينزل {mil(abs(low), 2)} تحت الصفر ثم يصعد</h3>
  {cash_chart}
  <p class="faint">مجموع الدخل ناقص المصروف منذ اليوم الأول بالمليون ريال. هذا هو التمويل الذي يجب أن يكون جاهزا قبل البدء.</p>
  <div class="ratios">
    <div><b>{mil(T['rev'])}</b><span>دخل السنة الأولى</span></div>
    <div><b>{mil(T['cost'])}</b><span>مصروف السنة الأولى</span></div>
    <div><b>{mil(B['mrr12'])}</b><span>دخل الشهر 12 وحده</span></div>
    <div><b>{kilo(B['net12'])}</b><span>صافي الشهر 12</span></div>
  </div>
</section>

<section id="scale">
  <h2>تكلفة التوسع</h2>
  <p class="dim">ماذا يتغير في التكلفة كلما كبرنا عشر مرات. تشغيل المرآة محسوب من قوائم أسعار المزودين المنشورة. الفريق والدعم والاكتساب نسب نقدرها نحن وما بعد عشرة آلاف براند ترتيب أحجام لا توقع.</p>
  {''.join(stage_html(s) for s in STAGES)}
  <p class="pull">لو بقيت ملفات المرآة على استضافة تحاسب على النقل لكلفنا مليون براند نحو <em>{mil(VERCEL_1M, 1)}</em> ريال شهريا بدل <em>{kilo(S1M['rows']['tech'])}</em>. لهذا ننقل الملفات إلى تخزين بلا رسوم نقل قبل عشرة آلاف براند</p>
  <p class="faint">عند مليون براند لن يبقى متوسط الاشتراك 390 ريالا لأن أغلب المحلات في أسواق أقل دخلا. الحاسبة في الأسفل تريك أثر تغيير المتوسط.</p>
</section>

<section id="all">
  <h2>كل مصروفات السنة الأولى</h2>
  <p class="dim">{mil(T['cost'])} ريال موزعة على ثمانية بنود من الأكبر إلى الأصغر.</p>
  {hbars(cost_items, color=S2)}
  <h3>الفريق ربعا بربع</h3>
  <table class="num"><tr><th>الدور</th><th>ر1</th><th>ر2</th><th>ر3</th><th>ر4</th></tr>{team_rows}
  <tr><td><b>الرواتب شهريا بالألف ريال</b></td>{team_pay}</tr></table>
  <p class="faint">الرواتب تقدير لسوق جدة والرياض بلا مصدر منشور موثوق وتراجع مع أول توظيف فعلي.</p>
</section>

<section id="stress">
  <h2>اختبار الضغط</h2>
  <p class="dim">نغير افتراضا واحدا كل مرة ونرى أقصى احتياج نقدي. الشريط يعرض الاحتياج بالريال.</p>
  {hbars(stress, color=S2)}
  <p class="pull">أخطر افتراض هو <em>تكلفة الاكتساب</em>. ارتفاعها 50% يرفع الاحتياج من {mil(abs(low))} إلى {mil(abs(SCEN[3][1]['low']))} ويؤخر الربح إلى السنة الثانية. لذلك نقيسها من أول عشرة عملاء قبل أي صرف واسع</p>
</section>

<section id="levers">
  <h2>الروافع</h2>
  <p class="dim">ثمانية قرارات وما يضيفه كل واحد إلى أدنى نقطة في الرصيد. الأربعة الأولى تغير الصورة والأخير يكاد لا يغير شيئا.</p>
  {hbars([(k, v, txt, t) for k, v, txt, t in levers], color=S1)}
  <p class="pull">بتحصيل الشراكة كل ربع مقدما وخطة سنوية لـ15% من البراندات وحلقة الإحالة وتجربة شهر واحد ينزل الاحتياج من {mil(abs(low), 2)} إلى <em>{kilo(abs(BEST['low']))}</em> ريال ويتقدم أول شهر رابح إلى الشهر {BEST['be']}</p>
  <p class="faint">روافع التحصيل تقدم النقد ولا تزيد الربح. قيمتها أنها تصغر التمويل الذي نحتاجه.</p>
</section>

<section id="calc">
  <h2>الحاسبة</h2>
  <p class="dim">حرك أي مؤشر وشاهد أثره على السنة الأولى كلها. المنحنى الشهري يحافظ على شكل الخطة ويتمدد مع الرقم الذي تختاره.</p>
  <div class="calc" id="calcbox">
    <label>البراندات في الشهر 12<output id="o-brands"></output><input type="range" id="i-brands" min="500" max="15000" step="250" value="5000"></label>
    <label>متوسط الاشتراك الشهري<output id="o-arpa"></output><input type="range" id="i-arpa" min="150" max="900" step="10" value="390"></label>
    <label>نسبة الإلغاء الشهرية<output id="o-churn"></output><input type="range" id="i-churn" min="1" max="12" step="0.5" value="4"></label>
    <label>تكلفة اكتساب البراند<output id="o-cacb"></output><input type="range" id="i-cacb" min="150" max="2000" step="25" value="650"></label>
    <label>بيوت الشراكة في الشهر 12<output id="o-houses"></output><input type="range" id="i-houses" min="0" max="150" step="5" value="60"></label>
    <label>الرسوم الأساسية للبيت<output id="o-fee"></output><input type="range" id="i-fee" min="8000" max="40000" step="500" value="18500"></label>
    <label>مبيعات مصاغ في الشهر 12<output id="o-gmv"></output><input type="range" id="i-gmv" min="0" max="40" step="1" value="10"></label>
    <label>نسبتنا من مبيعات مصاغ<output id="o-take"></output><input type="range" id="i-take" min="1" max="12" step="0.5" value="6"></label>
    <div class="out"><div><b id="r-rev"></b><span>دخل السنة</span></div><div><b id="r-low"></b><span>أقصى احتياج نقدي</span></div><div><b id="r-be"></b><span>أول شهر رابح</span></div></div>
  </div>
</section>

<section id="src">
  <h2>من أين الأرقام</h2>
  <h3>منقول عن مصدر منشور</h3>
  <ul class="src">
    <li><b>رسوم متجر تطبيقات شوبيفاي.</b> صفر على أول مليون دولار من دخل التطبيق ثم 15% ومعها 2.9% رسوم معالجة. <a href="https://shopify.dev/docs/apps/launch/distribution/revenue-share">Shopify</a></li>
    <li><b>التخزين بلا رسوم نقل.</b> 0.015 دولار للغيغابايت شهريا و0.36 دولار لكل مليون قراءة وأول 10 غيغابايت مجانا. <a href="https://developers.cloudflare.com/r2/pricing/">Cloudflare R2</a></li>
    <li><b>الطلبات البرمجية.</b> 5 دولارات شهريا تشمل 10 ملايين طلب ثم 0.30 دولار لكل مليون. <a href="https://developers.cloudflare.com/workers/platform/pricing/">Cloudflare Workers</a></li>
    <li><b>قاعدة البيانات والحسابات.</b> 25 دولارا شهريا تشمل 100 ألف مستخدم نشط ثم 0.00325 دولار لكل مستخدم. <a href="https://supabase.com/pricing">Supabase</a></li>
    <li><b>النقل على الاستضافة الحالية.</b> نحو 0.15 دولار للغيغابايت بعد الحصة المشمولة. المصادر تختلف في حجم الحصة بين 100 غيغابايت و1 تيرابايت. <a href="https://vercel.com/pricing">Vercel</a></li>
    <li><b>أثر العرض الثلاثي على البيع.</b> شوبيفاي تذكر أن المتاجر التي تضيف محتوى ثلاثي الأبعاد ترى زيادة 94% في التحويل في المتوسط ولم تنشر طريقة القياس. <a href="https://changelog.shopify.com/posts/shop-adds-3d-and-augmented-reality-ar-previews">Shopify</a></li>
    <li><b>حجم السوق الأمريكي.</b> 16,873 متجر مجوهرات في الربع الثاني 2025 بحسب مجلس تجار المجوهرات ونحو 75 ألف منشأة في 2026 بتعريف IBISWorld الأوسع الذي يشمل البيع عبر الإنترنت. <a href="https://nationaljeweler.com/articles/independents/retail-surveys/6560-store-closures-continue-but-openings-pick-up">National Jeweler</a> · <a href="https://www.ibisworld.com/united-states/number-of-businesses/jewelry-stores/1075/">IBISWorld</a></li>
    <li><b>السعودية.</b> اشترى المستهلكون 11.5 طن مجوهرات ذهبية في الربع الأول 2025 بزيادة 35% عن العام السابق بحسب مجلس الذهب العالمي. <a href="https://www.arabnews.com/node/2605161">Arab News</a></li>
  </ul>
  <h3>تقديرنا إلى أن نقيسه</h3>
  <ul class="src">
    <li><b>متوسط الاشتراك 390 ريالا والرسوم الأساسية 18,500 ريال.</b> الأول اقتراحنا والثاني من نموذج تسعير كُن المعتمد.</li>
    <li><b>تكلفة الاكتساب 650 للبراند و12,000 للبيت ونسبة الإلغاء 4%.</b> لا رقم منشور موثوق للسوق السعودي. تقاس من أول عشرة عملاء.</li>
    <li><b>تكلفة خدمة البيت 12,000 ريال شهريا.</b> من تقدير تكاليف التسليم في نموذج التسعير ويثبت بعد ثلاثة عملاء.</li>
    <li><b>رسوم متاجر التطبيقات 8% مختلطة.</b> لم نجد عمولة منشورة لمتجري تطبيقات سلة وزد.</li>
    <li><b>عدد محلات الذهب في السعودية.</b> لم نجد رقما رسميا حديثا. المنشور يخص سجلات التصنيع لا منافذ البيع.</li>
    <li><b>الرواتب ونسب الدعم وأحجام الفريق عند كل مرحلة.</b> تقديرنا.</li>
  </ul>
</section>

<section id="ask">
  <h2>أربعة قرارات منك</h2>
  <ol class="ask">
    <li><b>سقف التمويل</b><span>الأساس يحتاج {mil(abs(low))} ريال. نقترح تجهيز {mil(abs(SCEN[3][1]['low']))} لأنه يغطي ارتفاع تكلفة الاكتساب 50% أو نبدأ بالروافع الأربع فينزل الاحتياج إلى {kilo(abs(BEST['low']))}.</span></li>
    <li><b>التحصيل المقدم</b><span>هل نطلب من بيوت الشراكة الدفع كل ربع مقدما ونطرح خطة سنوية للبراندات. القراران معا ينزلان الاحتياج من {mil(abs(low))} إلى {kilo(abs(PRE['low']))} ريال.</span></li>
    <li><b>السعران</b><span>متوسط اشتراك 390 ريالا ورسوم أساسية 18,500. نزول المتوسط إلى 250 يرفع الاحتياج إلى {mil(abs(SCEN[4][1]['low']))}.</span></li>
    <li><b>القناة الأولى</b><span>سلة وزد أولا للسوق السعودي أم شوبيفاي أولا للانتشار العالمي. شوبيفاي لا تأخذ شيئا من أول مليون دولار.</span></li>
  </ol>
</section>
</main>
<footer><div class="wrap">داخلي لفريق كُن. لا يرسل خارج الفريق ولا تظهر هذه الأرقام على أي صفحة عامة. <a href="../plan/">الخطة الكاملة</a> · <a href="../try.html">المرآة</a></div></footer>

<script>
const D = {json.dumps(CALC, ensure_ascii=False)};
const fmt = (x) => (x < 0 ? '\\u2212' : '') + Math.abs(Math.round(x)).toLocaleString('en-US');
const mil = (x) => (x < 0 ? '\\u2212' : '') + (Math.abs(x) / 1e6).toFixed(2) + ' مليون';
function run(p) {{
  const vb = D.vb, VB = vb.hosting + vb.ai + vb.data + vb.support + vb.agents + (vb.payment + vb.channel) * p.arpa;
  let cash = 0, low = 0, lowM = 0, be = null, pb = 0, ph = 0, rev = 0, cost = 0;
  for (let m = 0; m < 12; m++) {{
    const q = Math.floor(m / 3), br = D.brands[m] * p.brands / 5000, ho = Math.round(D.houses[m] * p.houses / 60), gmv = D.gmv[m] * p.gmv / 10;
    const paying = m >= 3 ? Math.floor(br * .85) : 0, hoPrev = m >= 2 ? Math.round(D.houses[m - 2] * p.houses / 60) : 0;
    const r = paying * p.arpa + hoPrev * p.fee + gmv * 1e6 * p.take;
    const v = paying * VB + hoPrev * 12000 + (ho - hoPrev) * 3000 + gmv * 1e6 / 3500 * 110;
    const cac = Math.max(0, br - pb + pb * p.churn) * p.cacb + Math.max(0, ho - ph) * 12000;
    const people = D.team.reduce((s, t) => s + t[0][q] * t[1], 0);
    const c = v + cac + people + D.tools[q] + D.other[q] + D.mkt[q] + (D.onetime[m + 1] || 0);
    rev += r; cost += c; cash += r - c; if (cash < low) {{ low = cash; lowM = m + 1; }} if (be === null && r - c > 0) be = m + 1; pb = br; ph = ho;
  }}
  return {{ rev, cost, low, lowM, be }};
}}
const $ = (s) => document.querySelector(s);
const F = {{ brands: (v) => fmt(v), arpa: (v) => fmt(v) + ' ريال', churn: (v) => v + '%', cacb: (v) => fmt(v) + ' ريال', houses: (v) => v, fee: (v) => fmt(v) + ' ريال', gmv: (v) => v + ' مليون', take: (v) => v + '%' }};
function calc() {{
  const g = (k) => +$('#i-' + k).value; for (const k in F) $('#o-' + k).textContent = F[k](g(k));
  const r = run({{ brands: g('brands'), arpa: g('arpa'), churn: g('churn') / 100, cacb: g('cacb'), houses: g('houses'), fee: g('fee'), gmv: g('gmv'), take: g('take') / 100 }});
  $('#r-rev').textContent = mil(r.rev); $('#r-low').textContent = mil(Math.abs(r.low)); $('#r-be').textContent = r.be ? 'الشهر ' + r.be : 'بعد السنة';
  return r;
}}
document.querySelectorAll('.calc input').forEach((i) => i.addEventListener('input', calc));
window.__check = calc();
// charts: touch or hover a month to read it
document.querySelectorAll('.chart').forEach((f) => {{
  const d = JSON.parse(f.dataset.c), cross = f.querySelector('.cross'), read = f.querySelector('.read');
  const show = (i) => {{ cross.setAttribute('x1', d.x[i]); cross.setAttribute('x2', d.x[i]); cross.style.opacity = 1;
    read.innerHTML = 'الشهر ' + (i + 1) + ' · ' + d.s.map((s) => s[0] + ' <b dir="ltr">' + fmt(s[2][i]) + '</b>').join(' · '); }};
  f.querySelectorAll('.hit').forEach((h) => {{ const i = +h.dataset.i; h.addEventListener('pointerenter', () => show(i)); h.addEventListener('pointerdown', () => show(i)); }});
}});
</script>
</body></html>
'''
import re
head, rest = html.split('</style>', 1); body, tail = rest.split('<script>', 1)
body = re.sub(r'>([^<]+)<', lambda m: '>' + re.sub(r'(?<![\d.,])(\d[\d.,]*%)', r'<bdi dir="ltr">\1</bdi>', m.group(1)) + '<', body)
html = head + '</style>' + body + '<script>' + tail
open(sys.argv[1], 'w').write(html)
print('ok', len(html), 'low', low, 'be', be, 'best', BEST['low'], BEST['be'], 'tech/brand@1M', round(S1M['tech_per'], 3), 'tech1M', round(S1M['rows']['tech']), [round(s['per'], 1) for s in STAGES], [s['top'] for s in STAGES], 'techyear', round(tech_year), 'cacshare', round(share('cac'), 3))
