# Runs inside scene.py (exec) when VIEW == 'bake':  python scene.py bake <day|eve> <atlas px> <samples>
# Bakes the ray-traced light of the plaza into texture atlases and exports a real-time model for the web viewer.
BK = os.environ.get('BKDIR') or HERE + f'/bake-{MODE}/'; os.makedirs(BK, exist_ok=True)
ONLY = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None
import time; t00 = time.time()
def log(*a): print('[bake %5.0fs]' % (time.time() - t00), *a, flush=True)

def webz(o): return -o.matrix_world.translation.y
site, outer, build, shop, glassy, rails, signs, bills = [], [], [], [], [], [], [], []; sandl = []
for g, objs in GROUPS.items():
    for o in objs:
        if o.type != 'MESH' or o.name not in C.objects: continue
        if g == 'cars': continue
        if o.get('tpl'):
            bills.append(o)
            continue
        mats = [s.material for s in o.material_slots]
        if mats and mats[0] == M['glass']: glassy.append(o); continue
        if mats and mats[0] == M['rail']: rails.append(o); continue
        if mats and mats[0].name.startswith('sign_'): signs.append(o); continue
        if g == 'site':
            if abs(o.scale.x - 1600) < 1: sandl.append(o); continue
            (outer if webz(o) >= 36 else site).append(o)
        elif g == 'city': outer.append(o)
        elif g == 'build': build.append(o)
        elif g == 'shop': shop.append(o)
        elif g == 'furn': site.append(o)
log('groups', len(site), len(outer), len(build), len(shop), 'glass', len(glassy), 'signs', len(signs), 'bills', len(bills))

def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        if o.data.users > 1: o.data = o.data.copy()
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o

def drop_down_faces(o, zmax):
    bm = bmesh.new(); bm.from_mesh(o.data); kill = [f for f in bm.faces if f.normal.z < -0.9 and f.calc_center_median().z < zmax]
    bmesh.ops.delete(bm, geom=kill, context='FACES'); bm.to_mesh(o.data); bm.free(); o.data.update()

def unwrap(o):
    me = o.data
    if 'bake' not in me.uv_layers: me.uv_layers.new(name='bake')
    me.uv_layers.active = me.uv_layers['bake']
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.0012, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')

S.cycles.samples = SAMPLES; S.cycles.use_adaptive_sampling = False
try: S.cycles.use_denoising = True
except Exception: pass
rb = S.render.bake
def bake(o, res, fname):
    im = bpy.data.images.new('bk_' + o.name, res, res, alpha=False, float_buffer=True)
    for sl in o.material_slots:
        nt = sl.material.node_tree; n = nt.nodes.get('BAKE') or nt.nodes.new('ShaderNodeTexImage'); n.name = 'BAKE'; n.image = im
        for x in nt.nodes: x.select = False
        n.select = True; nt.nodes.active = n
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='COMBINED', pass_filter={'EMIT', 'DIRECT', 'INDIRECT', 'DIFFUSE', 'GLOSSY', 'TRANSMISSION'}, margin=8, use_clear=True, uv_layer='bake', target='IMAGE_TEXTURES')
    S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGB'; S.render.image_settings.color_depth = '8'
    im.save_render(BK + fname + '.png', scene=S); log('baked', fname, res)

