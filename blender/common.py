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
    return link(name, bm, mat, loc, rot, mods=[('BEVEL', dict(width=min(r2, r1, h) * 0.3, segments=2, limit_method='ANGLE'))])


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


# ---------- realistic upholstery: cushions inflated with Blender's cloth simulation ----------

def grid_box(name, w, d, h, mat, step=0.022):
    """A closed box of near-square quads about `step` apart, centred on its origin: the cloth to inflate.
    Returns the object and, for each axis, the vertex indices of the seam loops round its two faces."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, verts=bm.verts, vec=(w, d, h))
    for axis, size in enumerate((w, d, h)):
        cuts = max(1, round(size / step) - 1)
        edges = [e for e in bm.edges if abs((e.verts[0].co - e.verts[1].co)[axis]) > 1e-6]
        bmesh.ops.subdivide_edges(bm, edges=edges, cuts=cuts, use_grid_fill=True)
    bm.verts.ensure_lookup_table(); bm.verts.index_update()
    half = (w / 2, d / 2, h / 2)
    seams = {}
    for a in range(3):
        o = [i for i in range(3) if i != a]
        for sgn in (1, -1):
            idx = [v.index for v in bm.verts if abs(v.co[a] - sgn * half[a]) < 1e-5 and
                   (abs(abs(v.co[o[0]]) - half[o[0]]) < 1e-5 or abs(abs(v.co[o[1]]) - half[o[1]]) < 1e-5)]
            seams[(a, sgn)] = idx
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob, seams


def inflate(ob, pressure=2.0, frames=14, bending=0.4, tension=12, mass=0.3, shrink=0.0):
    """Blow the box up like a real cushion: pressure fills it, low bending lets the cover crease."""
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 1, frames + 1
    md = ob.modifiers.new('cloth', 'CLOTH')
    s = md.settings
    s.quality = 8; s.mass = mass
    s.tension_stiffness = s.compression_stiffness = tension
    s.shear_stiffness = 6; s.bending_stiffness = bending
    s.use_pressure = True; s.uniform_pressure_force = pressure
    s.effector_weights.gravity = 0.0
    s.shrink_min = shrink
    md.collision_settings.use_collision = False
    md.collision_settings.use_self_collision = False
    md.point_cache.frame_start, md.point_cache.frame_end = 1, frames + 1
    for f in range(1, frames + 2):
        sc.frame_set(f)
    with bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob]):
        bpy.ops.object.modifier_apply(modifier=md.name)
    sc.frame_set(1)


def seam(name, ob, idx, axis, r, mat):
    """Piping traced through the seam vertices of the inflated cushion, so it sits on the real cover.
    The points are ordered by their angle round the face centre; the cord is a child of the cushion."""
    co = [ob.data.vertices[i].co.copy() for i in idx]
    o = [i for i in range(3) if i != axis]
    cx = sum(c[o[0]] for c in co) / len(co); cy = sum(c[o[1]] for c in co) / len(co)
    co.sort(key=lambda c: math.atan2(c[o[1]] - cy, c[o[0]] - cx))
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = r; cu.bevel_resolution = 2; cu.use_fill_caps = False
    sp = cu.splines.new('POLY'); sp.points.add(len(co) - 1)
    for p, c in zip(sp.points, co):
        p.co = (c.x, c.y, c.z, 1.0)
    sp.use_cyclic_u = True
    pc = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(pc)
    pc.data.materials.append(mat)
    pc.parent = ob
    return pc


def cushion(name, w, d, h, mat, pressure, seam_axis=2, faces=(1, -1), piping_r=0.006, step=0.022,
            bending=0.4, frames=14, subsurf=1):
    """An inflated cushion with piping round the two faces across `seam_axis`, origin at its centre."""
    ob, seams = grid_box(name, w, d, h, mat, step)
    inflate(ob, pressure=pressure, bending=bending, frames=frames)
    bm = bmesh.new(); bm.from_mesh(ob.data); box_uv(bm, 2.0); bm.to_mesh(ob.data); bm.free()
    for k, sgn in enumerate(faces):
        seam(f'{name}_Piping{k + 1}', ob, seams[(seam_axis, sgn)], seam_axis, piping_r, mat)
    if subsurf:
        md = ob.modifiers.new('subsurf', 'SUBSURF'); md.levels = md.render_levels = subsurf
    return ob


def bottom(ob):
    """The lowest local z of a mesh (its resting point)."""
    return min(v.co.z for v in ob.data.vertices)


def export_draco(path):
    """Export as above, Draco-compressed (js/customizer.js decodes it with the vendored DRACOLoader)."""
    to_mesh_all()
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_apply=True, export_yup=True,
                              export_texcoords=True, export_normals=True, export_materials='EXPORT',
                              export_cameras=False, export_lights=False,
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
                              export_draco_position_quantization=14, export_draco_normal_quantization=10,
                              export_draco_texcoord_quantization=12)
    tris = 0
    dg = bpy.context.evaluated_depsgraph_get()
    for ob in bpy.context.scene.objects:
        if ob.type == 'MESH':
            me = ob.evaluated_get(dg).to_mesh()
            tris += sum(len(p.vertices) - 2 for p in me.polygons)
    return tris
