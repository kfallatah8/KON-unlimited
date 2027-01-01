"""مِرآة كُن — year-one cash model (team only). All figures in SAR. python3 model.py
Every input is an assumption to be replaced by measured numbers after the first 90 days."""
import json, copy
BASE = dict(
    brands=[10, 20, 30, 80, 170, 300, 600, 1000, 1500, 2500, 3700, 5000],   # live self-serve brands at month end
    houses=[0, 0, 3, 6, 10, 15, 22, 30, 40, 48, 55, 60],                    # houses inside a KON partnership (trial included)
    gmv=[0, 0, 0, 0, .2, .5, 1, 2, 3.5, 5, 7.5, 10],                        # مصاغ sales, M SAR / month
    arpa=390, pay_share=.85, free_months=3, churn=.04,
    base_fee=18500, pilot=2, house_cost=12000, pilot_cost=3000,
    take=.06, aov=3500, order_cost=110,
    cac_brand=650, cac_house=12000,
    vb=dict(hosting=2, ai=1.5, data=1, payment=.029, support=15, agents=3, channel=.08),   # per paying brand / month
    team=[("تطوير", [1, 2, 4, 6], 18000), ("مبيعات وحسابات", [1, 2, 4, 7], 12000), ("دعم وتجهيز القطع", [0, 1, 3, 5], 8000),
          ("محتوى وتصوير", [1, 1, 2, 3], 9000), ("تصميم وتجربة", [0, 1, 1, 2], 14000), ("تشغيل ومالية", [0, 0, 1, 2], 13000)],
    tools=[2000, 5000, 12000, 25000], other=[3000, 8000, 20000, 35000], brand_mkt=[8000, 25000, 60000, 120000],
    onetime={1: 25000, 4: 20000, 7: 40000, 10: 30000},
    annual_share=0, house_prepay=1, hire_lag=0,
)
def vb_of(A):
    vb = A['vb']; return vb['hosting'] + vb['ai'] + vb['data'] + vb['support'] + vb['agents'] + (vb['payment'] + vb['channel']) * A['arpa']
