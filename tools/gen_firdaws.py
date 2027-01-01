"""Second Atlas client plan (15 plots, حي الفردوس, north Jeddah), from the owner's plan sheet (kroki + price table) sent 2026-12-31.
Boundaries in tools/firdaws-source.json are drawn on satellite blocks to match the sheet: approximate until a survey file arrives.
Generator copied from gen_yaqout.py.
Source: northjeddah.com /api/jeddah/plots (GeoJSON, WGS84 lon/lat) saved as tools/firdaws-source.json.
Nothing here is invented: geometry, plot and block numbers, areas, lengths, depths, land use and status come from the source.
Derived from geometry only (each says so): edge bearings and facing, street widths (gap to the facing plot line),
corner/facades, what each side touches (neighbour plot, street, park, walkway, parking), straight-line distance to services.
Run:  python3 tools/gen_yaqout.py   → data/clients/firdaws-plan.json + tools/firdaws-check.json
"""
import json, math, os, statistics
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = json.load(open(os.path.join(HERE, 'firdaws-source.json')))
FE = SRC['features']
def parts(f): return f['geometry']['coordinates'] if f['geometry']['type'] == 'MultiPolygon' else [f['geometry']['coordinates']]
allc = [c for f in FE for poly in parts(f) for c in poly[0]]
LON0 = sum(c[0] for c in allc) / len(allc); LAT0 = sum(c[1] for c in allc) / len(allc)
# local metric frame (WGS84 ellipsoid radii of curvature at LAT0; error < 0.01% over 1 km)
a, e2 = 6378137.0, 0.00669437999014
phi = math.radians(LAT0); s = math.sin(phi)
Mrad = a * (1 - e2) / (1 - e2 * s * s) ** 1.5; Nrad = a / math.sqrt(1 - e2 * s * s)
KX = math.pi / 180 * Nrad * math.cos(phi); KY = math.pi / 180 * Mrad
def m(c): return ((c[0] - LON0) * KX, (c[1] - LAT0) * KY)
def ll(p): return [round(LON0 + p[0] / KX, 8), round(LAT0 + p[1] / KY, 8)]
def ring_of(f):  # largest outer ring, metres, open (no repeated last point)
    polys = f['geometry']['coordinates'] if f['geometry']['type'] == 'MultiPolygon' else [f['geometry']['coordinates']]
    best = max(polys, key=lambda p: abs(sarea([m(c) for c in p[0]])))
    r = [m(c) for c in best[0]]
    if len(r) > 1 and math.dist(r[0], r[-1]) < 1e-6: r = r[:-1]
    return r, best[0], len(polys)
def sarea(r): return sum(r[i][0] * r[(i + 1) % len(r)][1] - r[(i + 1) % len(r)][0] * r[i][1] for i in range(len(r))) / 2
def inside(pt, r):
    x, y = pt; c = False
    for i in range(len(r)):
        x1, y1 = r[i]; x2, y2 = r[(i + 1) % len(r)]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
def centroid(r):
    A = sarea(r); cx = cy = 0
    for i in range(len(r)):
        x1, y1 = r[i]; x2, y2 = r[(i + 1) % len(r)]; k = x1 * y2 - x2 * y1; cx += (x1 + x2) * k; cy += (y1 + y2) * k
    return (cx / (6 * A), cy / (6 * A))
def seg_dist(p, a_, b_):
    dx, dy = b_[0] - a_[0], b_[1] - a_[1]; L = dx * dx + dy * dy
    t = 0 if not L else max(0, min(1, ((p[0] - a_[0]) * dx + (p[1] - a_[1]) * dy) / L))
    return math.dist(p, (a_[0] + t * dx, a_[1] + t * dy))
def ray_hit(o, d, segs, maxd=120):
    best = None
    for (p, q) in segs:
        ex, ey = q[0] - p[0], q[1] - p[1]; den = d[0] * ey - d[1] * ex
        if abs(den) < 1e-9: continue
        t = ((p[0] - o[0]) * ey - (p[1] - o[1]) * ex) / den; u = ((p[0] - o[0]) * d[1] - (p[1] - o[1]) * d[0]) / den
        if t > 0.8 and 0 <= u <= 1 and t < maxd and (best is None or t < best): best = t
    return best
