import os
# KON hero, photoreal: a piece of coal split open on black obsidian, a brilliant-cut diamond rising
# out of it. Blender (bpy) + Cycles, CPU. Usage:
#   python scene.py <out.png> <w> <h> <samples> [shot]
# shot: desk (16:9, subject upper centre) | phone (9:16) | rough | half | cut (tier objects, transparent)
import bpy, bmesh, math, sys, random, os
from mathutils import Vector, Matrix

out, W, H, S = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
shot = sys.argv[5] if len(sys.argv) > 5 else 'desk'
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = S
sc.cycles.use_denoising = True
try: sc.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
sc.cycles.max_bounces = 24; sc.cycles.glossy_bounces = 16; sc.cycles.transmission_bounces = 24; sc.cycles.transparent_max_bounces = 16
sc.cycles.caustics_reflective = True; sc.cycles.caustics_refractive = True
sc.cycles.blur_glossy = 0.4
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.film_transparent = shot in ('rough', 'half', 'cut')
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA' if sc.render.film_transparent else 'RGB'
sc.render.image_settings.color_depth = '16'

def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links

def setin(node, key, val):
    if key in node.inputs: node.inputs[key].default_value = val

# ── world: near-black teal with a faint vertical falloff ─────────────────────────────────────────
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
wn = w.node_tree.nodes; bg = wn['Background']
bg.inputs[0].default_value = (0.0004, 0.0025, 0.003, 1) if shot in ('desk', 'phone', 'morph', 'morphp') else (0.05, 0.09, 0.09, 1); bg.inputs[1].default_value = 1.0
# round 21: for the morph the camera still sees black, but light that has travelled through the stone
# (ray depth >= 2) sees a soft studio dome, so the cut stays crisp white instead of black glass
if shot in ('morph', 'morphp'):
    wl = w.node_tree.links
    wout = wn['World Output']
    env = wn.new('ShaderNodeBackground')
    tc = wn.new('ShaderNodeTexCoord'); sxyz = wn.new('ShaderNodeSeparateXYZ'); wl.new(tc.outputs['Generated'], sxyz.inputs[0])
    ramp = wn.new('ShaderNodeValToRGB'); wl.new(sxyz.outputs['Z'], ramp.inputs[0])
    ramp.color_ramp.elements[0].position = 0.42; ramp.color_ramp.elements[0].color = (0.004, 0.008, 0.009, 1)
    ramp.color_ramp.elements[1].position = 0.75; ramp.color_ramp.elements[1].color = (0.62, 0.70, 0.70, 1)
    wl.new(ramp.outputs['Color'], env.inputs['Color']); env.inputs['Strength'].default_value = float(os.environ.get('ENV', '1.0'))
    lp = wn.new('ShaderNodeLightPath'); cmp = wn.new('ShaderNodeMath'); cmp.operation = 'GREATER_THAN'; cmp.inputs[1].default_value = 0.5
    wl.new(lp.outputs['Transmission Depth'], cmp.inputs[0])
    mix = wn.new('ShaderNodeMixShader'); wl.new(cmp.outputs[0], mix.inputs[0]); wl.new(bg.outputs[0], mix.inputs[1]); wl.new(env.outputs[0], mix.inputs[2])
    wl.new(mix.outputs[0], wout.inputs['Surface'])

