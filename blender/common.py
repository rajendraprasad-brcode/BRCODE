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
    cu.bevel_depth = r; cu.bevel_resolution = 1; cu.use_fill_caps = False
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


# ---------- shaped upholstery and timber: smooth profiles instead of boxes ----------

def spline2d(ctrl, per=8):
    """A closed Catmull-Rom curve through 2D control points, `per` samples between each pair."""
    n = len(ctrl); out = []
    for i in range(n):
        p0, p1, p2, p3 = [Vector(ctrl[(i + k) % n]) for k in (-1, 0, 1, 2)]
        for s in range(per):
            t = s / per; t2 = t * t; t3 = t2 * t
            out.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3))
    return out


def offset2d(pts, o):
    """Move every point of a closed 2D outline `o` inwards (negative: outwards) along its normal."""
    n = len(pts)
    s = 1 if sum(pts[i].x * pts[(i + 1) % n].y - pts[(i + 1) % n].x * pts[i].y for i in range(n)) > 0 else -1
    out = []
    for i in range(n):
        d1 = (pts[i] - pts[i - 1]).normalized(); d2 = (pts[(i + 1) % n] - pts[i]).normalized()
        m = Vector((-d1.y - d2.y, d1.x + d2.x)) * s
        out.append(pts[i] + m.normalized() * o)
    return out


def _put(p, w, axis):
    return (p.x, w, p.y) if axis == 'Y' else (w, p.x, p.y)


