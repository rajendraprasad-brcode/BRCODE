# BR Code.ai: a two-seat sofa with flared, rolled arms on a timber frame, for the website's 3D customizer.
# Run: blender --background --python blender/sofa.py   (writes models/sofa.glb, Draco-compressed)
#
# Shaped like a real upholstered piece, not from boxes:
#   - the arms are drawn as their cross-section (straight inside, rolling outward at the top, curling under,
#     then slanting back in to the frame) and carried front to back, with a sewn front panel and piping;
#   - the back is a rounded upholstered panel, the deck slopes back under the seat cushions;
#   - the loose cushions are boxes of cloth inflated with Blender's cloth simulation, piped on their seams;
#     the back cushions carry channel stitching on their inner halves;
#   - a bolster roll sits at the back of each arm;
#   - the timber frame: splayed, tapered square legs, a rail round the base and a strip up each arm front.
#
# Segments, each on its own material so the customizer can dress it separately:
#   M_Body         Sofa_Arm_L/R (+ piping), Sofa_Deck, Sofa_Back
#   M_Seat         Sofa_Seat_1..2 (+ piping)
#   M_BackCushion  Sofa_BackCushion_1..2 (+ piping)
#   M_Bolster      Sofa_Bolster_L/R
#   M_Legs         Sofa_Leg_*, Sofa_Rail_*, Sofa_ArmStrip_L/R
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import reset, material, profile_solid, beam, capsule, cushion, channels, extent, export_draco

reset()
BODY = material('M_Body', (0.62, 0.53, 0.42), rough=0.95)
SEAT = material('M_Seat', (0.62, 0.53, 0.42), rough=0.95)
BACK = material('M_BackCushion', (0.62, 0.53, 0.42), rough=0.95)
BOLS = material('M_Bolster', (0.62, 0.53, 0.42), rough=0.95)
WOOD = material('M_Legs', (0.42, 0.24, 0.12), rough=0.45)

Z0 = 0.17                    # underside of the upholstery, on the timber rail
FRONT, REAR = -0.475, 0.47   # the arms' front and back
DECK = 0.31                  # top of the deck the seat cushions rest on
report = []

# the arms: the right arm's cross-section in (x, z); the left is its mirror
ARM = [(0.80, Z0), (0.80, 0.30), (0.80, 0.45), (0.805, 0.56), (0.83, 0.625), (0.89, 0.665), (0.97, 0.677),
       (1.035, 0.662), (1.065, 0.627), (1.055, 0.592), (1.02, 0.576), (0.995, 0.55), (0.975, 0.45),
       (0.957, 0.32), (0.942, Z0), (0.87, Z0 - 0.002)]
for tag, sx in (('L', -1), ('R', 1)):
    pts = [(sx * x, z) for x, z in ARM]
    profile_solid(f'Sofa_Arm_{tag}', pts, 'Y', FRONT, REAR, BODY, r=0.022, per=6, loops=4, pipe_r=0.006)

# the deck under the seat cushions: its front leans back towards the floor
profile_solid('Sofa_Deck', [(-0.44, Z0), (-0.463, 0.27), (-0.458, 0.302), (-0.41, DECK), (0.0, DECK),
                            (0.30, DECK), (0.30, Z0), (0.0, Z0)],
              'X', -0.82, 0.82, BODY, per=5, loops=2, ends=(False, False))

# the back: a rounded upholstered panel across the full width, behind the cushions
profile_solid('Sofa_Back', [(0.27, 0.30), (0.285, 0.55), (0.30, 0.74), (0.33, 0.795), (0.40, 0.815),
                            (0.455, 0.795), (0.48, 0.74), (0.48, 0.45), (0.475, 0.165), (0.37, 0.165)],
              'X', -0.925, 0.925, BODY, r=0.025, per=6, loops=4)

# two seat cushions, filled and piped top and bottom
seat_top = 0
for i, sx in enumerate((-1, 1)):
    ob = cushion(f'Sofa_Seat_{i + 1}', 0.74, 0.64, 0.13, SEAT, pressure=0.2, seam_axis=2, bending=0.35,
                 step=0.028, subsurf=0)
    (x0, x1), (y0, y1), (z0, z1) = extent(ob)
    ob.location = (sx * 0.4, -0.462 - y0, DECK - z0 - 0.008)
    seat_top = max(seat_top, ob.location.z + z1)
    report.append(f'{ob.name} {round(x1 - x0, 3)} x {round(y1 - y0, 3)} x {round(z1 - z0, 3)}')

# two back cushions, leaning on the back, channel-stitched on their inner halves
LEAN = 0.2
for i, sx in enumerate((-1, 1)):
    ob = cushion(f'Sofa_BackCushion_{i + 1}', 0.74, 0.16, 0.56, BACK, pressure=0.3, seam_axis=1, bending=0.3,
                 step=0.02, subsurf=0, piping_r=0.005)
    channels(ob, [-sx * (0.05 + 0.065 * k) for k in range(5)])
    (x0, x1), (y0, y1), (z0, z1) = extent(ob)
    h, d = z1 - z0, y1 - y0
    ob.rotation_euler = (-LEAN, 0, 0)
    ob.location = (sx * 0.4, 0.27 - d / 2 - 0.035, seat_top + h / 2 * math.cos(LEAN) - 0.03)
    report.append(f'{ob.name} {round(x1 - x0, 3)} x {round(d, 3)} x {round(h, 3)}')

# a bolster roll on the back of each arm
for tag, sx in (('L', -1), ('R', 1)):
    capsule(f'Sofa_Bolster_{tag}', 0.065, 0.22, BOLS, loc=(sx * 0.955, 0.155, 0.737))

# the timber frame: splayed, tapered square legs, a rail round the base, a strip up each arm front
for tag, sx, sy in (('FL', -1, -1), ('FR', 1, -1), ('BL', -1, 1), ('BR', 1, 1)):
    beam(f'Sofa_Leg_{tag}', (sx * 0.915, sy * 0.425, 0.172), (sx * 0.965, sy * 0.46, 0.0052),
         (0.05, 0.05), (0.03, 0.03), WOOD)
for tag, sy in (('Front', -1), ('Back', 1)):
    beam(f'Sofa_Rail_{tag}', (-0.952, sy * 0.44, 0.15), (0.952, sy * 0.44, 0.15), (0.045, 0.03), (0.045, 0.03), WOOD)
for tag, sx in (('L', -1), ('R', 1)):
    beam(f'Sofa_Rail_{tag}', (sx * 0.925, -0.44, 0.149), (sx * 0.925, 0.44, 0.149), (0.041, 0.028), (0.041, 0.028), WOOD)
    beam(f'Sofa_ArmStrip_{tag}', (sx * 0.928, -0.484, 0.165), (sx * 0.98, -0.484, 0.555),
         (0.036, 0.028), (0.032, 0.028), WOOD)

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'models', 'sofa.glb')
tris = export_draco(out)
log = os.environ.get('BR_LOG')
if log:
    open(log, 'w').write(f'ok {out} {os.path.getsize(out)} bytes, {tris} tris, {len(bpy.context.scene.objects)} parts\n' + '\n'.join(report) + '\n')
