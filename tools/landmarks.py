"""Main Jeddah landmarks + useful places near each client plan, written into the client plan files.
Landmark points: OpenStreetMap via Nominatim, looked up 2027-01-01 (tools/landmarks.py keeps the list).
Nearby places: tools/nearby-osm.json, Nominatim category search within ~4 km of each plan (named places only).
Distances are straight lines; drive minutes are an estimate (straight line × 1.35 at 50 km/h, no traffic) and say so.
Run after gen_*.py:  python3 tools/landmarks.py
"""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
LM = [  # name, kind, lat, lon, why it matters to a buyer
    ('مطار الملك عبدالعزيز الدولي', 'air', 21.6672665, 39.1711670, 'السفر والأعمال'),
    ('قطار الحرمين · محطة المطار', 'rail', 21.6585156, 39.1746303, 'مكة والمدينة بالقطار'),
    ('قطار الحرمين · محطة السليمانية', 'rail', 21.5167190, 39.2462714, 'مكة والمدينة بالقطار'),
    ('مدينة الملك عبدالله الرياضية', 'sport', 21.7632215, 39.1643374, 'المباريات والفعاليات الكبرى'),
    ('برج جدة', 'tower', 21.7343081, 39.0829041, 'أكبر مشروع قيد الإنشاء في شمال جدة'),
    ('كورنيش أبحر', 'sea', 21.7356151, 39.1227450, 'البحر والمطاعم'),
    ('رد سي مول', 'mall', 21.6277503, 39.1113299, 'تسوق'),
    ('مول العرب', 'mall', 21.6327088, 39.1560708, 'تسوق'),
    ('جامعة جدة', 'uni', 21.9032960, 39.2581440, 'تعليم جامعي'),
    ('مستشفى الملك فيصل التخصصي', 'health', 21.5590946, 39.1484778, 'رعاية تخصصية'),
    ('جامعة الملك عبدالعزيز', 'uni', 21.4934146, 39.2485449, 'تعليم جامعي'),
    ('جدة التاريخية (البلد)', 'heritage', 21.4860371, 39.1876960, 'التراث والسياحة'),
]
CAT = {'hospital': 'مستشفى', 'clinic': 'مستوصف', 'school': 'مدرسة', 'university': 'كلية وجامعة', 'mall': 'مول', 'supermarket': 'تموينات', 'fuel': 'محطة وقود', 'park': 'حديقة وممشى', 'mosque': 'مسجد', 'pharmacy': 'صيدلية', 'cafe': 'مقهى'}
def hav(a, b):
    R = 6371.0088; p1, p2 = math.radians(a[0]), math.radians(b[0]); dp = p2 - p1; dl = math.radians(b[1] - a[1])
    return 2 * R * math.asin(math.sqrt(math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2))
def mins(km): return max(2, round(km * 1.35 / 50 * 60))
NEAR = json.load(open(os.path.join(HERE, 'nearby-osm.json')))
for slug in ('firdaws', 'yaqout'):
    fp = os.path.join(HERE, '..', 'data', 'clients', slug + '-plan.json'); d = json.load(open(fp))
    c = (d['plan']['center'][1], d['plan']['center'][0])
    lms = sorted([{'n': n, 'k': k, 'lat': la, 'lon': lo, 'why': w, 'km': round(hav(c, (la, lo)), 1), 'min': mins(hav(c, (la, lo)))} for n, k, la, lo, w in LM], key=lambda x: x['km'])
    d['plan']['landmarks'] = lms
    seen, per, near = set(), {}, []
    for x in NEAR.get(slug, []):
        nm = (x['name'] or '').strip()
        if not nm or x['m'] > 3500 or (nm, x['cat']) in seen or per.get(x['cat'], 0) >= 2: continue
        seen.add((nm, x['cat'])); per[x['cat']] = per.get(x['cat'], 0) + 1
        near.append({'n': nm, 'c': CAT.get(x['cat'], x['cat']), 'k': x['cat'], 'm': x['m'], 'lat': x['lat'], 'lon': x['lon'], 'osm': x['osm']})
    d['plan']['nearby'] = near
    d['plan']['lmNote'] = 'المسافات بخط مستقيم من وسط المخطط. وقت السيارة تقديري بدون زحمة. مواقع المعالم والأماكن القريبة من خريطة OpenStreetMap المفتوحة وقد لا تشمل كل الأماكن'
    for p in d['plots']:
        pc = (p['lat'], p['lon'])
        p['landmarks'] = [{'n': l['n'], 'km': round(hav(pc, (l['lat'], l['lon'])), 1), 'min': mins(hav(pc, (l['lat'], l['lon'])))} for l in lms[:5]]
    json.dump(d, open(fp, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(slug, [(l['n'], l['km'], l['min']) for l in lms[:6]], len(near))