SPEC = [('site', site, RW, 0.6), ('outer', outer, RW // 2, 0.6), ('build', build, RW, 0.05), ('shop', shop, RW, None), ('sand', sandl, RW // 4, 0.6)]
BAKED = []
for name, objs, res, zmax in SPEC:
    o = join(objs, 'bake_' + name)
    if zmax is not None: drop_down_faces(o, zmax)
    log('joined', name, len(o.data.polygons), 'faces'); unwrap(o); log('unwrapped', name); BAKED.append((o, res, name))
for o, res, name in BAKED:
    if ONLY and name not in ONLY: continue
    bake(o, res, name)
if os.environ.get('STOP_AFTER_BAKE'): raise SystemExit

# ---------- real-time parts ----------
gl = join(glassy, 'glass'); rl = join(rails, 'rail')
info = dict(cars=CARS, paints=[list(p.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value)[:3] for p in PAINTS], puts=PUTS, bill={}, mode=MODE, atlas=[n for n, _, _, _ in SPEC])
d = T(-0.5, 0.6, 0.62) if not EVE else T(-0.85, 0.2, 0.5); info['sun'] = [d.x, d.z, -d.y]

# sky panorama with the same HDRI rotation and view transform
allobjs = [o for o in bpy.data.objects if o.type == 'MESH']
for o in allobjs: o.hide_render = True
cd = bpy.data.cameras.new('pano'); cd.type = 'PANO'
try: cd.panorama_type = 'EQUIRECTANGULAR'
except Exception: cd.cycles.panorama_type = 'EQUIRECTANGULAR'
pc = bpy.data.objects.new('pano', cd); C.objects.link(pc); pc.location = (0, 0, 6); pc.rotation_euler = (math.pi / 2, 0, 0); S.camera = pc
r.resolution_x = 4096; r.resolution_y = 2048; S.cycles.samples = 2; r.film_transparent = False; r.filepath = BK + 'sky.png'; r.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True); log('sky')

# billboards: each plant from two sides, transparent background
r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; S.cycles.samples = 48
od = bpy.data.cameras.new('ortho'); od.type = 'ORTHO'; oc = bpy.data.objects.new('ortho', od); C.objects.link(oc); S.camera = oc
for key, px in (('tree', 1024), ('shrub0', 256), ('shrub1', 256), ('shrub2', 256), ('pot', 384)):
    t = TPL[key]; k = t['s']; o = bpy.data.objects.new('bb', t.data); o.scale = (k, k, k); o.location = (0, 0, 400); C.objects.link(o)
    bb = [Vector(c) * k for c in t.bound_box]; wx = max(abs(c.x) for c in bb) * 2; wy = max(abs(c.y) for c in bb) * 2; h = max(c.z for c in bb); size = max(wx, wy, h) * 1.03
    od.ortho_scale = size; r.resolution_x = r.resolution_y = px; info['bill'][key] = dict(size=round(size, 3), h=round(h, 3), s=round(k, 5))
    for i, (pos, rot) in enumerate((((0, -60, 400 + size / 2), (math.pi / 2, 0, 0)), ((60, 0, 400 + size / 2), (math.pi / 2, 0, math.pi / 2)))):
        oc.location = pos; oc.rotation_euler = rot; r.filepath = BK + f'bb-{key}-{i}.png'; bpy.ops.render.render(write_still=True)
    if key == 'tree': oc.location = (0, 0, 400 + size + 40); oc.rotation_euler = (0, 0, 0); r.filepath = BK + f'bb-{key}-2.png'; bpy.ops.render.render(write_still=True); info['bill'][key]['top'] = 1
    bpy.data.objects.remove(o); log('billboard', key)
for o in allobjs:
    try: o.hide_render = False
    except ReferenceError: pass

# export
for o, res, name in BAKED:
    pm = bpy.data.materials.new('bake_' + name); o.data.materials.clear(); o.data.materials.append(pm)
    for p in o.data.polygons: p.material_index = 0
    for l in [l for l in o.data.uv_layers if l.name != 'bake']: o.data.uv_layers.remove(l)
for o, nm in ((gl, 'glass'), (rl, 'rail')):
    pm = bpy.data.materials.new(nm); o.data.materials.clear(); o.data.materials.append(pm)
    for p in o.data.polygons: p.material_index = 0
exp = [o for o, _, _ in BAKED] + [gl, rl] + signs
pp = bpy.data.materials.new('paint'); pg = bpy.data.materials.new('carglass_rt'); pt = bpy.data.materials.new('tyre_rt'); pa = bpy.data.materials.new('alloy_rt')
for i, suv in enumerate((False, True)):
    me = car_mesh(suv); me.materials.append(pp); me.materials.append(pg); o = bpy.data.objects.new(f'tpl_car{i}', me); C.objects.link(o); md = o.modifiers.new('ss', 'SUBSURF'); md.levels = 1; md.render_levels = 1; exp.append(o)
wm = wheel_mesh(); wm.materials.clear(); wm.materials.append(pt); wm.materials.append(pa); wo = bpy.data.objects.new('tpl_wheel', wm); C.objects.link(wo); exp.append(wo)
to = bpy.data.objects.new('tpl_table', TPL['table'].data); C.objects.link(to); exp.append(to)
bpy.ops.object.select_all(action='DESELECT')
for o in exp: o.select_set(True)
bpy.context.view_layer.objects.active = exp[0]
bpy.ops.export_scene.gltf(filepath=BK + 'plaza.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
json.dump(info, open(BK + 'info.json', 'w')); log('exported', os.path.getsize(BK + 'plaza.glb') // 1024, 'KB')
