"""KON Atlas plaza: photoreal Cycles renders of «بلازا الواحة» from the same unit sheet the web showroom uses.
usage: python scene.py <view> <mode day|eve> <width> <samples> [out.png]
Coordinates follow the web scene (x right, y up, z toward the street); T() maps them to Blender."""
import bpy, bmesh, json, math, os, random, sys
from mathutils import Vector, Euler, Matrix
from bpy_extras.object_utils import world_to_camera_view

HERE = os.path.dirname(os.path.abspath(__file__)); A = HERE + '/assets/'
args = sys.argv[1:]; VIEW = args[0] if args else 'hero'; MODE = args[1] if len(args) > 1 else 'day'; RW = int(args[2]) if len(args) > 2 else 1280; SAMPLES = int(args[3]) if len(args) > 3 else 64
OUT = args[4] if len(args) > 4 else f'{HERE}/out/{VIEW}-{MODE}.png'; EVE = MODE == 'eve'
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = bpy.data.collections.new('plaza'); S.collection.children.link(C)
T = lambda x, y, z: Vector((x, -z, y))
U = json.load(open(HERE + '/units.json'))
GH, UH = 5.4, 4.0; HT = GH + UH; RD = 3.4

# ---------- materials ----------
def principled(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree, m.node_tree.nodes['Principled BSDF']
def flat(name, col, rough=0.6, metal=0.0, emit=None, es=0.0, coat=0.0):
    m, nt, b = principled(name); b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.05
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    return m
def img(path, cs='sRGB'):
    i = bpy.data.images.load(path, check_existing=True); i.colorspace_settings.name = cs; return i
def photo(name, key, size, rough=0.85, tint=(1, 1, 1), bump=0.6):
    """tiling photo texture, box projected in world metres so no UVs are needed"""
    m, nt, b = principled(name); N = nt.nodes; L = nt.links
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / size,) * 3; L.new(tc.outputs['Object'], mp.inputs['Vector'])
    t = N.new('ShaderNodeTexImage'); t.image = img(A + f'tex/{key}.jpg'); t.projection = 'BOX'; t.projection_blend = 0.15; L.new(mp.outputs['Vector'], t.inputs['Vector'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (*tint, 1); L.new(t.outputs['Color'], mx.inputs[6]); L.new(mx.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    if os.path.exists(A + f'tex/{key}_n.jpg'):
        n = N.new('ShaderNodeTexImage'); n.image = img(A + f'tex/{key}_n.jpg', 'Non-Color'); n.projection = 'BOX'; n.projection_blend = 0.15; L.new(mp.outputs['Vector'], n.inputs['Vector'])
        nm = N.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = bump; L.new(n.outputs['Color'], nm.inputs['Color']); L.new(nm.outputs['Normal'], b.inputs['Normal'])
    else:
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.25; bp.inputs['Distance'].default_value = 0.02; L.new(t.outputs['Color'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m
def glass(name, tint=(0.82, 0.93, 0.92)):
    m, nt, b = principled(name); N = nt.nodes; L = nt.links
    b.inputs['Base Color'].default_value = (*tint, 1); b.inputs['Roughness'].default_value = 0.0; b.inputs['Transmission Weight'].default_value = 1; b.inputs['IOR'].default_value = 1.02; b.inputs['Specular IOR Level'].default_value = 1.0
    out = N['Material Output']; tr = N.new('ShaderNodeBsdfTransparent'); tr.inputs['Color'].default_value = (0.86, 0.93, 0.92, 1); lp = N.new('ShaderNodeLightPath'); mix = N.new('ShaderNodeMixShader')
    gl = N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.0; fr = N.new('ShaderNodeFresnel'); fr.inputs['IOR'].default_value = 1.5; view = N.new('ShaderNodeMixShader')
    L.new(fr.outputs['Fac'], view.inputs['Fac']); L.new(tr.outputs['BSDF'], view.inputs[1]); L.new(gl.outputs['BSDF'], view.inputs[2])   # clear pane with real reflections
    L.new(lp.outputs['Is Shadow Ray'], mix.inputs['Fac']); L.new(view.outputs['Shader'], mix.inputs[1]); L.new(tr.outputs['BSDF'], mix.inputs[2]); L.new(mix.outputs['Shader'], out.inputs['Surface'])
    return m
def sign_mat(key, glow):
    m, nt, b = principled('sign_' + key); t = nt.nodes.new('ShaderNodeTexImage'); t.image = img(A + f'signs/{key}.png'); t.extension = 'EXTEND'
    nt.links.new(t.outputs['Color'], b.inputs['Base Color']); nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = glow; b.inputs['Roughness'].default_value = 0.35; return m

def asphalt(name, base):
    m, nt, b = principled(name); N = nt.nodes; L = nt.links; tc = N.new('ShaderNodeTexCoord')
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 0.35; n1.inputs['Detail'].default_value = 6; L.new(tc.outputs['Object'], n1.inputs['Vector'])
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 90; n2.inputs['Detail'].default_value = 3; L.new(tc.outputs['Object'], n2.inputs['Vector'])
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = 0.3; cr.color_ramp.elements[0].color = (base * 0.8, base * 0.8, base * 0.82, 1); cr.color_ramp.elements[1].position = 0.75; cr.color_ramp.elements[1].color = (base * 1.25, base * 1.25, base * 1.27, 1)
    L.new(n1.outputs['Fac'], cr.inputs['Fac']); L.new(cr.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.78
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.35; bp.inputs['Distance'].default_value = 0.01; L.new(n2.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal']); return m
M = dict(
    wall=photo('wall', 'plaster', 3.2, 0.9, (0.96, 0.94, 0.9), 0.5), stone=photo('stone', 'stone', 2.4, 0.85, (0.95, 0.9, 0.82), 1.0), asph=asphalt('asph', 0.045), road=asphalt('road', 0.035),
    pave=photo('pave', 'paver', 3, 0.8, (0.92, 0.9, 0.86), 1.0), sand=photo('sand', 'sand', 22, 0.95, (0.92, 0.9, 0.86), 0.5), roof=photo('roof', 'roof', 6, 0.9, (0.8, 0.8, 0.8)), grass=photo('grass', 'grass', 3, 0.95, (0.42, 0.55, 0.3)),
    wood=photo('wood', 'wood', 1.6, 0.5, (0.95, 0.85, 0.75)), oak=photo('oak', 'oak', 2.2, 0.35),
    frame=flat('frame', (0.03, 0.035, 0.04), 0.35, 0.9), dark=flat('dark', (0.025, 0.03, 0.033), 0.5, 0.4), cope=flat('cope', (0.05, 0.06, 0.065), 0.35, 0.8), slab=flat('slab', (0.86, 0.85, 0.82), 0.7),
    kerb=flat('kerb', (0.62, 0.6, 0.57), 0.9), line=flat('line', (0.85, 0.85, 0.82), 0.7), concrete=flat('concrete', (0.5, 0.49, 0.47), 0.85), white=flat('white', (0.9, 0.9, 0.88), 0.6),
    glass=glass('glass'), rail=glass('rail', (0.9, 0.97, 0.97)), steel=flat('steel', (0.6, 0.62, 0.63), 0.3, 1.0),
    ceil=flat('ceil', (0.9, 0.89, 0.86), 0.9), panel=flat('panel', (1, 1, 1), 0.5, 0, (1.0, 0.9, 0.76), 26 if EVE else 9), spot=flat('spot', (1, 1, 1), 0.5, 0, (1.0, 0.86, 0.66), 60 if EVE else 12),
    lampglow=flat('lampglow', (1, 1, 1), 0.5, 0, (1.0, 0.9, 0.74), 220 if EVE else 0.0), tyre=flat('tyre', (0.012, 0.012, 0.013), 0.85), alloy=flat('alloy', (0.55, 0.56, 0.58), 0.25, 1.0),
    carglass=flat('carglass', (0.01, 0.014, 0.016), 0.03, 0.0, coat=1.0), head=flat('head', (0.9, 0.92, 0.95), 0.1, 0.2, (1, 0.96, 0.88), 3 if EVE else 0.0), tail=flat('tail', (0.35, 0.01, 0.01), 0.2, 0, (1, 0.03, 0.02), 4 if EVE else 0.2),
    acm=flat('acm', (0.72, 0.73, 0.73), 0.45, 0.6), fan=flat('fan', (0.03, 0.03, 0.03), 0.6),
)
WALLC = dict(fnb=(0.22, 0.15, 0.1), retail=(0.85, 0.83, 0.78), office=(0.68, 0.72, 0.72), clinic=(0.82, 0.9, 0.89), empty=(0.45, 0.44, 0.42))
MW = {k: flat('inwall_' + k, v, 0.85) for k, v in WALLC.items()}
PROD = [flat(f'prod{i}', c, 0.5) for i, c in enumerate([(0.7, 0.12, 0.1), (0.9, 0.7, 0.15), (0.1, 0.4, 0.6), (0.2, 0.55, 0.3), (0.85, 0.85, 0.82), (0.55, 0.2, 0.5), (0.9, 0.45, 0.12), (0.12, 0.12, 0.14)])]
SCREEN = flat('screen', (0.02, 0.02, 0.02), 0.2, 0, (0.3, 0.75, 0.9), 2.5)
PAINTS = [flat(f'paint{i}', c, 0.28, 0.75, coat=1.0) for i, c in enumerate([(0.82, 0.82, 0.8), (0.012, 0.013, 0.015), (0.3, 0.32, 0.34), (0.35, 0.02, 0.03), (0.03, 0.08, 0.2), (0.6, 0.55, 0.45), (0.1, 0.11, 0.12), (0.9, 0.9, 0.9)])]

# ---------- geometry helpers ----------
_cube = None
def box(w, h, d, mat, x, y, z, ry=0.0, bevel=0.0, name='b'):
    global _cube
    if _cube is None:
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); _cube = bpy.data.meshes.new('cube'); bm.to_mesh(_cube); bm.free()
    me = _cube.copy(); o = bpy.data.objects.new(name, me); o.scale = (w, d, h); o.location = T(x, y, z); o.rotation_euler = (0, 0, ry); me.materials.append(mat); C.objects.link(o)
    if bevel: md = o.modifiers.new('bv', 'BEVEL'); md.width = bevel; md.segments = 3
    return o
def cyl(r, h, mat, x, y, z, seg=24, axis='y', name='c'):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=h); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    o = bpy.data.objects.new(name, me); o.location = T(x, y, z); me.materials.append(mat); C.objects.link(o)
    if axis == 'x': o.rotation_euler = (0, math.pi / 2, 0)
    if axis == 'z': o.rotation_euler = (math.pi / 2, 0, 0)
    return o
def plane_img(w, h, mat, x, y, z, ry=0.0, name='p'):
    """vertical textured plane facing +z (toward the street) before ry"""
    me = bpy.data.meshes.new(name); me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new()
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = c
    me.materials.append(mat); o = bpy.data.objects.new(name, me); o.location = T(x, y, z); o.rotation_euler = (0, 0, ry); C.objects.link(o); return o
def unit_xf(u):
    """local (lx, ly, lz) in the unit's frame (lz>0 = out toward customers) -> web world coords, plus the yaw for Blender"""
    y0 = 0 if (u['pad'] or not u['floor']) else GH + 0.2
    if u['rot']: return (lambda lx, ly, lz: (u['x'] + lz, y0 + ly, u['z'] - lx)), math.pi / 2
    return (lambda lx, ly, lz: (u['x'] + lx, y0 + ly, u['z'] + lz)), 0.0
def ubox(u, w, h, d, mat, lx, ly, lz, **k):
    f, ry = unit_xf(u); return box(w, h, d, mat, *f(lx, ly, lz), ry=ry, **k)

def load(name, height=None):
    """import a Poly Haven glTF, join it, put its base centre on the origin; returns a hidden template object"""
    import addon_utils
    try: addon_utils.enable('io_scene_gltf2')
    except Exception as e: print('gltf addon', e)
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{A}{name}/{name}.gltf'); new = [o for o in bpy.data.objects if o not in before]; meshes = [o for o in new if o.type == 'MESH']
    names = [o.name for o in new]
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes: o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    if len(meshes) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for nme in names:
        x = bpy.data.objects.get(nme)
        if x is not None and x != o: bpy.data.objects.remove(x)
    bb = [Vector(c) for c in o.bound_box]; mn = Vector((min(c.x for c in bb), min(c.y for c in bb), min(c.z for c in bb))); mx = Vector((max(c.x for c in bb), max(c.y for c in bb), max(c.z for c in bb)))
    off = Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z)); o.data.transform(Matrix.Translation(-off)); o.location = (0, 0, 0)
    o.users_collection[0].objects.unlink(o); o['h'] = mx.z - mn.z; o['s'] = (height / (mx.z - mn.z)) if height else 1.0
    return o
PUTS = []; CARS = []
def put(tpl, x, y, z, ry=None, s=1.0):
    o = bpy.data.objects.new(tpl.name + '_i', tpl.data); k = tpl['s'] * s; o.scale = (k, k, k); o.location = T(x, y, z); o.rotation_euler = (0, 0, random.uniform(0, 6.28) if ry is None else ry); C.objects.link(o); o['tpl'] = tpl['key']; PUTS.append([tpl['key'], round(x, 3), round(y, 3), round(z, 3), round(o.rotation_euler[2], 4), round(k, 4)]); return o

# ---------- cars (lofted bodies, subdivided) ----------
def car_mesh(suv=False):
    # stations: (y along length, half width, roof/top height, bottom height)
    st = [(-2.28, 0.55, 0.6, 0.42), (-2.2, 0.8, 0.74, 0.3), (-1.9, 0.87, 0.82, 0.24), (-1.2, 0.9, 0.9, 0.22), (-0.85, 0.9, 0.96, 0.22), (-0.3, 0.9, 1.36, 0.22), (0.1, 0.9, 1.44, 0.22), (0.9, 0.9, 1.44, 0.22), (1.45, 0.9, 1.3, 0.22), (1.75, 0.9, 1.0, 0.22), (2.05, 0.88, 0.95, 0.24), (2.24, 0.82, 0.86, 0.3), (2.32, 0.55, 0.66, 0.42)]
    if suv: st = [(y, w * 1.04, (t + 0.2 if t > 1.2 else t * 1.1), b + 0.05) for y, w, t, b in st]; st[8] = (1.7, 0.94, 1.62, 0.27); st[9] = (2.0, 0.94, 1.2, 0.27)
    belt = 1.0 * (1.1 if suv else 1.0); n = 28; verts = []; faces = []
    for (y, hw, top, bot) in st:
        for i in range(n):
            a = 2 * math.pi * i / n; cx, cy = math.cos(a), math.sin(a); e = 0.28
            sx = math.copysign(abs(cx) ** e, cx); sy = math.copysign(abs(cy) ** e, cy); z = bot + (sy * 0.5 + 0.5) * (top - bot)
            k = 1.0 if z <= belt else 1.0 - 0.24 * min(1.0, (z - belt) / 0.42)   # cabin narrows above the belt line
            verts.append((sx * hw * k, y, z))
    for s_ in range(len(st) - 1):
        for i in range(n): a = s_ * n + i; b = s_ * n + (i + 1) % n; faces.append((a, b, b + n, a + n))
    faces.append(tuple(range(n))); faces.append(tuple(range((len(st) - 1) * n, len(st) * n)))
    me = bpy.data.meshes.new('car'); me.from_pydata(verts, [], faces); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.update(calc_edges=True)
    roof = max(t for _, _, t, _ in st)
    for p in me.polygons:
        p.use_smooth = True; c = p.center
        if belt + 0.04 < c.z < roof - 0.07 and -1.0 < c.y < (2.0 if suv else 1.72): p.material_index = 1
    return me
def wheel_mesh():
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=28, radius1=0.36, radius2=0.36, depth=0.26); bmesh.ops.rotate(bm, verts=bm.verts, matrix=Matrix.Rotation(math.pi / 2, 3, 'Y'))
    me = bpy.data.meshes.new('wheel'); bm.to_mesh(me); bm.free(); me.materials.append(M['tyre']); me.materials.append(M['alloy'])
    for p in me.polygons:
        p.use_smooth = len(p.vertices) == 4
        if len(p.vertices) > 4: p.material_index = 0
    return me
CAR = {}
def car(x, z, ry, paint, suv):
    key = (paint, suv); CARS.append([round(x, 3), round(z, 3), round(ry, 4), paint, int(suv)])
    if key not in CAR:
        me = car_mesh(suv); me.materials.append(PAINTS[paint]); me.materials.append(M['carglass']); CAR[key] = me
    root = bpy.data.objects.new('car', None); root.location = T(x, 0, z); root.rotation_euler = (0, 0, ry); C.objects.link(root)
    b = bpy.data.objects.new('carbody', CAR[key]); b.parent = root; C.objects.link(b); md = b.modifiers.new('ss', 'SUBSURF'); md.levels = 2; md.render_levels = 2
    if 'w' not in CAR: CAR['w'] = wheel_mesh(); CAR['hub'] = wheel_mesh(); CAR['hub'].materials.clear(); CAR['hub'].materials.append(M['alloy']); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); CAR['l'] = bpy.data.meshes.new('lamp'); bm.to_mesh(CAR['l']); bm.free()
    for wx in (-0.82, 0.82):
        for wy in (-1.42, 1.45):
            w = bpy.data.objects.new('wheel', CAR['w']); w.parent = root; w.location = (wx, wy, 0.36); C.objects.link(w)
            h = bpy.data.objects.new('hub', CAR['hub']); h.parent = root; h.location = (wx + math.copysign(0.035, wx), wy, 0.36); h.scale = (0.9, 0.62, 0.62); C.objects.link(h)
    for lx in (-0.55, 0.55):
        for (ly, mat, hz) in ((-2.17, 'head', 0.68), (2.24, 'tail', 0.78)):
            me = CAR['l'].copy(); me.materials.append(M[mat]); l = bpy.data.objects.new('lamp', me); l.parent = root; l.location = (lx, ly, hz * (1.08 if suv else 1)); l.scale = (0.34, 0.08, 0.09); C.objects.link(l)
    return root

# ---------- site ----------
def ground():
    box(1600, 0.2, 1600, M['sand'], 0, -0.16, 0)
    box(420, 0.1, 15, M['road'], 0, -0.02, 39)
    for x in range(-200, 204, 9): box(4, 0.012, 0.16, M['line'], x, 0.036, 39)
    box(420, 0.16, 2.6, M['pave'], 0, 0.06, 48.0); box(420, 0.2, 0.3, M['kerb'], 0, 0.08, 46.6, bevel=0.03)
    box(112, 0.1, 62, M['asph'], -1, 0, -1); box(84, 0.16, 4.2, M['pave'], 10, 0.06, -17.9); box(4.2, 0.16, 44, M['pave'], -29.9, 0.06, 1)
    box(112, 0.3, 1.6, M['grass'], -1, 0.1, 30.6); box(112.6, 0.22, 0.28, M['kerb'], -1, 0.1, 29.7, bevel=0.03); box(112.6, 0.22, 0.28, M['kerb'], -1, 0.1, 31.5, bevel=0.03); box(12, 0.12, 6, M['asph'], -6, 0.0, 32)
    def bay(x0, x1, z, ln):
        x = x0
        while x <= x1 + 0.01: box(0.11, 0.012, ln, M['line'], x, 0.056, z); x += 2.7
    bay(-24, 24, -12.6, 5.2); bay(-22, 22, 1.5, 10.4); box(44.2, 0.012, 0.11, M['line'], 0, 0.056, 1.5); bay(-24, 22, 25.6, 5.2)
    for k in range(9): box(0.5, 0.012, 3.6, M['line'], -4 + k, 0.056, -7.2)
    for q in ((-25.4, 1.5), (25.4, 1.5)): box(2.2, 0.22, 11.2, M['kerb'], q[0], 0.1, q[1], bevel=0.04); box(1.8, 0.26, 10.8, M['grass'], q[0], 0.11, q[1])
    for q in ((-25.6, -12.6), (25.4, -12.6), (-25.6, 25.6), (23.6, 25.6)): box(1.6, 0.22, 5.4, M['kerb'], q[0], 0.1, q[1], bevel=0.04); box(1.2, 0.26, 5, M['grass'], q[0], 0.11, q[1])
    box(3.4, 0.03, 30, M['pave'], 46.6, 0.06, 13)

def building():
    box(58, HT, 17.9 - RD, M['wall'], -3, HT / 2, -29.05 - RD / 2); box(58.4, 0.5, 18.3, M['roof'], -3, HT + 0.25, -29); box(58, 0.3, RD + 0.2, M['slab'], -3, GH + 0.05, -21.7)
    box(17.9 - RD, HT, 60, M['wall'], -41.05 - RD / 2, HT / 2, -8); box(18.3, 0.5, 60.4, M['roof'], -41, HT + 0.25, -8); box(RD + 0.2, 0.3, 42, M['slab'], -33.7, GH + 0.05, 1)
    box(24, 8.2, 17.9 - RD, M['wall'], 38, 4.1, -29.05 - RD / 2); box(24.4, 0.5, 18.3, M['roof'], 38, 8.45, -29); box(0.4, 8.2, RD, M['wall'], 26.2, 4.1, -21.8); box(0.4, 8.2, RD, M['wall'], 49.8, 4.1, -21.8)
    box(6, HT + 3.2, 6, M['stone'], -35, (HT + 3.2) / 2, -23); plane_img(5, 5 / 6, sign_mat('core', 1.5 if EVE else 0.05), -35, 3.6, -19.97)
    def par(w, d, x, y, z):
        for sz in (1, -1): box(w, 1.1, 0.3, M['wall'], x, y + 0.55, z + sz * d / 2); box(w + 0.5, 0.1, 0.5, M['cope'], x, y + 1.15, z + sz * d / 2)
        for sx in (1, -1): box(0.3, 1.1, d, M['wall'], x + sx * w / 2, y + 0.55, z); box(0.5, 0.1, d + 0.5, M['cope'], x + sx * w / 2, y + 1.15, z)
    par(58.2, 18.1, -3, HT + 0.5, -29); par(18.1, 60.2, -41, HT + 0.5, -8); par(24.2, 18.1, 38, 8.7, -29)
    acs = [(-28 + i * 6.2, HT + 0.5, -33 + (i % 2) * 4) for i in range(9)] + [(-44 + (i % 2) * 5, HT + 0.5, -14 + i * 6.5) for i in range(6)] + [(29 + i * 4.4, 8.7, -32) for i in range(5)]
    for (x, y, z) in acs: box(1.5, 0.95, 1.1, M['acm'], x, y + 0.55, z, bevel=0.03); cyl(0.42, 0.05, M['fan'], x, y + 1.04, z, 20)
    # galleries, glass balustrade, columns, canopy downlights
    box(58, 0.3, 2.8, M['slab'], -3, GH + 0.05, -18.6); box(2.8, 0.3, 42, M['slab'], -30.6, GH + 0.05, 1); box(58, 1.05, 0.03, M['rail'], -3, GH + 0.75, -17.25); box(0.03, 1.05, 42, M['rail'], -29.25, GH + 0.75, 1)
    box(58, 0.05, 0.07, M['steel'], -3, GH + 1.3, -17.25); box(0.07, 0.05, 42, M['steel'], -29.25, GH + 1.3, 1)
    box(58, 0.25, 3, M['slab'], -3, HT + 0.1, -18.5); box(3, 0.25, 42, M['slab'], -30.5, HT + 0.1, 1)
    cols = [(-32 + i * 58 / 7, -17.35) for i in range(8)] + [(-29.35, -20 + i * 42 / 5) for i in range(1, 6)]
    for (x, z) in cols: cyl(0.2, HT, M['white'], x, HT / 2, z, 28); box(0.62, 0.3, 0.62, M['stone'], x, 0.15, z, bevel=0.02)
    x = -30
    while x <= 24: cyl(0.1, 0.03, M['spot'], x, GH - 0.11, -18.6, 12); x += 2.8
    z = -16
    while z <= 20: cyl(0.1, 0.03, M['spot'], -30.6, GH - 0.11, z, 12); z += 2.8
    for i in range(30): box(0.09, 5.2, 0.34, M['wood'], 26.9 + i * 0.77, 5.5, -19.98)
    # pad building + drive-thru
    box(14, 5, 11.9 - RD, M['wall'], 37, 2.5, 13.95 - RD / 2); box(14.4, 0.4, 12.3, M['roof'], 37, 5.2, 14); box(14.8, 0.6, 0.25, M['cope'], 37, 5.3, 20.2); box(14.8, 0.6, 0.25, M['cope'], 37, 5.3, 7.8); box(0.25, 0.6, 12.6, M['cope'], 29.7, 5.3, 14); box(0.25, 0.6, 12.6, M['cope'], 44.3, 5.3, 14); box(0.3, 5, RD, M['wall'], 30.15, 2.5, 18.2); box(0.3, 5, RD, M['wall'], 43.85, 2.5, 18.2); box(15.4, 0.22, 3, M['wood'], 37, 3.5, 21.4)
    box(0.8, 3.2, 0.25, M['dark'], 44.6, 1.6, 26); plane_img(2.6, 2.6 / 6, sign_mat('drive', 2 if EVE else 0.1), 44.6, 2.6, 26.14)
    # pylon
    box(3.2, 11, 0.7, M['dark'], -16, 5.5, 31, bevel=0.04); plane_img(2.9, 2.9 / 6, sign_mat('pylon', 3 if EVE else 0.2), -16, 9.9, 31.36)
    for i, u in enumerate([u for u in U if u['status'] == 'leased'][:7]): plane_img(2.7, 0.52, sign_mat(u['id'], 2 if EVE else 0.1), -16, 8.9 - i * 0.62, 31.36)

def interior(u, f, ry, w, ih, kind):
    D = 3.3; lit = u['status'] == 'leased'
    ubox(u, w - 0.3, ih, 0.1, MW[kind], 0, ih / 2, -D - 0.05)
    ubox(u, w - 0.3, 0.06, D, M['oak'] if kind == 'fnb' else M['concrete'] if kind == 'empty' else M['slab'], 0, 0.03, -D / 2); ubox(u, w - 0.3, 0.06, D, M['ceil'], 0, ih - 0.03, -D / 2)
    for sx in (-1, 1): ubox(u, 0.3, ih, D, M['wall'] if u['floor'] else M['stone'], sx * w / 2, ih / 2, -D / 2 - 0.1)
    n = max(2, round(w / 2.6))
    for j in range(n):
        lx = -w / 2 + (j + 0.5) * w / n
        if lit or EVE is False: ubox(u, 1.2, 0.03, 0.3, M['panel'] if lit else M['ceil'], lx, ih - 0.08, -1.2); ubox(u, 1.2, 0.03, 0.3, M['panel'] if lit else M['ceil'], lx, ih - 0.08, -2.5)
    if kind == 'retail':
        k = -w / 2 + 0.9
        while k < w / 2 - 0.8:
            ubox(u, 1.5, 2.2, 0.4, M['white'], k, 1.1, -D + 0.3)
            for r in range(4):
                for c in range(5): ubox(u, 0.22, random.uniform(0.2, 0.34), 0.2, random.choice(PROD), k - 0.56 + c * 0.28, 0.42 + r * 0.5, -D + 0.52)
            k += 1.8
        ubox(u, 2.2, 1.0, 0.7, M['white'], w / 4, 0.5, -1.4, bevel=0.02)
    elif kind == 'fnb':
        ubox(u, min(4.5, w - 2), 1.1, 0.7, M['wood'], w / 2 - 0.4 - min(4.5, w - 2) / 2, 0.55, -D + 0.9, bevel=0.02); ubox(u, min(4.5, w - 2) + 0.1, 0.05, 0.8, M['dark'], w / 2 - 0.4 - min(4.5, w - 2) / 2, 1.12, -D + 0.9)
        for j in range(3): cyl(0.16, 0.22, M['spot'] if lit else M['dark'], *f(w / 2 - 1.2 - j * 1.3, ih - 1.5, -D + 0.9), 16)
        for j in range(2): put(TPL['table'], *f(-w / 2 + 1.6 + j * 2.4, 0.06, -1.3), ry=ry + j)
    elif kind in ('office', 'clinic'):
        ubox(u, 2.6, 1.05, 0.7, M['white'] if kind == 'clinic' else M['wood'], 0, 0.52, -D + 1.0, bevel=0.02); ubox(u, 2.2, 1.2, 0.05, flat('logo' + u['id'], (0.08, 0.35, 0.33), 0.4), 0, 2.4, -D + 0.02)
        for j in (-1, 1): ubox(u, 1.5, 0.74, 0.7, M['white'], j * (w / 2 - 1.4), 0.37, -1.6); ubox(u, 0.55, 0.34, 0.03, SCREEN, j * (w / 2 - 1.4), 1.0, -1.75)
        put(TPL['pot'], *f(w / 2 - 0.7, 0.06, -0.7), s=1.0)

def shopfronts():
    for u in U:
        f, ry = unit_xf(u); w, h, up = u['w'], u['h'], bool(u['floor']); ih = h - 0.25 if up else h; kind = u['act'] if u['status'] == 'leased' else 'empty'
        gh = 2.3 if up else h - 1.75; gy = 1.0 if up else 0.18
        ubox(u, w - 0.7, gh, 0.012, M['glass'], 0, gy + gh / 2, 0.08)
        for sx in (-1, 1): ubox(u, 0.5, ih, 0.5, M['wall'] if up else M['stone'], sx * w / 2, ih / 2, 0.12)
        nm = max(2, round((w - 0.7) / 2.1))
        for i in range(1, nm): ubox(u, 0.05, gh, 0.1, M['frame'], -(w - 0.7) / 2 + i * (w - 0.7) / nm, gy + gh / 2, 0.1)
        ubox(u, w - 0.7, 0.08, 0.12, M['frame'], 0, gy + gh, 0.1); ubox(u, w - 0.7, 0.16, 0.16, M['frame'], 0, gy - 0.02, 0.1)
        if up: ubox(u, w - 0.7, gy - 0.1, 0.2, M['wall'], 0, (gy - 0.1) / 2, 0.06); ubox(u, w - 0.7, ih - gy - gh, 0.2, M['wall'], 0, gy + gh + (ih - gy - gh) / 2, 0.06); ubox(u, 1.05, 2.2, 0.08, M['wood'], w / 2 - 1.4, 1.1, 0.12)
        else:
            for dx in (-0.93, 0.93, 0): ubox(u, 0.06, 2.5, 0.12, M['frame'], dx, 1.4, 0.1)
            ubox(u, 1.9, 0.06, 0.12, M['frame'], 0, 2.62, 0.1); ubox(u, 0.03, 0.5, 0.03, M['steel'], -0.12, 1.3, 0.2); ubox(u, 0.03, 0.5, 0.03, M['steel'], 0.12, 1.3, 0.2)
            ubox(u, w - 0.5, 1.2, 0.3, M['dark'], 0, h - 0.95, 0.16)
        sw = min(3.6, w - 3.4) * 0.7 if up else min(11 if u['anchor'] else 6.2, w - 1.4)
        sx, sy, sz = (-0.8, 3.55, 0.17) if up else (0, h - 0.95, 0.33); x, y, z = f(sx, sy, sz); plane_img(sw, sw / 6, sign_mat(u['id'], (2.5 if EVE else 0.15)), x, y, z, ry=ry)
        interior(u, f, ry, w, ih, kind)

def furniture():
    for q in [(-27.2, -15.4), (26.5, -15.4), (-24.6, 1.5), (24.6, 1.5), (30.5, 22.6), (-27, 26)]: pass
    for x in range(-50, 53, 17): put(TPL['tree'], x, 0.2, 30.6, s=random.uniform(0.9, 1.1))
    for q in ((-25.4, 1.5), (25.4, 1.5)): put(TPL['tree'], q[0], 0.2, q[1], s=0.8)
    for x in range(-52, 51, 2):
        if abs(x + 6) > 7 and (x + 50) % 17 > 2: put(TPL['shrub' + str(random.randint(0, 2))], x + random.uniform(-0.3, 0.3), 0.22, 30.6 + random.uniform(-0.2, 0.2), s=random.uniform(0.8, 1.2))
    for q in ((-25.6, -12.6), (25.4, -12.6), (-25.6, 25.6), (23.6, 25.6)):
        for dz in (-1.3, 0, 1.3): put(TPL['shrub' + str(random.randint(0, 2))], q[0], 0.22, q[1] + dz, s=1.0)
    for q in ((-25.4, 1.5), (25.4, 1.5)):
        for dz in (-4, -2.4, 2.4, 4): put(TPL['shrub' + str(random.randint(0, 2))], q[0], 0.22, q[1] + dz, s=1.0)
    for i in range(7): put(TPL['pot'], -27 + i * 58 / 7, 0.14, -16.2, s=1.25)
    for i in range(4): put(TPL['pot'], -28.2, 0.14, -14 + i * 42 / 5 + 8.4, s=1.25)
    for (x, z) in [(-12, 1.5), (12, 1.5), (-12, -8), (12, -8), (-12, 22), (12, 22), (-40, 30.6), (40, 30.6)]:
        cyl(0.075, 8, M['frame'], x, 4, z, 14); box(2.6, 0.07, 0.12, M['frame'], x, 7.95, z)
        for sx in (-1.05, 1.05): box(0.9, 0.07, 0.36, M['frame'], x + sx, 7.93, z, bevel=0.02); box(0.74, 0.03, 0.26, M['lampglow'], x + sx, 7.88, z)
    for u in U:
        if u['act'] == 'fnb' and not u['floor'] and not u['rot'] and not u['pad']:
            for dx in (-2.2, 2.2): put(TPL['table'], u['x'] + dx, 0.14, u['z'] + 3.6)
    for dx in (-4, -1, 2, 5): put(TPL['table'], 37 + dx, 0.02, 22.4)

def traffic():
    spots = []
    x = -24 + 1.35
    while x < 24: spots += [(x, -12.6, 0), (x, 25.6, math.pi)]; x += 2.7
    x = -22 + 1.35
    while x < 22: spots += [(x, -1.2, 0), (x, 4.2, math.pi)]; x += 2.7
    for i, (x, z, r) in enumerate(spots):
        if (i * 7 + 3) % 5 > 2: continue
        if VIEW in ('front', 'west', 'walk') and (z in (-1.2, 4.2) or i % 3 == 0): continue  # eye-level views: keep the forecourt open, the lofted cars do not hold up close to the camera
        car(x + random.uniform(-0.12, 0.12), z + random.uniform(-0.25, 0.25), r + (math.pi if random.random() > 0.8 else 0) + random.uniform(-0.03, 0.03), random.randrange(len(PAINTS)), random.random() > 0.6)
        if z in (-12.6, 25.6): box(1.7, 0.12, 0.2, M['kerb'], x, 0.07, z + (-2.3 if z < 0 else 2.3), bevel=0.03)
    for (x, z, r, p, s) in [(-20, 37.2, math.pi / 2, 7, False), (14, 40.8, -math.pi / 2, 1, True), (60, 37.2, math.pi / 2, 3, False), (46.6, 16, 0, 5, False), (-64, 40.8, -math.pi / 2, 2, False)]: car(x, z, r, p, s)

def city():
    CITYM = [photo('city0', 'plaster', 4, 0.9, (0.9, 0.86, 0.78), 0.3), photo('city1', 'plaster', 4, 0.9, (0.78, 0.76, 0.72), 0.3), photo('city2', 'plaster', 4, 0.9, (0.86, 0.8, 0.7), 0.3)]
    wm = flat('citywin', (0.02, 0.03, 0.04), 0.05, 0.6, (1, 0.8, 0.5), 0.06 if EVE else 0.0)
    for i, (x, z, w, h, d) in enumerate([(-95, 62, 30, 16, 22), (-55, 66, 26, 12, 20), (-18, 64, 34, 20, 24), (28, 68, 30, 14, 22), (70, 62, 28, 18, 26), (112, 66, 30, 12, 20), (-140, 60, 34, 14, 26), (-98, -18, 26, 14, 40), (-104, 30, 24, 10, 24), (100, -20, 30, 16, 36), (104, 28, 24, 12, 26), (-70, -78, 40, 14, 24), (-10, -82, 46, 18, 26), (52, -80, 36, 12, 24), (110, -76, 34, 22, 28), (-150, -60, 40, 18, 30), (160, 10, 30, 26, 30), (-170, 10, 30, 22, 30)]):
        m = CITYM[i % 3]; box(w, h, d, m, x, h / 2, z); box(w + 0.4, 0.5, d + 0.4, M['cope'], x, h + 0.25, z)
        fl = 1.2
        while fl < h - 2:
            box(w + 0.06, 1.5, d - 3, wm, x, fl + 1.3, z); box(w - 3, 1.5, d + 0.06, wm, x, fl + 1.3, z); fl += 3.6

def world():
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links; bg = N['Background']
    name = 'qwantani_sunset_puresky' if EVE else 'qwantani_afternoon_puresky'; im = bpy.data.images.load(A + f'hdri/{name}.hdr')
    import numpy as np
    px = np.array(im.pixels[:], dtype=np.float32).reshape(im.size[1], im.size[0], 4)[:, :, :3].sum(axis=2); iy, ix = np.unravel_index(np.argmax(px), px.shape); u = ix / im.size[0]
    sun_az = (u - 0.5) * 2 * math.pi  # azimuth of the photographed sun in Blender's equirect convention (-Y forward)
    d = T(-0.5, 0.6, 0.62) if not EVE else T(-0.85, 0.2, 0.5); want = math.atan2(d.y, d.x)
    env = N.new('ShaderNodeTexEnvironment'); env.image = im; mp = N.new('ShaderNodeMapping'); tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Generated'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], env.inputs['Vector']); L.new(env.outputs['Color'], bg.inputs['Color'])
    # Blender equirect: u = atan2(dir.y, -dir.x) / (2π) + 0.5  ->  sun direction angle a = atan2(y, x) with  u-0.5 = atan2(y,-x)/(2π)
    a_sun = math.atan2(math.sin((u - 0.5) * 2 * math.pi), -math.cos((u - 0.5) * 2 * math.pi)); mp.inputs['Rotation'].default_value = (0, 0, (want - a_sun))
    bg.inputs['Strength'].default_value = 1.0 if not EVE else 0.35
    print('sun u', u, 'elev row', iy / im.size[1])

VIEWS = dict(bake=((44, 34, 74), (-2, 3, -6), 32), hero=((44, 34, 74), (-2, 3, -6), 32), front=((6, 5.2, 21), (-5, 4.4, -18), 24), walk=((10, 1.75, 6), (-14, 4.2, -20), 24), west=((18, 6.5, 8), (-30, 4.2, 0), 24), pad=((60, 6, 44), (36, 2.5, 18), 35), top=((-2, 150, 12), (-2, 0, -4), 40))
def camera():
    p, t, lens = VIEWS[VIEW]; cd = bpy.data.cameras.new('cam'); cd.lens = lens; cd.sensor_width = 36; cd.clip_end = 3000; cam = bpy.data.objects.new('cam', cd); C.objects.link(cam); cam.location = T(*p)
    cam.rotation_euler = (T(*t) - T(*p)).to_track_quat('-Z', 'Y').to_euler(); S.camera = cam; cd.dof.use_dof = VIEW in ('walk',); cd.dof.focus_distance = (T(*t) - T(*p)).length; cd.dof.aperture_fstop = 5.6; return cam

TPL = {}
def assets():
    TPL['tree'] = load('jacaranda_tree', 9.0); TPL['pot'] = load('potted_plant_02', 1.5); TPL['table'] = load('outdoor_table_chair_set_01', 0.95)
    for i, n in enumerate(('shrub_02', 'shrub_03', 'shrub_04')): TPL['shrub' + str(i)] = load(n, 0.9)
    for k, t in TPL.items(): t['key'] = k

GROUPS = {}
def _grp(name, fn):
    before = set(bpy.data.objects); fn(); GROUPS[name] = [o for o in bpy.data.objects if o not in before]
assets(); _grp('site', ground); _grp('build', building); _grp('shop', shopfronts); _grp('furn', furniture); _grp('cars', traffic); _grp('city', city); world(); cam = camera()

r = S.render; r.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SAMPLES; S.cycles.use_denoising = True; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = 0.02
S.cycles.max_bounces = 6; S.cycles.glossy_bounces = 4; S.cycles.transmission_bounces = 8; S.cycles.transparent_max_bounces = 12; S.cycles.caustics_reflective = False; S.cycles.caustics_refractive = False; S.cycles.sample_clamp_indirect = 8
r.resolution_x = RW; r.resolution_y = round(RW * 9 / 16); r.resolution_percentage = 100; r.threads_mode = 'AUTO'; r.filepath = OUT; r.image_settings.file_format = 'PNG'
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = 0.0 if not EVE else 0.45
bpy.context.view_layer.update()
# clickable areas: project each unit's facade rectangle to image coordinates (0..1, y down)
hot = {}
for u in U:
    f, ry = unit_xf(u); w, h = u['w'], u['h']; pts = []
    for (lx, ly) in ((-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)):
        v = world_to_camera_view(S, cam, T(*f(lx, ly, 0.1))); pts.append([round(v.x, 4), round(1 - v.y, 4), round(v.z, 2)])
    hot[u['id']] = pts
json.dump(hot, open(OUT.replace('.png', '.json'), 'w'))
if VIEW == 'bake': exec(open(HERE + '/bake.py').read())
else: bpy.ops.render.render(write_still=True); print('DONE', OUT)
