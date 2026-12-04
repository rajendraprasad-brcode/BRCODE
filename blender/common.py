# BR Code.ai product models: shared helpers for the Blender build scripts (blender/sofa.py, blender/chair.py).
# Every part is its own named object, so the website can tell them apart; materials are named M_* and carry
# only a base colour, because js/customizer.js swaps them for its own fabric and finish materials.
# Units are metres, Z up, front facing -Y (glTF export turns that into Y up, front +Z).
import bpy, bmesh, math, os
from mathutils import Vector


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.scale_length = 1.0


def material(name, color, rough=0.8, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    bsdf = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if bsdf:
        bsdf.inputs['Base Color'].default_value = (*color, 1.0)
        bsdf.inputs['Roughness'].default_value = rough
        bsdf.inputs['Metallic'].default_value = metal
    return m


def box_uv(bm, scale=1.0):
    """Box-project UVs in metres, so a tiled fabric keeps one thread size on every part."""
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for loop in f.loops:
            c = loop.vert.co
            u, v = [(c.y, c.z), (c.x, c.z), (c.x, c.y)][ax]
            loop[uv].uv = (u * scale, v * scale)


def link(name, bm, mat, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True, mods=()):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc; ob.rotation_euler = rot
    for kind, kw in mods:
        md = ob.modifiers.new(kind.lower(), kind)
        for k, v in kw.items():
            setattr(md, k, v)
    return ob


def soft_box(name, w, d, h, mat, puff=0.0, side=0.0, bevel=0.03, cuts=6, loc=(0, 0, 0), rot=(0, 0, 0),
             top_only=False, subsurf=1):
    """An upholstered block: a gridded box whose faces bulge (puff on top and bottom, side on the walls),
    softened by a bevel and a subdivision. Its origin is the centre of its bottom face."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    for v in bm.verts:
        x, y, z = v.co
        fx, fy, fz = math.cos(math.pi * x), math.cos(math.pi * y), math.cos(math.pi * z)
        nx, ny, nz = x * w, y * d, z * h + h / 2
        if abs(z) > 0.499:
            if z > 0 or not top_only:
                nz += math.copysign(puff, z) * fx * fy
        if abs(x) > 0.499:
            nx += math.copysign(side, x) * fy * fz
        if abs(y) > 0.499:
            ny += math.copysign(side, y) * fx * fz
        v.co = Vector((nx, ny, nz))
    bm.normal_update()
    box_uv(bm, 2.0)
    mods = [('BEVEL', dict(width=bevel, segments=3, limit_method='ANGLE', angle_limit=math.radians(40)))]
    if subsurf:
        mods.append(('SUBSURF', dict(levels=subsurf, render_levels=subsurf)))
    return link(name, bm, mat, loc, rot, mods=mods)


def piping(name, w, d, r, mat, z, corner=0.05, loc=(0, 0, 0), rot=(0, 0, 0)):
    """A welt seam: a thin cord following a rounded rectangle w by d at height z."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = r; cu.bevel_resolution = 2; cu.resolution_u = 6; cu.use_fill_caps = False
    # straight sides and quarter-circle corners, as a poly path (a Bezier's auto handles would bow the sides)
    hw, hd, c = w / 2, d / 2, min(corner, w / 2.2, d / 2.2)
    pts = []
    for cx, cy, a0 in ((hw - c, -hd + c, -90), (hw - c, hd - c, 0), (-hw + c, hd - c, 90), (-hw + c, -hd + c, 180)):
        for k in range(7):
            a = math.radians(a0 + k * 15)
            pts.append((cx + c * math.cos(a), cy + c * math.sin(a)))
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    for p, (x, y) in zip(sp.points, pts):
        p.co = (x, y, z, 1.0)
    sp.use_cyclic_u = True
    ob = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc; ob.rotation_euler = rot
    ob.data.materials.append(mat)
    return ob


def taper(name, r1, r2, h, mat, loc=(0, 0, 0), rot=(0, 0, 0), seg=24):
    """A tapered round leg, r1 at the top, r2 at the foot, origin at its top."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r2, radius2=r1, depth=h)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, -h / 2))
    box_uv(bm, 2.0)
    return link(name, bm, mat, loc, rot, mods=[('BEVEL', dict(width=min(r2, r1) * 0.3, segments=2, limit_method='ANGLE'))])


def rounded(name, w, d, h, r, mat, loc=(0, 0, 0), rot=(0, 0, 0), seg=3):
    """A hard rounded block (metal or wood), origin at its bottom centre."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, verts=bm.verts, vec=(w, d, h))
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, h / 2))
    box_uv(bm, 2.0)
    return link(name, bm, mat, loc, rot, mods=[('BEVEL', dict(width=r, segments=seg, limit_method='ANGLE'))])


def to_mesh_all():
    """Curves become meshes so the exporter sees every part (modifiers are applied at export)."""
    for ob in list(bpy.context.scene.objects):
        if ob.type == 'CURVE':
            bpy.context.view_layer.objects.active = ob
            for o in bpy.context.selected_objects:
                o.select_set(False)
            ob.select_set(True)
            bpy.ops.object.convert(target='MESH')


def export(path):
    to_mesh_all()
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_apply=True, export_yup=True,
                              export_texcoords=True, export_normals=True, export_materials='EXPORT',
                              export_cameras=False, export_lights=False)
    tris = 0
    dg = bpy.context.evaluated_depsgraph_get()
    for ob in bpy.context.scene.objects:
        if ob.type == 'MESH':
            me = ob.evaluated_get(dg).to_mesh()
            tris += sum(len(p.vertices) - 2 for p in me.polygons)
    return tris