# ── diamond: round brilliant (57 facets, simplified rings) ───────────────────────────────────────
def brilliant(r=1.0):
    bm = bmesh.new()
    def ring(n, rad, z, off=0.0):
        return [bm.verts.new((rad * math.cos(2 * math.pi * (i + off) / n), rad * math.sin(2 * math.pi * (i + off) / n), z)) for i in range(n)]
    table = ring(8, 0.53 * r, 0.30 * r, 0.0)
    star = ring(8, 0.78 * r, 0.215 * r, 0.5)
    gu = ring(16, 1.0 * r, 0.035 * r, 0.0)
    gl = ring(16, 1.0 * r, -0.005 * r, 0.0)
    pav = ring(8, 0.62 * r, -0.30 * r, 0.0)
    cul = bm.verts.new((0, 0, -0.86 * r))
    bm.faces.new(table)
    for i in range(8):
        a, b = table[i], table[(i + 1) % 8]; s = star[i]
        bm.faces.new((a, s, b)[::-1])
        # kite between star points down to girdle
        g0, g1, g2 = gu[2 * i], gu[2 * i + 1], gu[(2 * i + 2) % 16]
        bm.faces.new((b, s, g1, g2, star[(i + 1) % 8])[::-1] if False else (s, g1, g2)[::-1])
        bm.faces.new((a, gu[2 * i], s)[::-1] if False else (s, g0, g1)[::-1])
    for i in range(8):
        # main bezel kite: table vertex, star i-1, girdle 2i, star i
        t = table[i]; sp = star[(i - 1) % 8]; s = star[i]; g = gu[2 * i]
        bm.faces.new((t, sp, g, s)[::-1])
    for i in range(16):
        bm.faces.new((gu[i], gu[(i + 1) % 16], gl[(i + 1) % 16], gl[i])[::-1])
    for i in range(8):
        g0, g1, g2 = gl[2 * i], gl[2 * i + 1], gl[(2 * i + 2) % 16]
        p0, p1 = pav[i], pav[(i + 1) % 8]
        bm.faces.new((g0, g1, p0)); bm.faces.new((g1, p1, p0)); bm.faces.new((g1, g2, p1))
        bm.faces.new((p0, p1, cul))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('diamond'); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new('diamond', me); sc.collection.objects.link(ob)
    return ob

dm, n, l = node_mat('diamond')
n.remove(n['Principled BSDF'])
g = n.new('ShaderNodeBsdfGlass'); setin(g, 'IOR', 2.417); setin(g, 'Roughness', 0.0)
setin(g, 'Color', (0.97, 0.99, 1.0, 1)); setin(g, 'Dispersion', 0.045)
l.new(g.outputs[0], n['Material Output'].inputs[0])

# ── coal: displaced rock, crystalline anthracite with glints ─────────────────────────────────────
def rock(name, seed, scale):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7, radius=1)
    ob = bpy.context.active_object; ob.name = name
    ob.scale = scale
    tex = bpy.data.textures.new(name + 't', 'VORONOI'); tex.noise_scale = 0.55; tex.distance_metric = 'DISTANCE'
    d = ob.modifiers.new('d', 'DISPLACE'); d.texture = tex; d.strength = 0.42; d.mid_level = 0.55
    tex2 = bpy.data.textures.new(name + 'n', 'CLOUDS'); tex2.noise_scale = 0.35
    d2 = ob.modifiers.new('d2', 'DISPLACE'); d2.texture = tex2; d2.strength = 0.18
    bpy.ops.object.shade_smooth()
    return ob