def profile_solid(name, ctrl, axis, a0, a1, mat, r=0.02, per=8, steps=4, loops=3, ends=(True, True),
                  pipe_r=0.0, pipe_ends=(True, False)):
    """An upholstered part drawn as its cross-section (a closed outline in the plane across `axis`) carried
    from a0 to a1 along `axis` ('Y': outline in x,z; 'X': outline in y,z). Rounded ends wrap the cover round
    the outline like a sewn front panel; pipe_r adds a welt cord on that seam. Origin at the world origin."""
    pts = spline2d(ctrl, per)
    rings = []                                   # (position along the axis, inward offset)
    if ends[0]:
        for k in range(steps + 1):
            f = (math.pi / 2) * (1 - k / steps)
            rings.append((a0 + r * (1 - math.sin(f)), r * (1 - math.cos(f))))
    else:
        rings.append((a0, 0.0))
    b0, b1 = a0 + (r if ends[0] else 0), a1 - (r if ends[1] else 0)
    for k in range(1, loops + 1):
        rings.append((b0 + (b1 - b0) * k / (loops + 1), 0.0))
    if ends[1]:
        for k in range(steps + 1):
            f = (math.pi / 2) * k / steps
            rings.append((a1 - r * (1 - math.sin(f)), r * (1 - math.cos(f))))
    else:
        rings.append((a1, 0.0))
    bm = bmesh.new(); vs = []
    for w, off in rings:
        vs.append([bm.verts.new(_put(p, w, axis)) for p in (offset2d(pts, off) if off else pts)])
    n = len(pts)
    for a, b in zip(vs, vs[1:]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(vs[0]); bm.faces.new(vs[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    box_uv(bm, 2.0)
    ob = link(name, bm, mat)
    if pipe_r:
        f = math.pi / 4
        for k, (on, at, sg) in enumerate(((pipe_ends[0], a0, 1), (pipe_ends[1], a1, -1))):
            if not on:
                continue
            w = at + sg * r * (1 - math.sin(f))
            ring = offset2d(pts, r * (1 - math.cos(f)) - pipe_r * 0.5)
            cu = bpy.data.curves.new(f'{name}_Piping{k + 1}', 'CURVE'); cu.dimensions = '3D'
            cu.bevel_depth = pipe_r; cu.bevel_resolution = 1; cu.use_fill_caps = False
            sp = cu.splines.new('POLY'); sp.points.add(len(ring) - 1)
            for p, q in zip(sp.points, ring):
                p.co = (*_put(q, w, axis), 1.0)
            sp.use_cyclic_u = True
            pc = bpy.data.objects.new(cu.name, cu); bpy.context.scene.collection.objects.link(pc)
            pc.data.materials.append(mat); pc.parent = ob
    return ob


def beam(name, p0, p1, s0, s1, mat, bevel=0.004):
    """A timber member from p0 to p1, section s0 = (across, through) at p0 tapering to s1 at p1 (a splayed,
    tapered leg, a rail, a strip). Horizontal members keep `across` vertical; upright ones keep it along x."""
    p0, p1 = Vector(p0), Vector(p1); t = (p1 - p0).normalized()
    a = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0))
    u = (a - t * a.dot(t)).normalized(); v = t.cross(u)
    bm = bmesh.new(); ring = []
    for p, (su, sv) in ((p0, s0), (p1, s1)):
        ring.append([bm.verts.new(p + u * (su / 2) * i + v * (sv / 2) * j) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    a_, b_ = ring
    bm.faces.new(a_); bm.faces.new(b_[::-1])
    for i in range(4):
        bm.faces.new((a_[i], b_[i], b_[(i + 1) % 4], a_[(i + 1) % 4]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    box_uv(bm, 2.0)
    return link(name, bm, mat, smooth=False, mods=[('BEVEL', dict(width=bevel, segments=2, limit_method='ANGLE'))] if bevel else [])


def capsule(name, r, length, mat, loc, seg=28, rings=13):
    """A bolster roll along y: a cylinder with domed ends, origin at its centre."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    for v in bm.verts:
        x, y, z = v.co
        z = z * 0.7 + math.copysign(length / 2 - r * 0.7, z)
        v.co = Vector((x, z, -y))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if bm.calc_volume(signed=True) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    box_uv(bm, 2.0)
    return link(name, bm, mat, loc)


def channels(ob, xs, depth=0.01, sigma=0.011, margin=0.06, stitch_r=0.0, mat=None):
    """Channel stitching: vertical grooves pressed into a cushion's front (-y) face at local x in `xs` (snapped to
    the mesh's own vertex columns, so each crease is crisp), fading out towards its top and bottom seams.
    stitch_r adds the sewn line itself, a fine cord down the bottom of each groove."""
    me = ob.data
    front = [v for v in me.vertices if v.normal.y < -0.6]
    cols = sorted({round(v.co.x, 3) for v in front})
    xs = [min(cols, key=lambda c: abs(c - x)) for x in xs]
    lines = {x: [] for x in xs}
    zs = [v.co.z for v in me.vertices]; z0, z1 = min(zs), max(zs)
    moves = []
    for v in me.vertices:
        n = v.normal
        if n.y > -0.6:
            continue
        g = sum(math.exp(-((v.co.x - x) ** 2) / (2 * sigma ** 2)) for x in xs)
        f = max(0.0, min(1.0, (v.co.z - z0) / margin, (z1 - v.co.z) / margin))
        moves.append((v.index, n.copy() * (-depth * g * f)))
    for i, d in moves:
        me.vertices[i].co += d
    me.update()
    if stitch_r:
        z0f, z1f = z0 + margin * 0.6, z1 - margin * 0.6
        for v in me.vertices:
            if v.normal.y < -0.6 and z0f < v.co.z < z1f:
                for x in xs:
                    if abs(v.co.x - x) < 0.004:
                        lines[x].append(v.co + v.normal * (stitch_r * 0.3))
        for k, x in enumerate(xs):
            pts = sorted(lines[x], key=lambda c: c.z)
            if len(pts) > 2:
                t = tube(f'{ob.name}_Stitch{k + 1}', pts, stitch_r, mat, per=2)
                t.parent = ob


def extent(ob):
    """(min, max) of the mesh in local coordinates, per axis."""
    co = [v.co for v in ob.data.vertices]
    return [(min(c[a] for c in co), max(c[a] for c in co)) for a in range(3)]


SKILLS = os.environ.get('BLENDER_SKILLS', r'C:/Users/brcod/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/rpm/29dc3831/fdc0d56e/plugin_012DTobose6s4WkV6uh8zEUD/skills')


def skill(folder, module):
    """Import a script from the Blender agent skills (e.g. skill('blender-hardsurface-modeling', 'apply_stack'))."""
    import importlib, sys
    path = os.path.join(SKILLS, folder, 'scripts')
    if path not in sys.path:
        sys.path.insert(0, path)
    return importlib.import_module(module)


def tube(name, pts, r, mat, cyclic=False, res=1, per=6):
    """A round cord through 3D points, smoothed as a Catmull-Rom curve (a frame rim, a spine, a lumbar loop)."""
    P = [Vector(p) for p in pts]; n = len(P); out = []
    segs = n if cyclic else n - 1
    for i in range(segs):
        p0 = P[(i - 1) % n] if (cyclic or i > 0) else P[0]
        p1, p2 = P[i], P[(i + 1) % n]
        p3 = P[(i + 2) % n] if (cyclic or i + 2 < n) else P[-1]
        for s in range(per):
            t = s / per; t2 = t * t; t3 = t2 * t
            out.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3))
    if not cyclic:
        out.append(P[-1])
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(out) - 1)
    for p, q in zip(sp.points, out):
        p.co = (q.x, q.y, q.z, 1.0)
    sp.use_cyclic_u = cyclic
    ob = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(mat)
    return ob
