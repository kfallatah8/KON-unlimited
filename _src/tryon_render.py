"""مِرآة كُن v6 — try-on sprites rendered from the real-size models (Blender Cycles via bpy).
Each piece is built in its WEAR frame and rendered with an orthographic camera and a transparent film,
one sprite per viewing angle. The finger / wrist is a shadow catcher: it hides the back of the band and
receives the real contact shadow, so the sprite drops onto the live hand with correct occlusion.

Usage: /tmp/bvenv/bin/python tryon_render.py <out_dir> [ids comma|all] [samples] [px]
Writes <out>/<id>-<view>.png + <out>/meta.json (mm per sprite, anchor, angle).
Head frame (earrings): viewer at -Y, up +Z, sprite is the ear on screen-left; angle = head yaw toward screen-right.
Finger / wrist frame: limb axis = X, camera looks down -Z (back of the hand), angle = roll about the limb axis.
"""
import bpy, bmesh, math, sys, os, json
sys.path.insert(0, '/mnt/project-files/kon-masagh/render')
os.environ.setdefault('HDRI', '/tmp/studio2.hdr')
import scene as S
from mathutils import Vector, Matrix

OUT = sys.argv[1]; WANT = sys.argv[2] if len(sys.argv) > 2 else 'all'
SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 64
PX = int(sys.argv[4]) if len(sys.argv) > 4 else 640
os.makedirs(OUT, exist_ok=True)
META_PATH = os.path.join(OUT, 'meta.json')
META = json.load(open(META_PATH)) if os.path.exists(META_PATH) else {}


def stage():
    """Studio light with no floor: HDRI + a warm softbox key + a rim. Film is transparent."""
    S.MET.clear()
    sc = S.reset()
    world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
    nt = world.node_tree; bg = nt.nodes['Background']
    env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(S.HDRI)
    mapn = nt.nodes.new('ShaderNodeMapping'); tc = nt.nodes.new('ShaderNodeTexCoord')
    mapn.inputs['Rotation'].default_value = (0, 0, math.radians(110))
    nt.links.new(tc.outputs['Generated'], mapn.inputs['Vector'])
    nt.links.new(mapn.outputs['Vector'], env.inputs['Vector'])
    nt.links.new(env.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = 0.9
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = 'RGBA'
    sc.cycles.samples = SAMPLES
    sc.render.resolution_percentage = 100
    return sc


def light(name, loc, energy, size, color=(1, .96, .9)):
    l = bpy.data.lights.new(name, 'AREA'); l.size = size; l.energy = energy; l.color = color
    o = bpy.data.objects.new(name, l); S.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    return o


def ortho(view_dir, up, scale, px_w, px_h, target=(0, 0, 0)):
    """Orthographic camera looking along view_dir. scale = world units (cm) across the image width."""
    sc = bpy.context.scene
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = scale
    co = bpy.data.objects.new('cam', cam); S.link(co)
    d = Vector(view_dir).normalized(); t = Vector(target)
    co.location = t - d * 60
    # camera looks along its -Z, its +Y is up
    z = -d; x = Vector(up).cross(z).normalized(); y = z.cross(x)
    co.matrix_world = Matrix(((x.x, y.x, z.x, co.location.x), (x.y, y.y, z.y, co.location.y), (x.z, y.z, z.z, co.location.z), (0, 0, 0, 1)))
    cam.clip_start = 1; cam.clip_end = 200
    sc.camera = co
    sc.render.resolution_x = px_w; sc.render.resolution_y = px_h
    return co, x, y


def catcher(obj):
    obj.is_holdout = True
    m = bpy.data.materials.new('skin'); m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (0.78, 0.6, 0.5, 1); p.inputs['Roughness'].default_value = 0.6
    S.assign(obj, m)
    return obj


def limb(ry, rz, length=14):
    """Finger or wrist along X with an elliptical section (ry across the image, rz toward the camera)."""
    c = S.cylinder(1.0, length, 'limb', 96)
    c.rotation_euler = (0, math.radians(90), 0)
    bpy.context.view_layer.update()
    c.scale = (rz, ry, 1)   # local x -> world z after the turn, local y stays y
    return catcher(c)


def shot(pid, view, angle, cam, cx, cy, scale, anchor=(0, 0, 0), extra=None, limb_obj=None):
    sc = bpy.context.scene
    name = f'{pid}-{view}'
    if view in META.get(pid, {}) and os.path.exists(os.path.join(OUT, name + '.png')) and (limb_obj is None or os.path.exists(os.path.join(OUT, name + '-sh.png'))):
        print('skip', name, flush=True); return
    sc.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)
    if limb_obj is not None:
        # second pass: only the shadow the piece casts on the finger / wrist
        limb_obj.is_holdout = False; limb_obj.is_shadow_catcher = True
        hidden = [o for o in bpy.data.objects if o.type in ('MESH', 'FONT') and o is not limb_obj]
        for o in hidden: o.visible_camera = False
        rx, ry, smp = sc.render.resolution_x, sc.render.resolution_y, sc.cycles.samples
        sc.render.resolution_x = rx // 2; sc.render.resolution_y = ry // 2; sc.cycles.samples = max(24, smp // 2)
        sc.render.filepath = os.path.join(OUT, name + '-sh.png')
        bpy.ops.render.render(write_still=True)
        sc.render.resolution_x = rx; sc.render.resolution_y = ry; sc.cycles.samples = smp
        for o in hidden: o.visible_camera = True
        limb_obj.is_shadow_catcher = False; limb_obj.is_holdout = True
    # where the anchor (a 3D point of the wear frame) lands in the frame, as fractions from the top-left
    rel = Vector(anchor) - cam.location
    u = rel.dot(cx) / scale + 0.5
    aspect = sc.render.resolution_y / sc.render.resolution_x
    v = 0.5 - rel.dot(cy) / (scale * aspect)
    META.setdefault(pid, {})[view] = {'a': angle, 'scale_cm': scale, 'w': sc.render.resolution_x, 'h': sc.render.resolution_y, 'u': u, 'v': v, **(extra or {})}
    json.dump(META, open(META_PATH, 'w'), indent=1)
    print('done', name, flush=True)


