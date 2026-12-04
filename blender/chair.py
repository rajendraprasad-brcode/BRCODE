# BR Code.ai: an ergonomic mesh office chair, built part by part for the website's 3D customizer.
# Run: blender --background --python blender/chair.py   (writes models/chair.glb, Draco-compressed)
#
# Modelled from the product reference:
#   - an S-curved mesh back (lumbar curve forward, reclining above, wrapping round the sitter, wider at the
#     shoulders than the waist) stretched in a moulded frame, held by a curved spine from the mechanism;
#   - a curved mesh headrest on a post; a lumbar support of concentric loops on sliders;
#   - a fabric seat filled with Blender's cloth simulation, contoured, with a waterfall front over its shell;
#   - T-shaped armrests; a mechanism with a tilt lever and a tension knob;
#   - a nylon five-star base with long tapered spokes on twin-wheel casters.
# The moulded nylon parts go through the blender-hardsurface-modeling skill's apply_stack ('subd' preset).
#
# Segments for the customizer: M_Seat (the seat cushion), M_Back (the mesh back and headrest mesh),
# M_Frame (base, frames, spine, arms, lumbar); chrome and rubber keep their own materials.
import bpy, bmesh, math, os, sys
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import (reset, material, box_uv, link, taper, rounded, cushion, beam, tube, extent, skill,
                    export_draco)

reset()
SEAT = material('M_Seat', (0.035, 0.06, 0.13), rough=0.9)
MESH = material('M_Back', (0.30, 0.31, 0.33), rough=0.8)
FRM = material('M_Frame', (0.36, 0.37, 0.39), rough=0.45)
CHR = material('M_Chrome', (0.9, 0.9, 0.9), rough=0.12, metal=1.0)
RUB = material('M_Rubber', (0.03, 0.03, 0.03), rough=0.65)
moulded = []        # nylon parts for the hard-surface stack


