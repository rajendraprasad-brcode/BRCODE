# BR Code.ai: a modern three-seat sofa for the website's 3D customizer, modelled for realism.
# Run: blender --background --python blender/sofa.py   (writes models/sofa.glb, Draco-compressed)
#
# The loose cushions are boxes of cloth inflated with Blender's cloth simulation, so they crown, round off and
# crease like real filled covers; the piping is traced through each cushion's own seam after it has filled.
# The frame (base, track arms, back) is tight upholstery; the legs are splayed, tapered timber.
#
# Segments, each on its own material so the customizer can dress it separately:
#   M_Body         Sofa_Base, Sofa_Arm_L/R, Sofa_Back
#   M_Seat         Sofa_Seat_1..3 (+ their piping)
#   M_BackCushion  Sofa_BackCushion_1..3 (+ their piping)
#   M_Pillow       Sofa_Pillow_1..2 (+ their piping)
#   M_Legs         Sofa_Leg_FL/FR/BL/BR
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import reset, material, soft_box, taper, cushion, bottom, export_draco

reset()
BODY = material('M_Body', (0.56, 0.54, 0.52), rough=0.9)
SEAT = material('M_Seat', (0.56, 0.54, 0.52), rough=0.9)
BACK = material('M_BackCushion', (0.56, 0.54, 0.52), rough=0.9)
PILL = material('M_Pillow', (0.66, 0.33, 0.18), rough=0.9)
LEGS = material('M_Legs', (0.45, 0.3, 0.18), rough=0.5)

W, D = 2.3, 1.0             # overall width and depth
LEG = 0.14                  # leg height
ARM_W, BACK_D = 0.22, 0.2
BASE_H = 0.19
SEAT_Z = LEG + BASE_H       # top of the base
IN_W = W - 2 * ARM_W        # the seat between the arms
report = []

# legs: tapered timber, splayed a little out from each corner
for tag, sx, sy in (('FL', -1, -1), ('FR', 1, -1), ('BL', -1, 1), ('BR', 1, 1)):
    taper(f'Sofa_Leg_{tag}', 0.024, 0.014, LEG + 0.01, LEGS, seg=28,
          loc=(sx * (W / 2 - 0.14), sy * (D / 2 - 0.13), LEG + 0.01), rot=(0.12 * sy, -0.12 * sx, 0))

# the frame: a tight base, two track arms with a soft crown, the back behind the cushions
soft_box('Sofa_Base', IN_W + 0.04, D - 0.02, BASE_H, BODY, side=0.006, bevel=0.03, cuts=8, loc=(0, 0.01, LEG))
for tag, sx in (('L', -1), ('R', 1)):
    soft_box(f'Sofa_Arm_{tag}', ARM_W, D, 0.47, BODY, puff=0.025, side=0.012, bevel=0.085, cuts=9,
             loc=(sx * (W / 2 - ARM_W / 2), 0, LEG))
soft_box('Sofa_Back', IN_W + 0.04, BACK_D, 0.46, BODY, puff=0.012, side=0.012, bevel=0.07, cuts=9,
         loc=(0, D / 2 - BACK_D / 2, SEAT_Z))

# three seat cushions: filled, crowned on top, piping round the top and bottom seams
SW, SD, SH = IN_W / 3 - 0.05, D - BACK_D - 0.06, 0.16
SEAT_TOP = SEAT_Z - 0.014 + 0.2   # the seat's top once filled (the cushions grow about 4 cm)
for i in range(3):
    ob = cushion(f'Sofa_Seat_{i + 1}', SW, SD, SH, SEAT, pressure=0.2, seam_axis=2, bending=0.35)
    ob.location = (-IN_W / 3 + i * IN_W / 3, -D / 2 + SD / 2 + 0.005, SEAT_Z - bottom(ob) - 0.014)
    report.append(f'{ob.name} {tuple(round(x, 3) for x in ob.dimensions)}')

# three back cushions: plumper, leaning back against the frame
BH, BD = 0.5, 0.22
for i in range(3):
    ob = cushion(f'Sofa_BackCushion_{i + 1}', SW + 0.01, BD, BH, BACK, pressure=0.3, seam_axis=1, bending=0.3)
    ob.rotation_euler = (-0.22, 0, 0)
    ob.location = (-IN_W / 3 + i * IN_W / 3, D / 2 - BACK_D - BD / 2 + 0.04, SEAT_TOP + BH / 2 - 0.04)
    report.append(f'{ob.name} {tuple(round(x, 3) for x in ob.dimensions)}')

# two throw pillows, one in each corner: thin covers blown up hard, so the seams pinch
for k, sx in enumerate((-1, 1)):
    ob = cushion(f'Sofa_Pillow_{k + 1}', 0.46, 0.06, 0.46, PILL, pressure=0.6, seam_axis=1, bending=0.2,
                 piping_r=0.005, step=0.018, frames=18)
    ob.rotation_euler = (-0.32, 0, sx * -0.38)
    ob.location = (sx * (IN_W / 2 - 0.25), D / 2 - BACK_D - 0.28, SEAT_TOP + 0.235)
    report.append(f'{ob.name} {tuple(round(x, 3) for x in ob.dimensions)}')

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'models', 'sofa.glb')
tris = export_draco(out)
log = os.environ.get('BR_LOG')
if log:
    open(log, 'w').write(f'ok {out} {os.path.getsize(out)} bytes, {tris} tris, {len(bpy.context.scene.objects)} parts\n' + '\n'.join(report) + '\n')