def run(**ov):
    A = copy.deepcopy(BASE)
    for k, v in ov.items():
        if k == 'vb': A['vb'].update(v)
        else: A[k] = v
    VB = vb_of(A); rows = []; cash = 0; low = 0; low_m = 0; be = None; pb = ph = 0; prev_pay = 0; prev_hp = 0
    annual = []; hcoh = []
    for m in range(12):
        q = max(0, m // 3 - A['hire_lag'])
        paying = int(A['brands'][m] * A['pay_share']) if m >= A['free_months'] else 0
        new_pay = max(0, paying - prev_pay * (1 - A['churn'])); a = A['annual_share'] * new_pay; annual.append(a)
        on_annual = sum(annual[max(0, m - 11):])
        saas = (paying - on_annual) * A['arpa'] + a * A['arpa'] * 10
        hp = A['houses'][m - A['pilot']] if m >= A['pilot'] else 0
        hcoh.append(max(0, hp - prev_hp)); k = A['house_prepay']
        hrev = sum(c * A['base_fee'] * k for i, c in enumerate(hcoh) if (m - i) % k == 0)
        orders = A['gmv'][m] * 1e6 / A['aov']
        rev = dict(saas=saas, houses=hrev, market=A['gmv'][m] * 1e6 * A['take'])
        v_br = paying * VB; v_ho = hp * A['house_cost'] + (A['houses'][m] - hp) * A['pilot_cost']; v_or = orders * A['order_cost']
        newb = max(0, A['brands'][m] - pb + pb * A['churn']); newh = max(0, A['houses'][m] - ph)
        cac = newb * A['cac_brand'] + newh * A['cac_house']
        people = sum(c[q] * s for _, c, s in A['team'])
        extra = A['tools'][m // 3] + A['other'][m // 3] + A['brand_mkt'][m // 3] + A['onetime'].get(m + 1, 0)
        r = sum(rev.values()); cost = v_br + v_ho + v_or + cac + people + extra; net = r - cost; cash += net
        if cash < low: low, low_m = cash, m + 1
        if be is None and net > 0: be = m + 1
        rows.append(dict(m=m + 1, brands=A['brands'][m], paying=paying, houses=A['houses'][m], hp=hp, orders=round(orders), saas=round(saas), hrev=round(hrev), market=round(rev['market']), rev=round(r),
                         v_br=round(v_br), v_ho=round(v_ho), v_or=round(v_or), cac=round(cac), people=people, mkt=A['brand_mkt'][m // 3], tools=A['tools'][m // 3] + A['other'][m // 3] + A['onetime'].get(m + 1, 0),
                         cost=round(cost), net=round(net), cash=round(cash), heads=sum(c[q] for _, c, s in A['team'])))
        pb, ph, prev_pay, prev_hp = A['brands'][m], A['houses'][m], paying, hp
    T = {k: sum(r[k] for r in rows) for k in ('rev', 'saas', 'hrev', 'market', 'v_br', 'v_ho', 'v_or', 'cac', 'people', 'mkt', 'tools', 'cost', 'net')}
    vb = A['vb']
    ue = dict(arpa=A['arpa'], VB=round(VB, 1), parts=dict(channel=round(vb['channel'] * A['arpa'], 1), payment=round(vb['payment'] * A['arpa'], 1), support=vb['support'], agents=vb['agents'], tech=vb['hosting'] + vb['ai'] + vb['data']),
              margin=round(A['arpa'] - VB, 1), gm=round(1 - VB / A['arpa'], 3), life=round(1 / A['churn']), ltv=round((A['arpa'] - VB) / A['churn']), cac=A['cac_brand'],
              payback=round(A['cac_brand'] / (A['arpa'] - VB), 1), ratio=round((A['arpa'] - VB) / A['churn'] / A['cac_brand'], 1),
              h_fee=A['base_fee'], h_cost=A['house_cost'], h_margin=A['base_fee'] - A['house_cost'], h_gm=round(1 - A['house_cost'] / A['base_fee'], 3), h_cac=A['cac_house'], h_pilot=A['pilot'] * A['pilot_cost'],
              h_payback=round((A['cac_house'] + A['pilot'] * A['pilot_cost']) / (A['base_fee'] - A['house_cost']), 1),
              o_aov=A['aov'], o_fee=A['aov'] * A['take'], o_cost=A['order_cost'], o_margin=A['aov'] * A['take'] - A['order_cost'])
    return dict(rows=rows, tot=T, low=round(low), low_m=low_m, be=be, ue=ue, mrr12=rows[-1]['rev'], net12=rows[-1]['net'], end=rows[-1]['cash'])
HALF = dict(brands=[x // 2 for x in BASE['brands']], houses=[0, 0, 2, 3, 5, 8, 11, 15, 20, 24, 28, 30], gmv=[x / 2 for x in BASE['gmv']])
SCEN = [('الأساس', {}), ('نصف النمو في الخطوط الثلاثة', HALF), ('تسرب البراندات 8% شهريا بدل 4%', dict(churn=.08)), ('تكلفة الاكتساب أعلى 50%', dict(cac_brand=975, cac_house=18000)),
        ('متوسط الاشتراك 250 بدل 390', dict(arpa=250)), ('نسبة مصاغ 3% بدل 6%', dict(take=.03)), ('كل ما سبق معا', dict(churn=.08, cac_brand=975, cac_house=18000, arpa=250, take=.03, **HALF))]
LEVERS = [('بيوت الشراكة تدفع كل ربع سنة مقدما', dict(house_prepay=3), 'تحصيل'), ('ثلث البراندات الجديدة على خطة سنوية (10 أشهر مقدما)', dict(annual_share=.33), 'تحصيل'),
          ('تأخير كل توظيف ربع سنة', dict(hire_lag=1), 'مصروف'), ('حلقة الإحالة تنزل تكلفة اكتساب البراند من 650 إلى 450', dict(cac_brand=450), 'اكتساب'),
          ('فوترة مباشرة تنزل رسوم متاجر التطبيقات من 8% إلى 3%', dict(vb=dict(channel=.03)), 'هامش'), ('تجربة البيت شهر واحد بدل شهرين', dict(pilot=1), 'تحصيل'),
          ('المشاركة تنزل تكلفة الطلب في مصاغ من 110 إلى 80', dict(order_cost=80), 'هامش'), ('القص على جهاز البراند بدل الخادم', dict(vb=dict(ai=.3)), 'هامش')]
if __name__ == '__main__':
    b = run()
    for r in b['rows']: print({k: r[k] for k in ('m', 'paying', 'hp', 'rev', 'cost', 'net', 'cash', 'heads')})
    print('TOTAL', b['tot']); print('low', b['low'], 'at', b['low_m'], 'breakeven', b['be'], 'MRR12', b['mrr12'], 'end', b['end']); print(b['ue'])
    for k, v in SCEN: r = run(**v); print(k, dict(rev=r['tot']['rev'], low=r['low'], low_m=r['low_m'], be=r['be'], net12=r['net12'], end=r['end']))
    for k, v, t in LEVERS: r = run(**v); print(k, 'low', r['low'] - b['low'], 'end', r['end'] - b['end'], 'be', r['be'])
    both = run(house_prepay=3, annual_share=.33, cac_brand=450, vb=dict(channel=.03)); print('top4', both['low'], both['low_m'], both['be'], both['end'])
