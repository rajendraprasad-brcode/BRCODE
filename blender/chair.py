# BR Code.ai: an ergonomic office chair, built part by part for the website's 3D customizer.
# Run: blender --background --python blender/chair.py   (writes models/chair.glb)
# Parts: Chair_Spoke_1..5, Chair_Caster_1..5 (hood) with Chair_Wheel_*, Chair_Hub, Chair_GasLift, Chair_Mechanism,
# Chair_SeatShell, Chair_Seat with Chair_SeatPiping, Chair_Spine, the back (Chair_Back: Chair_BackShell,
# Chair_BackCushion, Chair_Lumbar, Chair_HeadPost, Chair_Headrest), Chair_ArmPost_L/R, Chair_ArmBracket_L/R,
# Chair_ArmPad_L/R. Upholstery is M_Fabric, the base and frame M_Frame; chrome and rubber keep their own.
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import reset, material, soft_box, piping, taper, rounded, export

reset()
FAB = material('M_Fabric', (0.56, 0.54, 0.52), rough=0.9)
FRM = material('M_Frame', (0.02, 0.02, 0.02), rough=0.35, metal=0.5)
CHR = material('M_Chrome', (0.9, 0.9, 0.9), rough=0.12, metal=1.0)
RUB = material('M_Rubber', (0.03, 0.03, 0.03), rough=0.65)

# the five-star base: spokes that dip towards their casters, a twin-wheel caster under each tip
for k in range(5):
    a = math.radians(90 + k * 72)
    c, s = math.cos(a), math.sin(a)
    rounded(f'Chair_Spoke_{k + 1}', 0.3, 0.05, 0.034, 0.014, FRM, loc=(c * 0.17, s * 0.17, 0.085), rot=(0, 0.1, a))
    rounded(f'Chair_Caster_{k + 1}', 0.05, 0.034, 0.03, 0.012, FRM, loc=(c * 0.315, s * 0.315, 0.05), rot=(0, 0, a))
    for side in (-1, 1):
        off = 0.011 * side
        taper(f'Chair_Wheel_{k + 1}_{"ab"[side > 0]}', 0.028, 0.028, 0.01, RUB, seg=20,
              loc=(c * 0.315 - s * off, s * 0.315 + c * off, 0.03),
              rot=(math.pi / 2, 0, a + math.pi / 2))
    taper(f'Chair_CasterStem_{k + 1}', 0.007, 0.007, 0.04, CHR, seg=12, loc=(c * 0.315, s * 0.315, 0.105))

taper('Chair_Hub', 0.045, 0.055, 0.075, FRM, loc=(0, 0, 0.14))
taper('Chair_GasLift', 0.022, 0.022, 0.26, CHR, loc=(0, 0, 0.40))
taper('Chair_GasCover', 0.03, 0.03, 0.11, FRM, loc=(0, 0, 0.25))
rounded('Chair_Mechanism', 0.26, 0.24, 0.05, 0.012, FRM, loc=(0, 0.02, 0.38))

# the seat: a moulded shell with a plump cushion on it, a welt seam round the top
rounded('Chair_SeatShell', 0.52, 0.5, 0.03, 0.012, FRM, loc=(0, 0, 0.43))
soft_box('Chair_Seat', 0.5, 0.48, 0.08, FAB, puff=0.016, side=0.01, bevel=0.03, cuts=8, loc=(0, -0.005, 0.455))
piping('Chair_SeatPiping', 0.496, 0.476, 0.005, FAB, z=0.066, corner=0.06, loc=(0, -0.005, 0.455))

# the spine from the mechanism up behind the seat
rounded('Chair_Spine', 0.07, 0.2, 0.03, 0.01, FRM, loc=(0, 0.2, 0.39))
rounded('Chair_SpineRise', 0.07, 0.03, 0.18, 0.01, FRM, loc=(0, 0.29, 0.39), rot=(-0.14, 0, 0))

# the back: one group leaning back, so its parts keep their relation
back = bpy.data.objects.new('Chair_Back', None)
bpy.context.scene.collection.objects.link(back)
back.location = (0, 0.265, 0.52); back.rotation_euler = (-0.14, 0, 0)
parts = [
    rounded('Chair_BackShell', 0.48, 0.03, 0.64, 0.014, FRM, loc=(0, 0.02, 0)),
    soft_box('Chair_BackCushion', 0.44, 0.06, 0.58, FAB, puff=0.0, side=0.022, bevel=0.03, cuts=8, loc=(0, -0.03, 0.03)),
    soft_box('Chair_Lumbar', 0.38, 0.05, 0.12, FAB, side=0.02, bevel=0.025, cuts=6, loc=(0, -0.075, 0.1)),
    rounded('Chair_HeadPost', 0.03, 0.025, 0.12, 0.008, FRM, loc=(0, 0.025, 0.62)),
    soft_box('Chair_Headrest', 0.32, 0.07, 0.12, FAB, puff=0.01, side=0.02, bevel=0.03, cuts=6, loc=(0, 0.0, 0.72)),
]
for p in parts:
    p.parent = back

# the armrests: a bracket under the seat, a post, a soft-touch pad
for tag, sx in (('L', -1), ('R', 1)):
    rounded(f'Chair_ArmBracket_{tag}', 0.1, 0.05, 0.02, 0.006, FRM, loc=(sx * 0.255, 0.02, 0.4))
    rounded(f'Chair_ArmPost_{tag}', 0.035, 0.05, 0.24, 0.01, FRM, loc=(sx * 0.3, 0.02, 0.4))
    rounded(f'Chair_ArmPad_{tag}', 0.08, 0.26, 0.03, 0.013, RUB, loc=(sx * 0.3, 0.0, 0.64))

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'models', 'chair.glb')
tris = export(out)
log = os.environ.get('BR_LOG')
if log:
    open(log, 'w').write(f'ok {out} {os.path.getsize(out)} bytes, {tris} tris, {len(bpy.context.scene.objects)} parts\n')