def clear_cam():
    for o in list(bpy.data.objects):
        if o.type == 'CAMERA': bpy.data.objects.remove(o)


# ---------------- earrings (head frame) ----------------
EAR_VIEWS = [-30, -20, -10, 0, 10, 20, 30, 40, 50, 60, 70, 80]

def ear_lights():
    light('key', (-45, -70, 60), 52000, 55)
    light('fill', (55, -50, 10), 9000, 40, (1, .98, .95))
    light('rim', (30, 50, 40), 12000, 30)

def build_hoop():
    mm = S.metal('yellow')
    h = S.assign(S.band(1.25, 0.3, 0.24, 160, 32, 'hoop', open_gap=0.1), mm)   # axis Z, gap at +X
    # stand it up: ring plane = YZ (normal X), the gap (post) at the top
    h.rotation_euler = (math.radians(90), 0, 0)
    g0 = S.parent([h]); g0.rotation_euler = (0, math.radians(-90), 0)
    g1 = S.parent([g0]); g1.location = (0, 0, -(1.25 + 0.12))
    # a worn hoop flares away from the neck
    g2 = S.parent([g1]); g2.rotation_euler = (0, 0, math.radians(-66))
    return g2, 4.4

def build_pearl():
    pm = S.gem('pearl'); mm = S.metal('yellow')
    p = S.assign(S.sphere(0.42, 'pearl', 96), pm); p.location = (0, -0.46, -0.02)
    cup = S.assign(S.sphere(0.13, 'cup', 32), mm); cup.scale = (1, 0.5, 1); cup.location = (0, -0.06, -0.02)
    return S.parent([p, cup]), 1.9

