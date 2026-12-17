"""Generate the sample subdivision (مخطط تجريبي) for KON Atlas.
Local metric frame: x east, y north, origin = SW corner of the plan.
All numbers are demo values; rules follow MOMRAH residential requirements (2024) where noted.
"""
import json, math, random, sys

random.seed(1446)
LON0, LAT0 = 39.1960, 21.9400
MLAT = 111320.0
MLON = 111320.0 * math.cos(math.radians(LAT0))

def ll(x, y):
    return [round(LON0 + x / MLON, 7), round(LAT0 + y / MLAT, 7)]

def ring(pts):
    r = [ll(x, y) for x, y in pts]
    return [r + [r[0]]]

def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

def area(p):
    return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / 2

def cen(p):
    return (sum(a for a, _ in p) / len(p), sum(b for _, b in p) / len(p))

def scale(p, k):
    cx, cy = cen(p)
    return [(cx + (x - cx) * k, cy + (y - cy) * k) for x, y in p]

# ---------- layout ----------
ROWS = [(55, 115), (130, 190), (210, 270), (285, 345), (360, 420)]
# street that each row's south side / north side faces (width)
ROW_SOUTH = [15, 15, 20, 15, 15]
ROW_NORTH = [15, 20, 15, 15, 15]
COLS = [(0, 200), (215, 415), (435, 635)]
COL_WEST = [30, 15, 20]
COL_EAST = [15, 20, 15]
STREETS = [
    # (x0,y0,x1,y1,width,name,orientation)
    (-30, -40, 650, 0, 40, "الطريق الرئيسي", "h"),
    (0, 40, 635, 55, 15, "شارع 15", "h"),
    (0, 115, 635, 130, 15, "شارع 15", "h"),
    (0, 190, 635, 210, 20, "شارع تجميعي 20", "h"),
    (0, 270, 635, 285, 15, "شارع 15", "h"),
    (0, 345, 635, 360, 15, "شارع 15", "h"),
    (-30, 420, 650, 435, 15, "شارع 15", "h"),
    (-30, 0, 0, 420, 30, "شارع 30", "v"),
    (200, 0, 215, 420, 15, "شارع 15", "v"),
    (415, 0, 435, 420, 20, "شارع 20", "v"),
    (635, 0, 650, 420, 15, "شارع 15", "v"),
]
SERVICES = [
    # (x0,y0,x1,y1,type,name)
    (215, 210, 315, 270, "mosque", "جامع الحي"),
    (315, 210, 415, 270, "park", "الحديقة المركزية"),
    (435, 360, 635, 420, "school", "مدرسة (مرفق تعليمي)"),
    (100, 285, 200, 345, "park", "حديقة الحي الغربية"),
    (575, 130, 635, 160, "mosque", "مسجد"),
]

def in_service(x0, y0, x1, y1):
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    for s in SERVICES:
        if s[0] <= cx <= s[2] and s[1] <= cy <= s[3]:
            return True
    return False

def front_setback(w):
    # MOMRAH 2024: street < 30 m -> 1/5 of width, min 3 m; >= 30 m -> min 6 m
    return 6.0 if w >= 30 else max(3.0, round(w / 5, 1))

LANDMARKS = [
    ("مطار الملك عبدالعزيز الدولي", 39.1565, 21.6796),
    ("أبحر الشمالية (الكورنيش)", 39.1080, 21.7600),
    ("جامعة الملك عبدالعزيز", 39.2464, 21.4935),
    ("محطة قطار الحرمين – السليمانية", 39.2033, 21.5235),
]

def hav(lon1, lat1, lon2, lat2):
    R = 6371000
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))

features = []
plots = []
n = 0

def elev(x, y):
    return 41.0 + x * 0.0045 + 0.6 * math.sin(x / 70) * math.cos(y / 55)

