"""مِرآة كُن v7 — export the real-size models as GLB for the real-time 3D mirror.
Same builders as the v6 sprites (tryon_render.py). Units: centimetres. One mesh per material, names kept:
metal_yellow, metal_white, metal_silver, brushed, diamond, emerald, pearl, onyx.

Frames after export (glTF, Y up):
  earring   origin = piercing on the lobe, +Y up, +Z out of the face, built for the ear on the -X side
  ring      origin = centre of the finger, +X along the finger, +Y out of the back of the hand
  bracelet  origin = centre of the wrist, +X along the forearm, +Y out of the back of the hand
  pendant   origin = where the chain carries it, +Y up, +Z toward the viewer

Usage: /tmp/bvenv/bin/python glb_export.py <out_dir> [ids comma|all]
"""
import bpy, math, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tryon_render as T
S = T.S

OUT = sys.argv[1]; WANT = sys.argv[2] if len(sys.argv) > 2 else 'all'
os.makedirs(OUT, exist_ok=True)


def fresh():
    S.MET.clear(); S.reset()


def pendant_drop():
    mm = S.metal('yellow')
    st = S.assign(S.brilliant(0.3), S.gem('diamond')); st.location = (0, -0.37, 0.27)
    bez = S.assign(S.band(0.3, 0.26, 0.07, 64, 16, 'bez'), mm); bez.location = (0, -0.37, 0.17)
    bail = S.assign(S.torus(0.12, 0.03, 32, 10, 'bail'), mm); bail.location = (0, 0, 0.05); bail.rotation_euler = (0, math.radians(90), 0)
    g = S.parent([st, bez, bail]); g.rotation_euler = (math.radians(90), 0, 0)
    return g


def pendant_name():
    brushed = S.principled('brushed', Base_Color=(0.93, 0.66, 0.32, 1), Metallic=1.0, Roughness=0.3)[0]
    disc = S.assign(S.cylinder(0.62, 0.08, 'disc', 96, bevel=0.025), brushed); disc.location = (0, 0, 0.05)
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = "\u0646"; cu.size = 0.9; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = 0.012; cu.bevel_depth = 0.004
    try: cu.font = bpy.data.fonts.load('/tmp/naskh.ttf')
    except Exception as e: print('font', e)
    to = bpy.data.objects.new('t', cu); S.link(to); to.location = (0, 0.1, 0.1); cu.materials.append(S.metal('yellow'))
    parts = [disc, to]
    for sx in (-1, 1):
        lp = S.assign(S.torus(0.07, 0.018, 24, 8, 'lp'), S.metal('yellow')); lp.location = (sx * 0.66, 0.0, 0.05); parts.append(lp)
    g = S.parent(parts); g.rotation_euler = (math.radians(90), 0, 0)
    return g


def ring(builder):
    parts, R = builder()
    g = S.parent(parts); g.rotation_euler = (0, 0, math.radians(90))
    return g


BUILD = {
    'hoop': lambda: T.build_hoop()[0],
    'pearl': lambda: T.build_pearl()[0],
    'emerald': lambda: T.build_drop()[0],
    'solitaire': lambda: ring(T.build_solitaire),
    'rawda': lambda: ring(T.build_rawda),
    'signet': lambda: ring(T.build_signet),
    'bangle': T.build_bangle,
    'tennis': T.build_tennis,
    'drop': pendant_drop,
    'name': pendant_name,
}


def bake(pid):
    """Apply modifiers and transforms, join by material, export."""
    bpy.context.view_layer.update()
    objs = [o for o in bpy.context.scene.objects if o.type in ('MESH', 'FONT', 'CURVE')]
    for o in objs:
        for m in list(o.modifiers):
            if m.type == 'SUBSURF': o.modifiers.remove(m)      # the base rings are dense enough for real time
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.make_single_user(object=True, obdata=True)
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    groups = {}
    for o in objs:
        name = o.data.materials[0].name if o.data.materials else 'metal_yellow'
        groups.setdefault(name.split('.')[0], []).append(o)
    keep = []
    for name, os_ in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in os_: o.select_set(True)
        bpy.context.view_layer.objects.active = os_[0]
        if len(os_) > 1: bpy.ops.object.join()
        ob = bpy.context.view_layer.objects.active; ob.name = name; ob.data.name = name; keep.append(ob)
    for o in list(bpy.context.scene.objects):
        if o not in keep: bpy.data.objects.remove(o)
    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in keep)
    bb = [[min(v.co[i] for o in keep for v in o.data.vertices) for i in range(3)], [max(v.co[i] for o in keep for v in o.data.vertices) for i in range(3)]]
    path = os.path.join(OUT, pid + '.glb')
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_apply=True, export_yup=True, export_cameras=False, export_lights=False,
                              export_materials='EXPORT', export_texcoords=False, export_animations=False, use_selection=True)
    print(f'{pid}: {tris} tris, {os.path.getsize(path) // 1024} KB, parts {sorted(groups)}, bbox {[[round(x, 2) for x in b] for b in bb]}')
    return {'tris': tris, 'parts': sorted(groups), 'bbox': bb}


if __name__ == '__main__':
    meta = {}
    for pid in (list(BUILD) if WANT == 'all' else WANT.split(',')):
        fresh(); BUILD[pid](); meta[pid] = bake(pid)
    json.dump(meta, open(os.path.join(OUT, 'glb.json'), 'w'), indent=1)