def build_drop():
    mm = S.metal('yellow')
    hook = S.assign(S.band(0.3, 0.05, 0.05, 48, 10, 'hook', open_gap=1.4), mm); hook.rotation_euler = (0, 0, math.radians(-90)); hook.location = (0, 1.12, 0.05)
    st = S.assign(S.step_cut(0.55, 0.85, 0.38), S.gem('emerald')); st.location = (0, 0, 0.32)
    frame = S.assign(S.box(0.62, 0.92, 0.12, 'f', bevel=0.03), mm); frame.location = (0, 0, 0.06)
    cup = S.assign(S.cylinder(0.14, 0.1, 'c', 24), mm); cup.location = (0, 0.66, 0.05)
    d = S.assign(S.brilliant(0.11), S.gem('diamond')); d.location = (0, 0.66, 0.17)
    g = S.parent([hook, st, frame, cup, d])
    g.rotation_euler = (math.radians(90), 0, 0)      # flat +Z -> viewer (-Y), flat +Y -> up
    g1 = S.parent([g]); g1.location = (0, -0.1, -1.42)  # top of the hook at the lobe
    return g1, 3.4

def render_ear(pid, builder, views=EAR_VIEWS, centre=0.36):
    stage(); ear_lights()
    g, span = builder()
    rot = S.parent([g])
    cam, cx, cy = ortho((0, 1, 0), (0, 0, 1), span, PX, PX, target=(0, 0, -span * centre))
    for a in views:
        rot.rotation_euler = (0, 0, math.radians(a)); bpy.context.view_layer.update()
        shot(pid, f'y{a:+d}'.replace('+', 'p').replace('-', 'm'), a, cam, cx, cy, span)


# ---------------- rings (finger frame) ----------------
RING_VIEWS = [-60, -45, -30, -15, 0, 15, 30, 45, 60, 180]

def hand_lights():
    light('key', (-28, 24, 88), 52000, 70)
    light('fill', (50, -40, 40), 10000, 45, (1, .98, .95))
    light('rim', (10, -60, 20), 8000, 30)

def build_solitaire():
    parts, top = S.ring_stone_top('white', 0.86, 0.2, 0.17, lambda: S.brilliant(0.34), 'diamond', 0.2, 0.33)
    return parts, 0.86

def build_rawda():
    parts, top = S.ring_stone_top('yellow', 0.86, 0.24, 0.18, lambda: S.step_cut(0.62, 0.82, 0.42), 'emerald', 0.26, 0.36, halo=(0.48, 18, 0.055))
    return parts, 0.86

def build_signet():
    mm = S.metal('silver'); parts = []
    b = S.assign(S.band(0.95, 0.42, 0.22, name='band'), mm); b.rotation_euler = (math.radians(90), 0, 0); parts.append(b)
    top = 0.95 + 0.22
    plate = S.assign(S.cylinder(0.62, 0.2, 'plate', 64, bevel=0.03), mm); plate.scale = (1, 0.8, 1); plate.location = (0, 0, top - 0.02); parts.append(plate)
    onyx = S.assign(S.cylinder(0.52, 0.06, 'onyx', 64), S.gem('onyx')); onyx.scale = (1, 0.8, 1); onyx.location = (0, 0, top + 0.08); parts.append(onyx)
    return parts, 0.95

def render_ring(pid, builder, views=RING_VIEWS):
    stage(); hand_lights()
    parts, R = builder()
    g = S.parent(parts); g.rotation_euler = (0, 0, math.radians(90))      # band axis Y -> X (along the finger)
    roll = S.parent([g])
    lb = limb(R * 0.985, R * 0.985)
    span = 4.2
    cam, cx, cy = ortho((0, 0, -1), (0, 1, 0), span, PX, PX)
    for a in views:
        roll.rotation_euler = (math.radians(a), 0, 0); bpy.context.view_layer.update()
        shot(pid, f'r{a:+d}'.replace('+', 'p').replace('-', 'm'), a, cam, cx, cy, span, extra={'limb_cm': R * 2}, limb_obj=lb)


# ---------------- bracelets (wrist frame) ----------------
WRIST_VIEWS = [-45, -30, -15, 0, 15, 30, 45, 180]
WRIST = (2.75, 1.95)   # half width across, half thickness (cm)