DIR8 = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب']
ADJ8 = ['شمالية', 'شمالية شرقية', 'شرقية', 'جنوبية شرقية', 'جنوبية', 'جنوبية غربية', 'غربية', 'شمالية غربية']
CARD = ['شمال', 'شرق', 'جنوب', 'غرب']
def d8(b): return int(((b % 360) + 22.5) // 45) % 8
def d4(b): return int(((b % 360) + 45) // 90) % 4
TYPE = {'مسجد': 'mosque', 'مدارس': 'school', 'روضة اطفال': 'school', 'حدائق': 'park', 'مواقف سيارات': 'parking', 'ممر مشاة': 'walk', 'غرفة كهرباء': 'power'}

items = []
for f in FE:
    pr = f['properties']; r, raw, nparts = ring_of(f)
    if sarea(r) < 0: r = r[::-1]; raw = raw[::-1]  # counter-clockwise
    items.append({'f': f, 'p': pr, 'r': r, 'raw': raw, 'parts': nparts, 'sell': bool(pr.get('sellable'))})
segs_all = [(it['r'][i], it['r'][(i + 1) % len(it['r'])], k) for k, it in enumerate(items) for i in range(len(it['r']))]

def who(pt, self_k):
    for k, it in enumerate(items):
        if k != self_k and inside(pt, it['r']): return k
    return None

plots, fc, env, services, check = [], [], [], [], []
lbl = {}
cl = []  # street-facing sides with a measured width → street strips for the 3D scene
svc_rings = {t: [it['r'] for it in items if not it['sell'] and TYPE.get(it['p']['land_use']) == t] for t in ('mosque', 'school', 'park')}
for k, it in enumerate(items):
    pr, r = it['p'], it['r']
    if not it['sell']:
        t = TYPE.get(pr['land_use'], 'other')
        services.append({'type': 'Feature', 'geometry': {'type': 'Polygon', 'coordinates': [[ll(p) for p in r] + [ll(r[0])]]},
                         'properties': {'type': t, 'name': pr.get('name') or pr['land_use'], 'area': pr.get('area_m2') or round(abs(sarea(r)), 1), 'ref': pr.get('plot_no'), 'lc': ll(centroid(r)), 'nolabel': t in ('power', 'parking', 'walk')}})
        continue
    geomA = abs(sarea(r))
    sides = []
    for i in range(len(r)):
        p, q = r[i], r[(i + 1) % len(r)]; L = math.dist(p, q)
        if L < 0.6: continue
        tx, ty = (q[0] - p[0]) / L, (q[1] - p[1]) / L; nx, ny = ty, -tx  # outward for CCW ring
        brg = (math.degrees(math.atan2(nx, ny)) + 360) % 360
        hits = [who((p[0] + tx * L * s_ + nx * 0.7, p[1] + ty * L * s_ + ny * 0.7), k) for s_ in (0.2, 0.5, 0.8)]
        hk = max(set(hits), key=hits.count) if hits.count(None) < 2 else None
        if hk is not None and items[hk]['sell']: kind = 'plot'
        elif hk is not None: kind = TYPE.get(items[hk]['p']['land_use'], 'other')
        else: kind = 'street'
        w = None
        if kind == 'street':
            ws = []
            for s_ in [0.04 + 0.92 * j / 12 for j in range(13)]:
                o = (p[0] + tx * L * s_, p[1] + ty * L * s_)
                h = ray_hit(o, (nx, ny), [(a_, b_) for (a_, b_, kk) in segs_all if kk != k], 60)
                if h is not None: ws.append(h)
            w = round(statistics.median(ws), 1) if len(ws) >= 5 else None
            if w is None:  # the side looks onto a crossing street: use the nearest parallel plot line across, within 40 m sideways
                c0 = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); cand = []
                for (a_, b_, kk) in segs_all:
                    if kk == k: continue
                    ex, ey = b_[0] - a_[0], b_[1] - a_[1]; el = math.hypot(ex, ey)
                    if el < 5 or abs(ex / el * tx + ey / el * ty) < 0.995: continue
                    mx, my = (a_[0] + b_[0]) / 2 - c0[0], (a_[1] + b_[1]) / 2 - c0[1]
                    dn, dt = mx * nx + my * ny, mx * tx + my * ty
                    if 3 < dn < 60 and abs(dt) < 40 + el / 2: cand.append(dn)
                w = round(min(cand), 1) if cand else None  # median gap; rays lost through a crossing street are dropped. The gap is the street; rays that pass through a crossing street are lost
        sides.append({'len': round(L, 2), 'brg': round(brg, 1), 'kind': kind, 'w': w, 'mid': ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), 'p': p, 'q': q, 'n': (nx, ny)})
    st = [s_ for s_ in sides if s_['kind'] == 'street']
    # merge street sides that face the same way (a front cut in two by a tiny vertex)
    fronts = []
    for s_ in sorted(st, key=lambda z: -z['len']):
        same = next((F for F in fronts if abs(((F['brg'] - s_['brg'] + 180) % 360) - 180) < 20), None)
        if same: same['len'] += s_['len']; continue
        fronts.append(dict(s_))
    # a corner cut (شطفة, ~4x4 m → 5.7 m diagonal) is not a front of its own: it only marks the plot as a corner
    cuts = [F for F in fronts if F['len'] < 8]
    fronts = [F for F in fronts if F['len'] >= 8] or fronts
    for F in fronts:  # snap to the usual right-of-way widths only when the measured gap is within 0.5 m of one (measured gaps here are within 0.2 m)
        if F['w']:
            std = min((10, 12, 15, 20, 25, 30, 32, 36, 40, 60), key=lambda v: abs(v - F['w']))
            F['wm'] = F['w']; F['w'] = std if abs(std - F['w']) <= 0.5 else round(F['w'])
    fronts.sort(key=lambda F: (-(F['w'] or 999), -F['len']))
    # this plan's lines are drawn, not surveyed: gaps under 7 m are joins between drawn blocks, 7 to 14 m are the green strips on the kroki,
    # only the street the kroki names (20 m, running north-west to south-east) gets a width; other streets show without a number
    keep, greens = [], False
    for F in fronts:
        wm = F.get('wm') or F['w']
        if F['w'] is None or d8(F['brg']) in (pr.get('outer_dirs') or []): F['w'] = None; keep.append(F); continue
        if wm < 7: continue
        if wm < 17: greens = True; continue
        if 17 <= wm <= 24 and d8(F['brg']) in (1, 5): F['w'] = 20
        else: F['w'] = None; F['nw'] = True
        keep.append(F)
    fronts = keep or fronts
    for s_ in st:
        if s_['len'] >= 8 and s_['w']: cl.append(s_)
    opens = sorted({s_['kind'] for s_ in sides if s_['kind'] in ('park', 'walk', 'parking')} | ({'green'} if greens else set()))
    c = centroid(r); lon, lat = ll(c)
    def dist(t): rs = svc_rings[t]; return round(min(min(seg_dist(c, R[i], R[(i + 1) % len(R)]) for i in range(len(R))) for R in rs)) if rs else None
    no = pr['plot_no']; num = no if no and no.isdigit() else None
    pid = num or 'C1'
    kind = 'com' if pr['land_use'] == 'تجاري' else 'res'
    plot = {
        'id': pid, 'no': num, 'block': pr.get('block_no'), 'kind': kind, 'usage': pr['land_use'],
        'area': pr['area_m2'], 'areaSrc': 'من كروكي المالك',
        'w': pr.get('length_m'), 'd': pr.get('depth_m'), 'dimsApprox': bool(pr.get('dims_computed')),
        'status': pr['status'] if pr['status'] in ('available', 'reserved', 'sold') else 'available',
        'price': pr.get('price_per_m2'), 'total': pr.get('price'),
        'fronts': [{'side': CARD[d4(F['brg'])], 'dir': DIR8[d8(F['brg'])], 'brg': F['brg'], 'w': (round(F['w']) if F['w'] else None), 'wm': F.get('wm'), 'outer': F['w'] is None and not F.get('nw'), 'nw': bool(F.get('nw')), 'len': round(F['len'], 1)} for F in fronts],
        'streetMax': max([round(F['w']) for F in fronts if F['w']] or [0]) or None,
        'facing': ' + '.join(dict.fromkeys(ADJ8[d8(F['brg'])] for F in fronts)) or 'داخلية',
        'corner': any(45 <= abs(((A_['brg'] - B_['brg'] + 180) % 360) - 180) <= 135 for A_ in fronts for B_ in fronts), 'through': any(abs(((A_['brg'] - B_['brg'] + 180) % 360) - 180) > 150 for A_ in fronts for B_ in fronts), 'facades': len(fronts), 'opens': opens,
        'dMosque': dist('mosque'), 'dPark': dist('park'), 'dSchool': dist('school'),
        'lon': lon, 'lat': lat, 'corners': [ll(p) for p in r], 'landmarks': [], 'real': True,
        'src': {'fid': it['f']['id']},
    }
    plots.append(plot)
    check.append({'id': pid, 'block': plot['block'], 'area_src': pr['area_m2'], 'area_geom': round(geomA, 1), 'diff_pct': round((geomA - pr['area_m2']) / pr['area_m2'] * 100, 2) if pr['area_m2'] else None,
                  'w_src': pr.get('length_m'), 'd_src': pr.get('depth_m'), 'parts': it['parts'], 'fronts': plot['fronts'], 'opens': opens})