cm, n, l = node_mat('coal')
p = n['Principled BSDF']
setin(p, 'Base Color', (0.006, 0.007, 0.008, 1)); setin(p, 'Roughness', 0.42); setin(p, 'Metallic', 0.0)
setin(p, 'Specular IOR Level', 0.55)
vor = n.new('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value = 26; vor.feature = 'F1'
bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.7
l.new(vor.outputs['Distance'], bump.inputs['Height']); l.new(bump.outputs['Normal'], p.inputs['Normal'])
mix = n.new('ShaderNodeMapRange'); mix.inputs['From Min'].default_value = 0; mix.inputs['From Max'].default_value = 1
mix.inputs['To Min'].default_value = 0.38; mix.inputs['To Max'].default_value = 0.72
noi = n.new('ShaderNodeTexNoise'); noi.inputs['Scale'].default_value = 9
l.new(noi.outputs['Fac'], mix.inputs['Value']); l.new(mix.outputs['Result'], p.inputs['Roughness'])

# inner glow material (the split faces): warm-teal ember
gm, n, l = node_mat('ember')
p = n['Principled BSDF']; setin(p, 'Base Color', (0.004, 0.005, 0.005, 1)); setin(p, 'Roughness', 1.0); setin(p, 'Specular IOR Level', 0.0)
setin(p, 'Emission Color', (0.2, 0.9, 0.8, 1)); setin(p, 'Emission Strength', 0.6)
vn = n.new('ShaderNodeTexNoise'); vn.inputs['Scale'].default_value = 7.0; vn.inputs['Detail'].default_value = 6
mr0 = n.new('ShaderNodeMapRange'); mr0.inputs['From Min'].default_value = 0.55; mr0.inputs['From Max'].default_value = 0.72; mr0.inputs['To Min'].default_value = 0.0; mr0.inputs['To Max'].default_value = 0.9
l.new(vn.outputs['Fac'], mr0.inputs['Value']); l.new(mr0.outputs['Result'], p.inputs['Emission Strength'])
bp0 = n.new('ShaderNodeBump'); bp0.inputs['Strength'].default_value = 0.8; vz = n.new('ShaderNodeTexVoronoi'); vz.inputs['Scale'].default_value = 22
l.new(vz.outputs['Distance'], bp0.inputs['Height']); l.new(bp0.outputs['Normal'], p.inputs['Normal'])

def split_rock(seed, size, gap, tilt):
    a = rock('coalA', seed, size)
    bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.object.modifier_apply(modifier='d2')
    a.data.materials.append(cm); a.data.materials.append(gm)
    b = a.copy(); b.data = a.data.copy(); sc.collection.objects.link(b)
    for ob, sgn in ((a, 1), (b, -1)):
        bm = bmesh.new(); bm.from_mesh(ob.data)
        plane_no = Vector((1, 0, 0.18)).normalized() * sgn
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        res = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, 0), plane_no=plane_no, clear_inner=True)
        edges = [e for e in res['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
        f = bmesh.ops.holes_fill(bm, edges=edges, sides=0)
        for fc in f['faces']: fc.material_index = 1
        bm.to_mesh(ob.data); bm.free()
        ob.location.x += gap * sgn
        ob.rotation_euler.y = tilt * sgn
        ob.rotation_euler.z = TWIST * sgn
    return a, b

objs = []
MT = float(os.environ.get('MT', '0'))  # morph progress 0..1 for shot 'morph'
TWIST = float(sys.argv[6]) if len(sys.argv) > 6 else -0.3
if shot in ('desk', 'phone'):
    a, b = split_rock(3, (1.25, 1.05, 0.82), 0.55, 0.16)
    a.location.z = b.location.z = 0.62
    dia = brilliant(0.92); dia.data.materials.append(dm)
    dia.location = (0.0, 0.02, 1.85); dia.rotation_euler = (math.radians(14), math.radians(-6), math.radians(11))
    for f in dia.data.polygons: f.use_smooth = False
    objs = [a, b, dia]
elif shot in ('morph', 'morphp'):
    from mathutils.bvhtree import BVHTree
    # round 22: no phase starts or stops hard. Shape, glow and clearing overlap, each on a gentle sine ease,
    # and the spin decelerates to rest exactly on the pose of the 4K still
    u = min(1, max(0, MT))
    sine = lambda x: 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, x)))
    sstep = lambda a, b, x: (lambda y: y * y * (3 - 2 * y))(min(1, max(0, (x - a) / (b - a))))
    t = sine(u)
    spin = (1 - u) ** 3 * 0.9
    C = Vector((0, 0.02, 1.45))
    dia = brilliant(0.95); dia.data.materials.append(dm); dia.location = C
    dia.rotation_euler = (math.radians(14), math.radians(-6), math.radians(11) - spin)
    # round 26: SPIN turns the stone about its own axis (8-fold cut, so 45 degrees loops seamlessly)
    if os.environ.get('SPIN'): dia.data.transform(Matrix.Rotation(math.radians(float(os.environ['SPIN'])), 4, 'Z'))
    for f in dia.data.polygons: f.use_smooth = False
    bpy.context.view_layer.update()
    dme = dia.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    mw = dia.matrix_world
    bvh = BVHTree.FromPolygons([mw @ v.co for v in dme.vertices], [tuple(p.vertices) for p in dme.polygons])
    r = rock('coal', 5, (1.22, 1.1, 1.04))
    bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.object.modifier_apply(modifier='d2')
    r.location = C; r.rotation_euler.z = -spin
    bpy.context.view_layer.update()
    rw = r.matrix_world; inv = rw.inverted()
    k = sine(u / 0.86)  # the stone flows onto the cut over most of the shot
    for v in r.data.vertices:
        P = rw @ v.co
        Q, _, _, _ = bvh.find_nearest(P)
        v.co = inv @ P.lerp(Q * 1.004 + (Q - C) * 0.004, k)
    r.data.update()
    # coal clears into the diamond: dark stone -> glowing seams (pressure) -> transparent
    m2 = cm.copy(); n2 = m2.node_tree.nodes; l2 = m2.node_tree.links
    p2 = n2['Principled BSDF']
    glow = math.exp(-((u - 0.46) / 0.2) ** 2)  # one soft breath of light, peaking mid-way
    setin(p2, 'Emission Color', (0.3, 1.0, 0.9, 1))
    ve = n2.new('ShaderNodeTexVoronoi'); ve.feature = 'DISTANCE_TO_EDGE'; ve.inputs['Scale'].default_value = 2.1
    tc2 = n2.new('ShaderNodeTexCoord'); nz2 = n2.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 2.5
    vm2 = n2.new('ShaderNodeVectorMath'); vm2.operation = 'MULTIPLY_ADD'; vm2.inputs[1].default_value = (0.35, 0.35, 0.35)
    l2.new(nz2.outputs['Color'], vm2.inputs[0]); l2.new(tc2.outputs['Object'], vm2.inputs[2]); l2.new(vm2.outputs[0], ve.inputs['Vector'])
    mr3 = n2.new('ShaderNodeMapRange'); mr3.inputs['From Min'].default_value = 0.0; mr3.inputs['From Max'].default_value = 0.012
    mr3.inputs['To Min'].default_value = 1.9 * glow; mr3.inputs['To Max'].default_value = 0.0
    l2.new(ve.outputs['Distance'], mr3.inputs['Value']); l2.new(mr3.outputs['Result'], p2.inputs['Emission Strength'])
    tr = n2.new('ShaderNodeBsdfTransparent'); mx = n2.new('ShaderNodeMixShader')
    clear = sstep(0.5, 0.97, u)  # the coal dissolves slowly instead of popping
    mx.inputs['Fac'].default_value = clear
    out_ = n2['Material Output']
    l2.new(p2.outputs[0], mx.inputs[1]); l2.new(tr.outputs[0], mx.inputs[2]); l2.new(mx.outputs[0], out_.inputs[0])
    r.data.materials.clear(); r.data.materials.append(m2)
    r.name = 'coal'
    if clear >= 0.999: bpy.data.objects.remove(r)