def build_bangle():
    mm = S.metal('yellow')
    R = 3.0; w = 0.3; t = 0.24
    b = S.assign(S.band(R, w, t, 220, 40, 'bangle'), mm); b.scale = (1.0, 0.84, 1.0)
    yb = -(R + t) * 0.84
    cup = S.assign(S.cylinder(0.27, 0.16, 'cup', 48, bevel=0.02), mm); cup.scale = (1.45, 1, 1); cup.rotation_euler = (math.radians(90), 0, 0); cup.location = (0, yb - 0.02, 0)
    st = S.assign(S.brilliant(0.22, stretch=1.45), S.gem('diamond')); st.rotation_euler = (math.radians(90), 0, 0); st.location = (0, yb - 0.12, 0)
    g = S.parent([b, cup, st])
    # flat layout: ring in XY, stone at -Y. Worn: ring in YZ, wide across Y, stone on top (+Z)
    g.rotation_euler = (math.radians(-90), 0, 0)          # -Y -> +Z, ring now in XZ, wide along X
    g1 = S.parent([g]); g1.rotation_euler = (0, 0, math.radians(90))   # wide axis X -> Y, ring plane YZ
    # a bangle hangs: its inner top rests on the top of the wrist
    g2 = S.parent([g1]); g2.location = (0, 0, -(R * 0.84 - WRIST[1]))
    return g2

def build_tennis():
    mm = S.metal('white'); parts = []
    n = 46; Ry = WRIST[0] + 0.12; Rz = WRIST[1] + 0.12
    for i in range(n):
        a = 2 * math.pi * i / n
        y = math.cos(a) * Ry; z = math.sin(a) * Rz
        # outward normal of the ellipse
        ny, nz = math.cos(a) / Ry, math.sin(a) / Rz
        th = math.atan2(nz, ny) - math.pi / 2
        e = bpy.data.objects.new('lnk', None); S.link(e); e.location = (0, y, z); e.rotation_euler = (th, 0, 0)
        cup = S.assign(S.cylinder(0.17, 0.16, 'cup', 24), mm); cup.location = (0, 0, 0.0); cup.parent = e
        s = S.assign(S.brilliant(0.15), S.gem('diamond')); s.location = (0, 0, 0.11); s.parent = e
        for k in range(4):
            b = 2 * math.pi * k / 4 + math.pi / 4
            tp = S.assign(S.sphere(0.03, 'tp', 10), mm); tp.location = (math.cos(b) * 0.15, math.sin(b) * 0.15, 0.15); tp.parent = e
        parts.append(e)
    return S.parent(parts)

def render_wrist(pid, builder, views=WRIST_VIEWS, lean=0):
    stage(); hand_lights()
    g = builder()
    tilt = S.parent([g]); tilt.rotation_euler = (0, math.radians(lean), 0)   # a worn bracelet leans a little
    lb = limb(WRIST[0], WRIST[1])
    roll = S.parent([tilt, lb])
    span = 9.0
    cam, cx, cy = ortho((0, 0, -1), (0, 1, 0), span, PX, PX)
    for a in views:
        roll.rotation_euler = (math.radians(a), 0, 0); bpy.context.view_layer.update()
        # the visible width of the wrist at this roll (for fitting to the real wrist)
        wy = math.hypot(WRIST[0] * math.cos(math.radians(a)), WRIST[1] * math.sin(math.radians(a))) * 2
        shot(pid, f'r{a:+d}'.replace('+', 'p').replace('-', 'm'), a, cam, cx, cy, span, extra={'limb_cm': wy}, limb_obj=lb)


# ---------------- necklaces: pendant + a tileable chain ----------------
def neck_lights():
    light('key', (-45, -70, 60), 50000, 55)
    light('fill', (55, -50, 10), 9000, 40, (1, .98, .95))

