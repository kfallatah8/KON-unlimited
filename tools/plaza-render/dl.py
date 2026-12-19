import json, os, sys, urllib.request
def get(u, p):
    if os.path.exists(p) and os.path.getsize(p) > 0: return
    os.makedirs(os.path.dirname(p), exist_ok=True)
    req = urllib.request.Request(u, headers={'User-Agent': 'asset-fetch'})
    with urllib.request.urlopen(req, timeout=120) as r, open(p, 'wb') as f: f.write(r.read())
for a in sys.argv[1:]:
    f = json.load(urllib.request.urlopen(urllib.request.Request('https://api.polyhaven.com/files/' + a, headers={'User-Agent': 'asset-fetch'}), timeout=60))
    if 'gltf' in f:
        res = '1k' if '1k' in f['gltf'] else sorted(f['gltf'])[0]
        g = f['gltf'][res]['gltf']; base = 'assets/' + a + '/'
        get(g['url'], base + a + '.gltf')
        for rel, inc in g.get('include', {}).items(): get(inc['url'], base + rel)
        print(a, 'gltf', res, sum(os.path.getsize(os.path.join(dp, x)) for dp, _, fs in os.walk(base) for x in fs) // 1024, 'KB')
    elif 'hdri' in f:
        u = f['hdri']['2k']['hdr']['url']; get(u, 'assets/hdri/' + a + '.hdr'); print(a, 'hdr', os.path.getsize('assets/hdri/' + a + '.hdr') // 1024, 'KB')