elif shot == 'rough':
    TWIST = 0.0
    a, b = split_rock(5, (1.1, 0.95, 0.8), 0.0, 0.0)
elif shot == 'half':
    a, b = split_rock(4, (1.0, 0.9, 0.75), 0.42, 0.18)
    dia = brilliant(0.45); dia.data.materials.append(dm); dia.location = (0, 0, 0.18); dia.rotation_euler = (math.radians(18), 0, 0.3)
elif shot == 'cut':
    dia = brilliant(1.0); dia.data.materials.append(dm); dia.rotation_euler = (math.radians(10), 0, 0.25); dia.location.z = 0.2

# ── ground: black obsidian, slightly rippled, for reflections ────────────────────────────────────
if shot in ('desk', 'phone', 'morph', 'morphp'):
    bpy.ops.mesh.primitive_plane_add(size=240, location=(0, 0, -0.05))
    gr = bpy.context.active_object
    om, n, l = node_mat('obsidian'); p = n['Principled BSDF']
    setin(p, 'Base Color', (0.001, 0.003, 0.0035, 1)); setin(p, 'Roughness', 0.2); setin(p, 'Specular IOR Level', 0.35)
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Detail'].default_value = 3
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.06
    l.new(nz.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs['Normal'], p.inputs['Normal'])
    # roughness grows with distance, so the reflection fades into the dark
    tc = n.new('ShaderNodeTexCoord'); vl = n.new('ShaderNodeVectorMath'); vl.operation = 'LENGTH'
    mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 3; mr.inputs['From Max'].default_value = 40
    mr.inputs['To Min'].default_value = 0.12; mr.inputs['To Max'].default_value = 0.9
    l.new(tc.outputs['Object'], vl.inputs[0]); l.new(vl.outputs['Value'], mr.inputs['Value']); l.new(mr.outputs['Result'], p.inputs['Roughness'])
    gr.data.materials.append(om)

# ── studio: strip softboxes the diamond reflects (hidden from camera), key, rim, kicker ──────────
def area(name, loc, rot, size, color, power, shape='RECTANGLE', sx=None, cam=False):
    L = bpy.data.lights.new(name, 'AREA'); L.shape = shape; L.size = size
    if sx is not None: L.size_y = sx
    L.color = color; L.energy = power
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    o.visible_camera = cam
    return o

def look(o, at=(0, 0, 1.2)):
    d = Vector(at) - o.location; o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