def render_chain(pid, metal_kind, link_len, wire):
    stage(); neck_lights()
    mm = S.metal(metal_kind)
    n = 14; pitch = link_len * 0.78
    pts = [(-(n * pitch) / 2, 0, 0), ((n * pitch) / 2, 0, 0)]
    objs = S.chain_along(pts, link_len, wire, mm)
    g = S.parent(objs); g.rotation_euler = (math.radians(90), 0, 0)
    period = pitch * 2
    span = period * 4
    px_w = 384; px_h = 96
    cam, cx, cy = ortho((0, 1, 0), (0, 0, 1), span, px_w, px_h)
    shot(pid, 'chain', 0, cam, cx, cy, span, extra={'period_cm': period})

def render_pendant(pid):
    stage(); neck_lights()
    mm = S.metal('yellow')
    st = S.assign(S.brilliant(0.3), S.gem('diamond')); st.location = (0, -0.37, 0.27)
    bez = S.assign(S.band(0.3, 0.26, 0.07, 64, 16, 'bez'), mm); bez.location = (0, -0.37, 0.17)
    bail = S.assign(S.torus(0.12, 0.03, 32, 10, 'bail'), mm); bail.location = (0, 0, 0.05); bail.rotation_euler = (0, math.radians(90), 0)
    g = S.parent([st, bez, bail]); g.rotation_euler = (math.radians(90), 0, 0)
    span = 1.5
    cam, cx, cy = ortho((0, 1, 0), (0, 0, 1), span, 384, 384, target=(0, 0, -0.32))
    shot(pid, 'pendant', 0, cam, cx, cy, span)

def render_namedisc(pid):
    stage(); neck_lights()
    disc = S.assign(S.cylinder(0.62, 0.08, 'disc', 96, bevel=0.025), S.principled('brushed', Base_Color=(0.93, 0.66, 0.32, 1), Metallic=1.0, Roughness=0.3)[0])
    disc.location = (0, 0, 0.05)
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = "\u0646"; cu.size = 0.9; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = 0.012; cu.bevel_depth = 0.004
    try: cu.font = bpy.data.fonts.load('/tmp/naskh.ttf')
    except Exception as e: print('font', e)
    to = bpy.data.objects.new('t', cu); S.link(to); to.location = (0, 0.1, 0.1); cu.materials.append(S.metal('yellow'))
    # a small loop on each side where the chain meets the disc
    parts = [disc, to]
    for sx in (-1, 1):
        lp = S.assign(S.torus(0.07, 0.018, 24, 8, 'lp'), S.metal('yellow')); lp.location = (sx * 0.66, 0.0, 0.05); parts.append(lp)
    g = S.parent(parts); g.rotation_euler = (math.radians(90), 0, 0)
    span = 1.8
    cam, cx, cy = ortho((0, 1, 0), (0, 0, 1), span, 384, 384)
    shot(pid, 'pendant', 0, cam, cx, cy, span)


JOBS = {
    'hoop': lambda: render_ear('hoop', build_hoop),
    'pearl': lambda: render_ear('pearl', build_pearl, [-30, -10, 10, 30, 50, 70], centre=0.0),   # a stud sits on the anchor, so centre the frame on it
    'emerald': lambda: render_ear('emerald', build_drop),
    'solitaire': lambda: render_ring('solitaire', build_solitaire),
    'rawda': lambda: render_ring('rawda', build_rawda),
    'signet': lambda: render_ring('signet', build_signet),
    'bangle': lambda: render_wrist('bangle', build_bangle, lean=16),
    'tennis': lambda: render_wrist('tennis', build_tennis, lean=5),
    'drop': lambda: (render_chain('drop', 'yellow', 0.14, 0.018), render_pendant('drop')),
    'name': lambda: (render_chain('name', 'yellow', 0.12, 0.015), render_namedisc('name')),
}

if __name__ == '__main__':
    only = os.environ.get('VIEWS')
    if only:
        v = [int(x) for x in only.split(',')]
        EAR_VIEWS[:] = v; RING_VIEWS[:] = v; WRIST_VIEWS[:] = v
        JOBS['pearl'] = lambda: render_ear('pearl', build_pearl, v, centre=0.0)
    for j in (list(JOBS) if WANT == 'all' else WANT.split(',')):
        JOBS[j]()