def smooth(v, a, b):
    t = max(0.0, min(1.0, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)


def panel(name, mat, nu, nv, point, halfw):
    """A stretched-mesh panel: a grid over u in [-1, 1], v in [0, 1] mapped by point(x, v), where x runs to
    halfw(v). Returns the object and its boundary loop (for the frame round it)."""
    bm = bmesh.new()
    g = [[bm.verts.new(point((-1 + 2 * i / nu) * halfw(j / nv), j / nv)) for i in range(nu + 1)] for j in range(nv + 1)]
    for j in range(nv):
        for i in range(nu):
            bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
    edge = g[0][:] + [g[j][nu] for j in range(1, nv + 1)] + g[nv][::-1][1:] + [g[j][0] for j in range(nv - 1, 0, -1)]
    loop = [v.co.copy() for v in edge]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    box_uv(bm, 2.0)
    return link(name, bm, mat), loop


# ---------- the back: an S-curve in profile, wrapped round the sitter ----------
BZ, BH = 0.535, 0.6        # bottom of the back, its height


def back_halfw(v):
    w = 0.2 + 0.045 * smooth(v, 0.15, 0.75)
    if v > 0.84:
        w *= math.sqrt(max(0.0, 1 - 0.5 * ((v - 0.84) / 0.16) ** 2))
    if v < 0.07:
        w *= math.sqrt(max(0.0, 1 - 0.3 * ((0.07 - v) / 0.07) ** 2))
    return w


def back_point(x, v):
    y = 0.215 + 0.15 * v - 0.042 * math.exp(-((v - 0.25) / 0.15) ** 2) + 0.075 * (x / 0.245) ** 2
    return Vector((x, y, BZ + BH * v))


back, loop = panel('Chair_BackMesh', MESH, 24, 30, back_point, back_halfw)
tube('Chair_BackFrame', loop[::2], 0.013, FRM, cyclic=True)

# the spine: from the back of the mechanism, curving up behind the lumbar
sp = [(0, 0.0, 0.372), (0, 0.17, 0.374), (0, 0.245, 0.43), back_point(0, 0.04) + Vector((0, 0.04, 0)),
      back_point(0, 0.2) + Vector((0, 0.04, 0)), back_point(0, 0.34) + Vector((0, 0.035, 0))]
tube('Chair_Spine', sp, 0.022, FRM, per=8)
for k, v in enumerate((0.04, 0.34)):          # where the spine meets the frame: a brace following the back's curve
    hw = back_halfw(v) * 0.97
    tube(f'Chair_BackBrace_{k + 1}', [back_point(hw * (-1 + i / 4), v) + Vector((0, 0.016, 0)) for i in range(9)],
         0.012, FRM)

# the lumbar support: concentric loops on two sliders, sitting just proud of the mesh
LV = 0.25
for k, (a, b) in enumerate(((0.15, 0.075), (0.11, 0.052), (0.07, 0.03))):
    pts = []
    for s in range(24):
        t = 2 * math.pi * s / 24
        x, v = a * math.cos(t), LV + (b / BH) * math.sin(t)
        pts.append(back_point(x, v) + Vector((0, -0.012 - 0.004 * k, 0)))
    tube(f'Chair_Lumbar_{k + 1}', pts, 0.0065, FRM, cyclic=True)
for tag, sx in (('L', -1), ('R', 1)):
    p0 = back_point(sx * 0.148, LV) + Vector((0, -0.012, 0))
    p1 = back_point(sx * (back_halfw(LV) - 0.004), LV) + Vector((0, -0.006, 0))
    beam(f'Chair_LumbarSlider_{tag}', p0, p1, (0.03, 0.012), (0.036, 0.012), FRM, bevel=0.003)

# ---------- the headrest: a curved mesh pad on a post ----------
top = back_point(0, 1.0)
HZ, HH = top.z + 0.07, 0.14


def head_halfw(v):
    return 0.15 * math.sqrt(max(0.0, 1 - 0.55 * abs(2 * v - 1) ** 5))


def head_point(x, v):
    return Vector((x, top.y - 0.005 - 0.03 * v + 0.085 * (x / 0.15) ** 2, HZ + HH * v))


head, hloop = panel('Chair_HeadMesh', MESH, 16, 8, head_point, head_halfw)
tube('Chair_HeadFrame', hloop, 0.011, FRM, cyclic=True)
p_low = back_point(0, 0.7) + Vector((0, 0.045, 0))
p_top = head_point(0, 0.5) + Vector((0, 0.03, 0))
beam('Chair_HeadPost', p_low, p_top, (0.04, 0.02), (0.034, 0.018), FRM, bevel=0.004)
hw = head_halfw(0.5) * 0.97
tube('Chair_HeadBrace', [head_point(hw * (-1 + i / 3), 0.5) + Vector((0, 0.016, 0)) for i in range(7)], 0.01, FRM)

# ---------- the seat: a filled fabric cushion, contoured, with a waterfall front over a moulded shell ----------
rounded('Chair_SeatShell', 0.5, 0.40, 0.028, 0.01, FRM, loc=(0, 0.035, 0.405))
seat = cushion('Chair_Seat', 0.48, 0.47, 0.055, SEAT, pressure=0.12, faces=(), bending=0.35, step=0.016,
               subsurf=0)
me = seat.data
(x0, x1), (y0, y1), (z0, z1) = extent(seat)
for v in me.vertices:
    x, y, z = v.co
    t = max(0.0, (y0 + 0.13) - y)                      # the front rolls down over the shell's edge
    dz = -1.9 * t * t
    if z > (z0 + z1) / 2:                               # a shallow dish: sides and back a little higher
        dz += 0.012 * (abs(x) / (x1)) ** 2 + 0.008 * max(0.0, y / y1) ** 2
    v.co.z += dz
me.update()
seat.location = (0, 0.0, 0.433 - z0)

# ---------- under the seat: the mechanism, its lever and tension knob, the gas lift ----------
moulded.append(rounded('Chair_Mechanism', 0.24, 0.24, 0.045, 0.012, FRM, loc=(0, 0.02, 0.36)))
beam('Chair_Lever', (0.11, -0.03, 0.384), (0.215, -0.075, 0.376), (0.01, 0.022), (0.008, 0.03), FRM, bevel=0.003)
taper('Chair_LeverTip', 0.012, 0.012, 0.035, FRM, loc=(0.205, -0.07, 0.376), rot=(0, math.pi / 2, -0.4))
taper('Chair_TensionKnob', 0.026, 0.029, 0.034, FRM, seg=28, loc=(0, -0.098, 0.37), rot=(-math.pi / 2, 0, 0))
taper('Chair_GasLift', 0.022, 0.022, 0.1, CHR, loc=(0, 0, 0.372))
moulded.append(taper('Chair_GasCover', 0.03, 0.033, 0.13, FRM, seg=32, loc=(0, 0, 0.285)))

# ---------- the T-shaped armrests ----------
for tag, sx in (('L', -1), ('R', 1)):
    beam(f'Chair_ArmBracket_{tag}', (sx * 0.1, 0.03, 0.39), (sx * 0.29, 0.03, 0.39), (0.022, 0.05), (0.022, 0.045), FRM,
         bevel=0.004)
    moulded.append(beam(f'Chair_ArmPost_{tag}', (sx * 0.29, 0.03, 0.38), (sx * 0.295, 0.025, 0.648),
                        (0.036, 0.06), (0.03, 0.05), FRM, bevel=0))
    rounded(f'Chair_ArmPad_{tag}', 0.085, 0.25, 0.026, 0.012, RUB, loc=(sx * 0.296, 0.0, 0.645), seg=4)
    taper(f'Chair_ArmButton_{tag}', 0.008, 0.008, 0.01, CHR, seg=12, loc=(sx * 0.293, 0.006, 0.6),
          rot=(-math.pi / 2, 0, 0))

# ---------- the five-star base: long tapered nylon spokes on twin-wheel casters ----------
moulded.append(taper('Chair_Hub', 0.045, 0.058, 0.07, FRM, seg=32, loc=(0, 0, 0.16)))
for k in range(5):
    a = math.radians(90 + k * 72)
    c, s = math.cos(a), math.sin(a)
    moulded.append(beam(f'Chair_Spoke_{k + 1}', (c * 0.03, s * 0.03, 0.128), (c * 0.318, s * 0.318, 0.088),
                        (0.05, 0.062), (0.028, 0.036), FRM, bevel=0))
    rounded(f'Chair_Caster_{k + 1}', 0.05, 0.034, 0.03, 0.012, FRM, loc=(c * 0.315, s * 0.315, 0.05), rot=(0, 0, a))
    for side in (-1, 1):
        # twin wheels either side of the hood, each axle along the tangent (-s, c)
        o = 0.012 * side - 0.007
        taper(f'Chair_Wheel_{k + 1}_{"ab"[side > 0]}', 0.028, 0.028, 0.014, RUB, seg=24,
              loc=(c * 0.315 - s * o, s * 0.315 + c * o, 0.03), rot=(math.pi / 2, 0, a))
    taper(f'Chair_CasterStem_{k + 1}', 0.007, 0.007, 0.03, CHR, seg=12, loc=(c * 0.315, s * 0.315, 0.095))

# the hard-surface skill's stack on the moulded nylon: a support bevel, then subdivision, so they read moulded
names = [o.name for o in moulded]
for o in moulded:
    for m in list(o.modifiers):
        o.modifiers.remove(m)
stack = skill('blender-hardsurface-modeling', 'apply_stack').run(objects=names, preset='subd', width=0.004)

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'models', 'chair.glb')
tris = export_draco(out)
log = os.environ.get('BR_LOG')
if log:
    open(log, 'w').write(f'ok {out} {os.path.getsize(out)} bytes, {tris} tris, {len(bpy.context.scene.objects)} parts\n'
                         f'seat {tuple(round(d, 3) for d in seat.dimensions)}\napply_stack {stack}\n')