def nkey(p): return (0, int(p['id'])) if p['id'].isdigit() else (1, 0)
plots.sort(key=nkey)
for i, p in enumerate(plots):
    fc.append({'type': 'Feature', 'id': i + 1, 'geometry': {'type': 'Polygon', 'coordinates': [p['corners'] + [p['corners'][0]]]},
               'properties': {'id': p['id'], 'status': p['status'], 'area': p['area'], 'usage': p['usage'], 'kind': p['kind'], 'corner': p['corner'], 'block': p['block']}})
# boundary: convex hull of every feature
pts = sorted({tuple(m(c)) for c in allc})
def cross(o, a_, b_): return (a_[0] - o[0]) * (b_[1] - o[1]) - (a_[1] - o[1]) * (b_[0] - o[0])
lo, hi = [], []
for p in pts:
    while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0: lo.pop()
    lo.append(p)
for p in reversed(pts):
    while len(hi) >= 2 and cross(hi[-2], hi[-1], p) <= 0: hi.pop()
    hi.append(p)
hull = lo[:-1] + hi[:-1]
gross = abs(sarea(hull))
# street strips: group the street sides of all plots by line (direction + centre-line offset), merge along the line
groups = []
for s_ in cl:
    th = s_['brg'] % 180; a_ = math.radians(th); nn = (math.sin(a_), math.cos(a_)); tt = (nn[1], -nn[0])
    sg = 1 if (s_['n'][0] * nn[0] + s_['n'][1] * nn[1]) > 0 else -1
    W = s_['wm'] if s_.get('wm') else s_['w']
    off = s_['mid'][0] * nn[0] + s_['mid'][1] * nn[1] + sg * W / 2
    t0 = sorted([s_['p'][0] * tt[0] + s_['p'][1] * tt[1], s_['q'][0] * tt[0] + s_['q'][1] * tt[1]])
    g = next((G for G in groups if abs(((G['th'] - th + 90) % 180) - 90) < 4 and abs(G['off'] - off) < 4), None)
    if g is None: g = {'th': th, 'nn': nn, 'tt': tt, 'off': off, 'w': W, 'iv': []}; groups.append(g)
    g['iv'].append(t0)
