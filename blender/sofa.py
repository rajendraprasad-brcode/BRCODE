# BR Code.ai: a modern three-seat sofa, built part by part for the website's 3D customizer.
# Run: blender --background --python blender/sofa.py   (writes models/sofa.glb)
# Parts (each its own mesh): Sofa_Base, Sofa_Arm_L/R, Sofa_Back, Sofa_Seat_1..3 with Sofa_SeatPiping_1..3,
# Sofa_BackCushion_1..3, Sofa_Pillow, Sofa_Leg_FL/FR/BL/BR. Upholstery is M_Fabric, the legs M_Frame.
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import reset, material, soft_box, piping, taper, export

reset()
FAB = material('M_Fabric', (0.56, 0.54, 0.52), rough=0.9)
FRM = material('M_Frame', (0.02, 0.02, 0.02), rough=0.35, metal=0.5)

W, D = 2.24, 0.96          # overall width and depth
LEG = 0.11                  # leg height: the base floats just above the floor
ARM_W, BACK_D = 0.2, 0.2
SEAT_Z = LEG + 0.2          # top of the base, where the seat cushions sit
IN_W = W - 2 * ARM_W        # the seat between the arms

# legs: tapered, set in from the corners
for tag, sx, sy in (('FL', -1, -1), ('FR', 1, -1), ('BL', -1, 1), ('BR', 1, 1)):
    taper(f'Sofa_Leg_{tag}', 0.024, 0.014, LEG, FRM, loc=(sx * (W / 2 - 0.12), sy * (D / 2 - 0.12), LEG))

# the base the seat cushions rest on, between the arms
soft_box('Sofa_Base', IN_W + 0.02, D, 0.2, FAB, side=0.006, bevel=0.025, loc=(0, 0, LEG))

# the arms: a soft slab each side, a little proud on top
for tag, sx in (('L', -1), ('R', 1)):
    soft_box(f'Sofa_Arm_{tag}', ARM_W, D, 0.5, FAB, puff=0.02, side=0.014, bevel=0.08, cuts=7,
             loc=(sx * (W / 2 - ARM_W / 2), 0, LEG))

# the back frame behind the back cushions
soft_box('Sofa_Back', IN_W + 0.02, BACK_D, 0.5, FAB, puff=0.012, side=0.01, bevel=0.06,
         loc=(0, D / 2 - BACK_D / 2, SEAT_Z))

# three seat cushions, each with a welt seam round its top edge
SW, SD, SH = IN_W / 3 - 0.008, D - BACK_D - 0.01, 0.15
for i in range(3):
    x = -IN_W / 3 + i * IN_W / 3
    y = -D / 2 + SD / 2 - 0.012
    soft_box(f'Sofa_Seat_{i + 1}', SW, SD, SH, FAB, puff=0.028, side=0.014, bevel=0.045, cuts=8, loc=(x, y, SEAT_Z))
    piping(f'Sofa_SeatPiping_{i + 1}', SW - 0.004, SD - 0.004, 0.0065, FAB, z=SH - 0.026, corner=0.07, loc=(x, y, SEAT_Z))

# three back cushions, plump, leaning back
for i in range(3):
    x = -IN_W / 3 + i * IN_W / 3
    soft_box(f'Sofa_BackCushion_{i + 1}', SW, 0.2, 0.46, FAB, puff=0.02, side=0.034, bevel=0.06, cuts=8,
             loc=(x, D / 2 - BACK_D - 0.08, SEAT_Z + SH - 0.02), rot=(-0.2, 0, 0))

# a throw pillow in the left corner
soft_box('Sofa_Pillow', 0.46, 0.13, 0.42, FAB, puff=0.0, side=0.05, bevel=0.05, cuts=8, subsurf=2,
         loc=(-IN_W / 2 + 0.3, -0.1, SEAT_Z + SH - 0.02), rot=(-0.32, 0.1, 0.32))

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'models', 'sofa.glb')
tris = export(out)
log = os.environ.get('BR_LOG')
if log:
    open(log, 'w').write(f'ok {out} {os.path.getsize(out)} bytes, {tris} tris, {len([o for o in __import__("bpy").context.scene.objects])} parts\n')