def add_plot(poly, kind, fronts, block):
    """fronts: list of (side, width). side in N,S,E,W"""
    global n
    n += 1
    a = area(poly)
    cx, cy = cen(poly)
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    w, d = max(xs) - min(xs), max(ys) - min(ys)
    corner = len(fronts) >= 2
    sides = {"N": "شمال", "S": "جنوب", "E": "شرق", "W": "غرب"}
    facing = {"N": "شمالية", "S": "جنوبية", "E": "شرقية", "W": "غربية"}
    main = max(fronts, key=lambda f: f[1])
    if kind == "res":
        usage = "سكني"
        if any(fw >= 30 for _, fw in fronts):
            usage = "سكني تجاري"
        floors = "أرضي + أول + ملحق علوي 70%"
        floors_n = 2.7
        coverage = 75
        sb = {}
        for s in "NSEW":
            fr = [fw for side, fw in fronts if side == s]
            sb[s] = front_setback(fr[0]) if fr else 1.5
        price = 1650.0
        if corner: price *= 1.07
        if any(s == "N" for s, _ in fronts): price *= 1.03
        if any(s == "W" for s, _ in fronts): price *= 1.02
        mw = main[1]
        if mw >= 30: price *= 1.10
        elif mw >= 20: price *= 1.04
    else:
        usage = "تجاري"
        floors = "أرضي + 3 أدوار (حسب الكود العمراني)"
        floors_n = 4
        coverage = 60
        sb = {"S": 6.0, "N": 3.0, "E": 0.0, "W": 0.0}
        for side, fw in fronts:
            if side in "EW": sb[side] = front_setback(fw)
        price = 2900.0 * (1.06 if corner else 1.0)
    # services proximity
    dmin = {"mosque": 1e9, "park": 1e9, "school": 1e9}
    for s in SERVICES:
        sx, sy = (s[0] + s[2]) / 2, (s[1] + s[3]) / 2
        dmin[s[4]] = min(dmin[s[4]], math.hypot(cx - sx, cy - sy))
    if kind == "res":
        if dmin["park"] < 130: price *= 1.03
        if dmin["mosque"] < 150: price *= 1.02
        if dmin["school"] < 90: price *= 0.98
    price *= random.uniform(0.975, 1.03)
    price = int(round(price / 10) * 10)
    r = random.random()
    status = "sold" if r < 0.21 else ("reserved" if r < 0.30 else "available")
    rowi = next((i for i, (a0, a1) in enumerate(ROWS) if a0 <= cy <= a1), -1)
    elec = "متوفرة" if (kind == "com" or rowi in (0, 1, 2)) else "قيد التنفيذ – متوقع الربع 3 2027"
    sewer = "شبكة منفذة" if (kind == "com" or rowi in (0, 1)) else "قيد التنفيذ – متوقع 2027"
    z = elev(cx, cy)
    zs = [elev(x, y) for x, y in poly]
    slope = (max(zs) - min(zs)) / max(w, d) * 100
    terrain = "مستوية" if slope < 1.2 else "ميول خفيف"
    # envelope: inset by setbacks then cap to coverage
    x0, x1, y0, y1 = min(xs) + sb["W"], max(xs) - sb["E"], min(ys) + sb["S"], max(ys) - sb["N"]
    env = rect(x0, y0, x1, y1)
    ea = area(env)
    if ea > a * coverage / 100:
        env = scale(env, math.sqrt(a * coverage / 100 / ea))
        ea = area(env)
    lon, lat = ll(cx, cy)
    lm = [{"n": nm, "km": round(hav(lon, lat, lo, la) / 1000, 1)} for nm, lo, la in LANDMARKS]
    gfa = ea * 2 + ea * 0.7 if kind == "res" else ea * 4
    p = {
        "id": str(100 + n),
        "kind": kind,
        "block": block,
        "area": round(a),
        "w": round(w, 1), "d": round(d, 1),
        "usage": usage,
        "fronts": [{"side": sides[s], "w": fw} for s, fw in fronts],
        "streetMax": main[1],
        "facing": " + ".join(facing[s] for s, _ in fronts),
        "corner": corner,
        "facades": len(fronts),
        "floors": floors,
        "floorsN": floors_n,
        "coverage": coverage,
        "setbacks": {sides[k]: v for k, v in sb.items()},
        "footprint": round(ea),
        "gfa": round(gfa),
        "terrain": terrain,
        "elev": round(z, 1),
        "soil": "رملية متماسكة (يلزم فحص تربة)",
        "price": price,
        "total": int(round(price * a / 1000) * 1000),
        "status": status,
        "partner": random.random() < 0.14,
        "install": random.random() < 0.30,
        "elec": elec, "water": "متوفرة", "sewer": sewer, "fiber": "متاحة",
        "dMosque": round(dmin["mosque"]), "dPark": round(dmin["park"]), "dSchool": round(dmin["school"]),
        "dMain": round(cy + 0),
        "lon": lon, "lat": lat,
        "corners": [ll(x, y) for x, y in poly],
        "landmarks": lm,
        "views": int((15 + random.random() * 75) * (1.5 if corner else 1) * (1.3 if kind == "com" else 1)),
        "leads": 0,
        "dom": random.randint(6, 140),
    }
    p["leads"] = int(round(p["views"] * random.uniform(0.004, 0.016)))
    plots.append(p)
    features.append({"type": "Feature", "id": n, "geometry": {"type": "Polygon", "coordinates": ring(poly)},
                     "properties": {"id": p["id"], "status": status, "price": price, "area": p["area"], "usage": usage,
                                    "kind": kind, "corner": corner, "partner": p["partner"], "elev": p["elev"]}})
    envf.append({"type": "Feature", "geometry": {"type": "Polygon", "coordinates": ring(env)},
                 "properties": {"id": p["id"], "h": 7.0 if kind == "res" else 15.0, "b": 0.0, "status": status}})
    if kind == "res":
        envf.append({"type": "Feature", "geometry": {"type": "Polygon", "coordinates": ring(scale(env, math.sqrt(0.7)))},
                     "properties": {"id": p["id"], "h": 10.5, "b": 7.0, "status": status}})