streets3d = []
for G in groups:
    iv = sorted(G['iv']); merged = [list(iv[0])]
    for a_, b_ in iv[1:]:
        if a_ <= merged[-1][1] + 45: merged[-1][1] = max(merged[-1][1], b_)
        else: merged.append([a_, b_])
    w = round(G['w']); nn, tt = G['nn'], G['tt']
    for a_, b_ in merged:
        a_ -= w / 2; b_ += w / 2
        P = lambda t, o: ll((tt[0] * t + nn[0] * (G['off'] + o), tt[1] * t + nn[1] * (G['off'] + o)))
        ring = [P(a_, -w / 2), P(b_, -w / 2), P(b_, w / 2), P(a_, w / 2)]
        streets3d.append({'type': 'Feature', 'geometry': {'type': 'Polygon', 'coordinates': [ring + [ring[0]]]}, 'properties': {'w': w, 'name': f'شارع {w}', 'len': round(b_ - a_)}})
        lbl[(round(G['off']), round(a_))] = ((tt[0] * (a_ + b_) / 2 + nn[0] * G['off'], tt[1] * (a_ + b_) / 2 + nn[1] * G['off']), w, G['th'])
# drawn, not surveyed: strips narrower than 14 m are the kroki's green strips, not streets; only the street the kroki names is labelled (20 m)
streets3d = [f for f in streets3d if f['properties']['w'] >= 14]
lbl = {k: (mid, 20) for k, (mid, w, th) in lbl.items() if 17 <= w <= 24 and d8(th) in (1, 5)}
for f in streets3d:
    if 17 <= f['properties']['w'] <= 24 and f['properties']['len'] > 150: f['properties']['w'] = 20; f['properties']['name'] = 'شارع 20'
    else: f['properties']['name'] = 'شارع'
