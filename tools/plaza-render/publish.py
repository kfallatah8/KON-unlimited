import bpy, json, os, sys
src = '/home/user/plaza-render/out/'; dst = '/home/user/atlas/site/plaza-img/'; os.makedirs(dst, exist_ok=True)
s = bpy.context.scene; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 86; s.view_settings.view_transform = 'Standard'
spots = {}
for f in sorted(os.listdir(src)):
    if not f.endswith('.png') or f.startswith('t'): continue
    k = f[:-4]; i = bpy.data.images.load(src + f); i.save_render(dst + k + '.jpg', scene=s); view = k.split('-')[0]
    if view not in spots: spots[view] = json.load(open(src + k + '.json'))
    print(k, os.path.getsize(dst + k + '.jpg') // 1024, 'KB')
json.dump(spots, open(dst + 'spots.json', 'w'), separators=(',', ':'))