envf = []
# commercial strip
for ci, (cx0, cx1) in enumerate(COLS):
    for k in range(5):
        x0 = cx0 + k * 40
        fr = [("S", 40)]
        if k == 0: fr.append(("W", COL_WEST[ci]))
        if k == 4: fr.append(("E", COL_EAST[ci]))
        add_plot(rect(x0, 0, x0 + 40, 40), "com", fr, "تجاري")
# residential blocks
bn = 0
for ri, (y0, y1) in enumerate(ROWS):
    for ci, (cx0, cx1) in enumerate(COLS):
        bn += 1
        for half, (py0, py1, side, sw) in enumerate([(y0, y0 + 30, "S", ROW_SOUTH[ri]), (y0 + 30, y1, "N", ROW_NORTH[ri])]):
            for k in range(10):
                x0 = cx0 + k * 20
                if in_service(x0, py0, x0 + 20, py1):
                    continue
                fr = [(side, sw)]
                if k == 0: fr.append(("W", COL_WEST[ci]))
                if k == 9: fr.append(("E", COL_EAST[ci]))
                add_plot(rect(x0, py0, x0 + 20, py1), "res", fr, str(bn))

streets = []
for x0, y0, x1, y1, w, name, o in STREETS:
    streets.append({"type": "Feature", "geometry": {"type": "Polygon", "coordinates": ring(rect(x0, y0, x1, y1))},
                    "properties": {"w": w, "name": name}})
labels = []
for x0, y0, x1, y1, w, name, o in STREETS:
    if o == "h":
        for fx in ([0.2, 0.75] if x1 - x0 > 400 else [0.5]):
            labels.append({"type": "Feature", "geometry": {"type": "Point", "coordinates": ll(x0 + (x1 - x0) * fx, (y0 + y1) / 2)},
                           "properties": {"t": f"{w} م"}})
    else:
        labels.append({"type": "Feature", "geometry": {"type": "Point", "coordinates": ll((x0 + x1) / 2, 210 if w != 30 else 120)},
                       "properties": {"t": f"{w} م"}})
services = []
for x0, y0, x1, y1, t, name in SERVICES:
    services.append({"type": "Feature", "geometry": {"type": "Polygon", "coordinates": ring(rect(x0, y0, x1, y1))},
                     "properties": {"type": t, "name": name, "area": round((x1 - x0) * (y1 - y0))}})
boundary = {"type": "Feature", "geometry": {"type": "Polygon", "coordinates": ring(rect(-30, -40, 650, 435))}, "properties": {}}

gross = 680 * 475
sold_area = sum(p["area"] for p in plots)
raw = [
    {"id": "east", "name": "أرض خام شرق المخطط", "pts": [ll(*q) for q in [(760, -40), (1620, -20), (1580, 640), (800, 700)]],
     "front": 0, "rawPrice": 520, "note": "تطل جنوباً على امتداد الطريق الرئيسي 40م"},
    {"id": "north", "name": "أرض خام شمال المخطط (شكل غير منتظم)", "pts": [ll(*q) for q in [(-20, 560), (900, 520), (1060, 1150), (420, 1320), (-60, 1000)]],
     "front": 0, "rawPrice": 470, "note": "تطل على طريق مقترح جنوبها"},
]
out = {
    "plan": {
        "name": "مخطط الواحة – شمال جدة",
        "tag": "مخطط تجريبي للعرض",
        "number": "ج/ت/1448 (رقم تجريبي)",
        "owner": "شركة الواحة للتطوير (اسم افتراضي)",
        "center": ll(310, 200),
        "grossArea": gross,
        "plotsArea": sold_area,
        "updated": "2026-12-17",
    },
    "plots": plots,
    "fc": {"type": "FeatureCollection", "features": features},
    "env": {"type": "FeatureCollection", "features": envf},
    "streets": {"type": "FeatureCollection", "features": streets},
    "labels": {"type": "FeatureCollection", "features": labels},
    "services": {"type": "FeatureCollection", "features": services},
    "boundary": {"type": "FeatureCollection", "features": [boundary]},
    "raw": raw,
}
json.dump(out, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(plots), "plots", sum(1 for p in plots if p["kind"] == "com"), "commercial", round(sold_area / gross * 100, 1), "% plots of gross")