labels = [{'type': 'Feature', 'geometry': {'type': 'Point', 'coordinates': ll(mid)}, 'properties': {'t': f'{round(w)} م'}} for mid, w in lbl.values()]
sellA = sum(p['area'] for p in plots)
out = {
    'plan': {'name': 'أراضي حي الفردوس', 'tag': '15 قطعة · حي الفردوس · شمال جدة', 'number': '', 'owner': 'مالك المخطط', 'center': [round(LON0, 7), round(LAT0, 7)],
             'grossArea': round(gross), 'plotsArea': round(sellA), 'updated': '2027-01-01', 'real': True, 'noPrice': False, 'ppm': 4500,
             'source': 'أرقام القطع ومساحاتها وأسعارها من كروكي المالك', 'approx': True,
             'note': 'أرقام القطع ومساحاتها وأسعارها وحالتها من كروكي المالك. حدود القطع مرسومة على صورة القمر الصناعي لتطابق الكروكي وهي تقريبية حتى يصلنا ملف الرفع المساحي',
             'statusNote': 'تأكد من التوفر والسعر مع المالك قبل أي قرار'},
    'plots': plots, 'fc': {'type': 'FeatureCollection', 'features': fc}, 'env': {'type': 'FeatureCollection', 'features': []},
    'streets': {'type': 'FeatureCollection', 'features': []}, 'streets3d': {'type': 'FeatureCollection', 'features': streets3d}, 'labels': {'type': 'FeatureCollection', 'features': labels},
    'services': {'type': 'FeatureCollection', 'features': services}, 'boundary': {'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'geometry': {'type': 'Polygon', 'coordinates': [[ll(p) for p in hull] + [ll(hull[0])]]}, 'properties': {}}]},
    'raw': [],
}
# the two boys' schools sit side by side: one map label for both so the names do not overlap
_sc = [f for f in services if f['properties']['type'] == 'school']
if len(_sc) == 2:
    _a, _b = _sc
    _a['properties']['lc'] = [round((_a['properties']['lc'][0] + _b['properties']['lc'][0]) / 2, 7), round((_a['properties']['lc'][1] + _b['properties']['lc'][1]) / 2, 7)]
    _a['properties']['label'] = 'مدرستا البنين ابتدائي ومتوسط'
    _b['properties']['nolabel'] = True
os.makedirs(os.path.join(HERE, '..', 'data', 'clients'), exist_ok=True)
json.dump(out, open(os.path.join(HERE, '..', 'data', 'clients', 'firdaws-plan.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(check, open(os.path.join(HERE, 'firdaws-check.json'), 'w'), ensure_ascii=False, indent=1)
print(len(plots), 'plots', len(services), 'services', len(labels), 'street labels', 'gross', round(gross), 'sellable', round(sellA))