gold = (1.0, 0.88, 0.7); teal = (0.45, 1.0, 0.92); white = (1, 0.98, 0.95)
k = area('key', (-4.5, -3.5, 6.0), (0, 0, 0), 2.2, (0.92, 0.95, 1.0), 520); look(k)
r = area('rim', (4.8, 4.5, 3.2), (0, 0, 0), 3.0, teal, 1100); look(r)
r2 = area('rim2', (-4.2, 5.0, 2.4), (0, 0, 0), 2.0, teal, 900); look(r2)
t = area('top', (0, 0, 7.5), (0, 0, 0), 1.6, white, 700); look(t)
# narrow strips: the facets catch these as crisp white/gold lines (classic jewellery lighting)
strips = []
for i in range(12):
    a_ = 2 * math.pi * i / 12 + 0.2
    rr = 3.2 + 0.6 * (i % 2)
    z = 2.6 + 1.6 * ((i * 5) % 3) / 2
    c = gold if i % 4 == 1 else (teal if i % 4 == 3 else white)
    strips.append((rr * math.cos(a_), rr * math.sin(a_), z, c, 520 + 120 * (i % 3)))
strips.append((0, -1.2, 6.0, white, 700))
for i, (x, y, z, c, pw) in enumerate(strips):
    s = area(f'strip{i}', (x, y, z), (0, 0, 0), 0.22, c, pw, 'RECTANGLE', 2.0); look(s, (0, 0, 1.7))
dcol = bpy.data.collections.new('gemonly'); sc.collection.children.link(dcol)
for ob in list(sc.objects):
    if ob.name.startswith('diamond'): dcol.objects.link(ob)
subj = bpy.data.collections.new('subject'); sc.collection.children.link(subj)
for ob in list(sc.objects):
    if ob.name.startswith('coal') or ob.name.startswith('diamond'): subj.objects.link(ob)
if not dcol.objects:
    for ob in [o for o in sc.objects if o.name.startswith('strip')]: bpy.data.objects.remove(ob)
for ob in sc.objects:
    if ob.type == 'LIGHT':
        ob.light_linking.receiver_collection = dcol if ob.name.startswith('strip') else subj
# ember inside the split: a small teal point between the halves
if shot in ('desk', 'phone', 'half'):
    pl = bpy.data.lights.new('ember', 'POINT'); pl.energy = 7 if shot != 'half' else 5; pl.color = teal; pl.shadow_soft_size = 0.3
    po = bpy.data.objects.new('ember', pl); sc.collection.objects.link(po); po.visible_glossy = False; po.location = (0, 0.05, 0.75 if shot != 'half' else 0.1)

# ── camera ───────────────────────────────────────────────────────────────────────────────────────
cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
cd.dof.use_dof = True; cd.dof.aperture_fstop = 2.8
if shot == 'desk':
    cd.lens = 62; cam.location = (0, -13.5, 2.6); look(cam, (0, 0, 1.3)); cd.dof.focus_distance = 13.6
    cd.shift_y = -0.06   # subject sits in the upper half, the headline below
elif shot == 'morph':
    cd.lens = 64; cam.location = (0, -13.5, 2.3); look(cam, (0, 0, 1.25)); cd.dof.focus_distance = 13.6
    cd.shift_y = -0.02
elif shot == 'morphp':
    cd.lens = 62; cam.location = (0, -13.5, 2.4); look(cam, (0, 0, 1.3)); cd.dof.focus_distance = 13.6
    cd.shift_y = -0.12
elif shot == 'phone':
    cd.lens = 62; cam.location = (0, -13.5, 2.4); look(cam, (0, 0, 1.0)); cd.dof.focus_distance = 10.6
    cd.shift_y = -0.12
else:
    cd.lens = 70; cam.location = (0, -7.5, 2.6); look(cam, (0, 0, 0.1 if shot != 'cut' else 0)); cd.dof.use_dof = False
    if shot == 'cut': cam.location = (0, -6.4, 1.6); look(cam, (0, 0, 0.1))

# round 26: BORDER=x0,x1,y0,y1 renders only the stone (crop) for the interactive spin frames
if os.environ.get('BORDER'):
    x0, x1, y0, y1 = map(float, os.environ['BORDER'].split(','))
    sc.render.use_border = True; sc.render.use_crop_to_border = True
    sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = x0, x1, y0, y1
bpy.ops.render.render(write_still=False)
bpy.data.images['Render Result'].save_render(out)
print('saved', out)
