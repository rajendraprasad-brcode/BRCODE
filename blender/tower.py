# BR Code.ai hero: a twelve-floor residential tower, modelled in metres for the website's live space designer.
# Run: blender --background --python blender/tower.py   (writes models/tower.glb; BR_RENDER=path also renders a
# Cycles daylight still of the whole tower to that path, the page's poster)
#
# The website builds the tower floor by floor (each floor lifts away when a buyer opens the one below), so the
# model is exported as modules, each at its own origin:
#   Floor_*   one typical floor, z 0 to 3.2: a precast slab nose with a drip, a bronze-anodised curtain wall
#             (mullions every 1.5 m, a transom), deep bronze fins, a cantilevered south balcony with rounded
#             corners, a glass balustrade on stainless posts and planters at its ends
#   Podium_*  the 4.5 m base, 36 by 28 m: travertine panels in courses with shadow joints, a glazed lobby
#             on two sides behind slim mullions, an entrance canopy on two columns, steps and hedged planters
#   Crown_*   the roof, z 0 up: roof slab, parapet, a louvred plant screen, a lift overrun, a terrace pergola
#   Tree_A/B  street trees: a trunk and branches, a crown of noise-displaced leaf clumps
# The glass and the lit rooms stay in the page (they are what the buyer clicks), so they are only added here
# for the render, after the export.
# Materials are named M_*; js/hero-estate.js puts its own physical materials on them by name.
# Units: metres, Z up, south (the balconies) facing -Y; glTF turns that into Y up, south +Z.
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import reset, material, box_uv, link, tube, skill, export_draco

reset()
CONC = material('M_Concrete', (0.55, 0.53, 0.49), rough=0.7)
BRONZE = material('M_Bronze', (0.36, 0.25, 0.16), rough=0.38, metal=1.0)
ALU = material('M_Alu', (0.16, 0.16, 0.17), rough=0.35, metal=0.9)
STONE = material('M_Stone', (0.62, 0.56, 0.47), rough=0.75)
LOBBY = material('M_LobbyGlass', (0.05, 0.06, 0.07), rough=0.05)
RAIL = material('M_RailGlass', (0.75, 0.85, 0.88), rough=0.03)
STEEL = material('M_Steel', (0.78, 0.79, 0.8), rough=0.22, metal=1.0)
PLANT = material('M_Planter', (0.24, 0.23, 0.22), rough=0.6)
LEAF = material('M_Leaf', (0.12, 0.2, 0.07), rough=0.75)
LEAF2 = material('M_Leaf2', (0.2, 0.28, 0.09), rough=0.75)
BARK = material('M_Bark', (0.17, 0.12, 0.08), rough=0.9)
SOFFIT = material('M_Soffit', (0.62, 0.6, 0.56), rough=0.8)
ROOF = material('M_Roof', (0.3, 0.29, 0.28), rough=0.85)
GRASS_M = material('M_Lawn', (0.1, 0.17, 0.05), rough=0.95)

W, D, FH = 24.0, 16.0, 3.2          # floor plate, floor to floor (the page: 2.4, 1.6, 0.32 at 1:10)
GW, GD = W - 0.2, D - 0.2           # the curtain-wall glass line (the page's glass box)
PODIUM, FLOORS = 4.5, 12
report = []


class Part:
    """One exported object built from many boxes and prisms in a single mesh (one draw call on the page)."""
    def __init__(self, name, mat, uv=0.5):
        self.name, self.mat, self.uv, self.bm = name, mat, uv, bmesh.new()

    def box(self, c, s, rz=0.0):
        m = Matrix.Translation(Vector(c)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Diagonal((*s, 1))
        bmesh.ops.create_cube(self.bm, size=1.0, matrix=m)
        return self

    def prism(self, pts, z0, z1):
        """A vertical prism over a closed convex 2D outline, from z0 to z1."""
        bm = self.bm
        lo = [bm.verts.new((x, y, z0)) for x, y in pts]
        hi = [bm.verts.new((x, y, z1)) for x, y in pts]
        bm.faces.new(lo[::-1]); bm.faces.new(hi)
        n = len(pts)
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
        return self

    def strip(self, pts, t, z0, z1):
        """A solid band of thickness t along an open 2D polyline (mitred at the corners), from z0 to z1:
        a balustrade's glass or a handrail running round a balcony in one piece."""
        n = len(pts); P = [Vector((x, y)) for x, y in pts]; side = []
        for i in range(n):
            d0 = (P[i] - P[i - 1]).normalized() if i > 0 else (P[1] - P[0]).normalized()
            d1 = (P[i + 1] - P[i]).normalized() if i < n - 1 else d0
            tng = (d0 + d1).normalized(); nrm = Vector((-tng.y, tng.x))
            side.append(nrm * (t / 2) / max(0.3, nrm.dot(Vector((-d1.y, d1.x)))))
        bm = self.bm
        ring = [[bm.verts.new((*(P[i] + s * side[i]), z)) for s, z in ((1, z0), (-1, z0), (-1, z1), (1, z1))] for i in range(n)]
        for i in range(n - 1):
            a, b = ring[i], ring[i + 1]
            for k in range(4):
                bm.faces.new((a[k], b[k], b[(k + 1) % 4], a[(k + 1) % 4]))
        bm.faces.new(ring[0][::-1]); bm.faces.new(ring[-1])
        return self

    def done(self, smooth=False):
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces[:])
        box_uv(self.bm, self.uv)
        return link(self.name, self.bm, self.mat, smooth=smooth)


def rounded_rect(w, d, r, seg=6, cx=0.0, cy=0.0):
    pts = []
    for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        ox, oy = cx + sx * (w / 2 - r), cy + sy * (d / 2 - r)
        for s in range(seg + 1):
            a = math.radians(a0 + 90 * s / seg)
            pts.append((ox + r * math.cos(a), oy + r * math.sin(a)))
    return pts


bevel_groups = {}          # bevel width -> object names, for the hard-surface skill's render stack


def bevelled(ob, width):
    bevel_groups.setdefault(width, []).append(ob.name)
    return ob


def around(step, half, margin):
    """Positions about `step` apart along a side, from -half + margin to half - margin."""
    n = max(1, int(round((2 * half - 2 * margin) / step)))
    return [-half + margin + i * (2 * half - 2 * margin) / n for i in range(n + 1)]


# =====================================================================================================
# the typical floor, z 0 to 3.2
# =====================================================================================================
SLAB = 0.35
slab = Part('Floor_Slab', CONC, 0.25)
slab.prism(rounded_rect(W + 1.0, D + 1.0, 0.4), 0.0, SLAB)            # the slab nose, projecting past the glass
bevelled(slab.done(), 0.03)
soffit = Part('Floor_Soffit', SOFFIT, 0.25)
soffit.prism(rounded_rect(W + 0.8, D + 0.8, 0.35), -0.04, 0.0)        # a drip line under the nose
soffit.done()

# the curtain wall: mullions every 1.5 m round the glass line, a transom 1.1 m above the slab, a sill and a head
cw = Part('Floor_Mullions', ALU, 1.0)
ZG0, ZG1 = SLAB, FH - 0.04
for x in around(1.5, GW / 2, 0.0):
    for sy in (-1, 1):
        cw.box((x, sy * (GD / 2 + 0.06), (ZG0 + ZG1) / 2), (0.06, 0.12, ZG1 - ZG0))
for y in around(1.5, GD / 2, 0.0)[1:-1]:
    for sx in (-1, 1):
        cw.box((sx * (GW / 2 + 0.06), y, (ZG0 + ZG1) / 2), (0.12, 0.06, ZG1 - ZG0))
for z, h in ((ZG0 + 1.1, 0.07), (ZG0 + 0.07, 0.1), (ZG1 - 0.07, 0.1)):
    for sy in (-1, 1):                     # the long sides' rails run to the corners, the short sides' stop short
        cw.box((0, sy * (GD / 2 + 0.045), z), (GW + 0.1, 0.07, h))
    for sx in (-1, 1):
        cw.box((sx * (GW / 2 + 0.045), 0, z), (0.07, GD - 0.02, h))
cw.done()

# deep bronze fins every 3 m on the east, west and north faces; on the south the balcony takes their place
fins = Part('Floor_Fins', BRONZE, 1.0)
FIN_D, FIN_T = 0.55, 0.14
FZ, FHt = (SLAB + FH - 0.06) / 2, FH - 0.06 - SLAB              # clear of the next floor's drip
for x in around(3.0, GW / 2, 1.5):
    fins.box((x, GD / 2 + 0.14 + FIN_D / 2, FZ), (FIN_T, FIN_D, FHt))
for y in around(3.0, GD / 2, 1.5):
    for sx in (-1, 1):
        fins.box((sx * (GW / 2 + 0.14 + FIN_D / 2), y, FZ), (FIN_D, FIN_T, FHt))
for sx in (-1, 1):                                                     # the corner fins wrap round the tower
    for sy in (-1, 1):
        fins.box((sx * (GW / 2 + 0.33), sy * (GD / 2 + 0.33), FZ), (0.4, 0.4, FHt))
bevelled(fins.done(), 0.02)

# the south balcony: a rounded cantilever, a stainless-capped glass balustrade, planters at both ends
BW, BD = 20.6, 2.4
B_FRONT = -(GD / 2) - BD                                              # the balcony's outer edge
bal = Part('Floor_Balcony', CONC, 0.25)
B_BACK = -(D + 1.0) / 2 + 0.05                                        # tucked just into the slab nose
bal.prism(rounded_rect(BW, B_BACK - B_FRONT, 0.9, seg=8, cy=(B_FRONT + B_BACK) / 2), 0.03, 0.3)
bevelled(bal.done(), 0.03)
GL_Y = B_FRONT + 0.15
# the balustrade runs in one piece from the facade, round the chamfered corners, along the front and back
EX, EY, CH_ = BW / 2 - 0.15, -(GD / 2) - 0.2, 0.75
path = [(-EX, EY), (-EX, GL_Y + CH_), (-EX + CH_, GL_Y), (EX - CH_, GL_Y), (EX, GL_Y + CH_), (EX, EY)]
Part('Floor_BalconyGlass', RAIL, 0.5).strip(path, 0.02, 0.3, 1.33).done()
rail = Part('Floor_Handrail', STEEL, 1.0)
rail.strip(path, 0.06, 1.33, 1.39)
for x in around(1.5, EX - CH_, 0.0):
    rail.box((x, GL_Y - 0.035, 0.815), (0.04, 0.04, 1.03))
for sx in (-1, 1):
    rail.box((sx * (EX + 0.035), GL_Y + CH_ + 0.3, 0.815), (0.04, 0.04, 1.03))
rail.done()
pl = Part('Floor_Planters', PLANT, 1.0)
for sx in (-1, 1):
    pl.box((sx * (BW / 2 - 1.05), GL_Y + 0.6, 0.3 + 0.35), (1.1, 0.7, 0.7))
bevelled(pl.done(), 0.02)


def leafy(name, blocks, mat, z_base, cuts=5, strength=0.18):
    """Clipped planting: gridded, rounded blocks with a noise displacement, one object."""
    bm = bmesh.new()
    for x, y, w, d, h in blocks:
        m = Matrix.Translation((x, y, z_base + h / 2)) @ Matrix.Diagonal((w, d, h, 1))
        res = bmesh.ops.create_cube(bm, size=1.0, matrix=m)
        edges = list({e for v in res['verts'] for e in v.link_edges})
        bmesh.ops.subdivide_edges(bm, edges=edges, cuts=cuts, use_grid_fill=True)
    ob = link(name, bm, mat, smooth=True)
    sub = ob.modifiers.new('Round', 'SUBSURF'); sub.levels = 1; sub.render_levels = 1
    tex = bpy.data.textures.new(name + '_Noise', 'CLOUDS'); tex.noise_scale = 0.3; tex.noise_depth = 2
    md = ob.modifiers.new('Leafy', 'DISPLACE'); md.texture = tex; md.strength = strength; md.texture_coords = 'GLOBAL'
    return ob


leafy('Floor_Shrubs', [(sx * (BW / 2 - 1.05), GL_Y + 0.6, 0.9, 0.5, 0.45) for sx in (-1, 1)], LEAF2, 0.98, cuts=3, strength=0.12)

# =====================================================================================================
# the podium, 36 by 28 by 4.5 m, at its place (the tower's centre at the origin)
# =====================================================================================================
PW, PD = W + 12.0, D + 12.0
TOP = PODIUM - 0.3                                                      # the top of the stone, under the coping
core = Part('Podium_Core', CONC, 0.25)
# the core stands back 0.5 m on the south and east, where the lobby glass sits in a deep stone reveal
X0, X1, Y0, Y1, XR, YR = -PW / 2 + 0.06, PW / 2 - 0.06, -PD / 2 + 0.06, PD / 2 - 0.06, PW / 2 - 0.5, -PD / 2 + 0.5


def slabbox(part, x0, x1, y0, y1, z0, z1):
    part.box(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), (x1 - x0, y1 - y0, z1 - z0))


for x0, x1, y0, y1 in ((X0, XR, YR, Y1), (X0, -15.4, Y0, YR), (15.4, X1, Y0, YR), (XR, X1, YR, -11.4), (XR, X1, 11.4, Y1)):
    slabbox(core, x0, x1, y0, y1, 0.0, TOP)
core.box((0, 0, TOP + 0.13), (PW + 0.3, PD + 0.3, 0.26))             # a coping over the stone, a shadow gap under the slab
bevelled(core.done(), 0.02)

LOBBY_Z0, LOBBY_Z1 = 0.25, 3.2
holes = {'S': 15.4, 'E': 11.4}                                          # the lobby openings, half widths
stone = Part('Podium_Stone', STONE, 0.35)
CW_, CH, JOINT, T = 1.8, 0.84, 0.012, 0.06                             # panel width, course height, joint, depth


def clad(face, length):
    """Travertine panels in running-bond courses over one face, cut round the lobby opening."""
    courses = int(round(TOP / CH)); h = TOP / courses
    hw = holes.get(face)
    for j in range(courses):
        z0 = j * h
        x = -length / 2 - (j % 2) * CW_ / 2
        while x < length / 2:
            pieces = [(max(x, -length / 2), min(x + CW_, length / 2))]
            if hw:
                pieces = [(a, min(b, -hw)) for a, b in pieces] + [(max(a, hw), b) for a, b in pieces]
            for a, b in pieces:
                if b - a <= 0.05:
                    continue
                c, w = (a + b) / 2, b - a - JOINT
                if face == 'S':
                    stone.box((c, -PD / 2 + T / 2, z0 + h / 2), (w, T, h - JOINT))
                elif face == 'N':
                    stone.box((c, PD / 2 - T / 2, z0 + h / 2), (w, T, h - JOINT))
                elif face == 'E':
                    stone.box((PW / 2 - T / 2, c, z0 + h / 2), (T, w, h - JOINT))
                else:
                    stone.box((-PW / 2 + T / 2, c, z0 + h / 2), (T, w, h - JOINT))
            x += CW_


for face, length in (('S', PW), ('N', PW), ('E', PD - 2 * T), ('W', PD - 2 * T)):
    clad(face, length)
stone.done()          # no bevel: the 12 mm shadow joints draw the panels

lob = Part('Podium_Lobby', LOBBY, 0.1)                                   # the glass, lit from inside on the page
lob.box((0, -PD / 2 + 0.3, (LOBBY_Z0 + LOBBY_Z1) / 2), (30.4, 0.024, LOBBY_Z1 - LOBBY_Z0 - 0.04))
lob.box((PW / 2 - 0.3, 0, (LOBBY_Z0 + LOBBY_Z1) / 2), (0.024, 22.4, LOBBY_Z1 - LOBBY_Z0 - 0.04))
lob.done()
lm = Part('Podium_LobbyFrame', ALU, 1.0)
for x in around(1.5, 15.2, 0.0)[1:-1]:          # the stone jambs close the ends
    lm.box((x, -PD / 2 + 0.3, (LOBBY_Z0 + LOBBY_Z1) / 2), (0.07, 0.12, LOBBY_Z1 - LOBBY_Z0))
for y in around(1.5, 11.2, 0.0)[1:-1]:
    lm.box((PW / 2 - 0.3, y, (LOBBY_Z0 + LOBBY_Z1) / 2), (0.12, 0.07, LOBBY_Z1 - LOBBY_Z0))
for z in (LOBBY_Z0 + 0.07, LOBBY_Z1 - 0.07):
    lm.box((0, -PD / 2 + 0.3, z), (30.4, 0.13, 0.09)); lm.box((PW / 2 - 0.3, 0, z), (0.13, 22.4, 0.09))
lm.done()
# the reveal: jambs, a deep stone lintel up to the coping and a sill; the lobby sits 0.35 m back
rv = Part('Podium_Reveal', STONE, 0.35)
RY, RD = -PD / 2 + 0.15, 0.42
for sx in (-1, 1):
    rv.box((sx * 15.3, RY, LOBBY_Z1 / 2), (0.2, RD, LOBBY_Z1))
    rv.box((PW / 2 - 0.15, sx * 11.3, LOBBY_Z1 / 2), (RD, 0.2, LOBBY_Z1))
rv.box((0, RY, (LOBBY_Z1 + TOP) / 2), (30.8, RD, TOP - LOBBY_Z1))
rv.box((PW / 2 - 0.15, 0, (LOBBY_Z1 + TOP) / 2), (RD, 22.8, TOP - LOBBY_Z1))
rv.box((0, RY + 0.02, LOBBY_Z0 / 2), (30.4, RD + 0.04, LOBBY_Z0)); rv.box((PW / 2 - 0.17, 0, LOBBY_Z0 / 2), (RD + 0.04, 22.4, LOBBY_Z0))
bevelled(rv.done(), 0.006)

# the entrance: a blade canopy on two columns, three steps, planters with clipped hedges either side
can = Part('Podium_Canopy', ALU, 0.5)
can.prism(rounded_rect(11.0, 4.6, 0.5, cy=-PD / 2 - 2.0), LOBBY_Z1 + 0.05, LOBBY_Z1 + 0.3)
for sx in (-1, 1):
    can.box((sx * 4.6, -PD / 2 - 3.6, (LOBBY_Z1 + 0.05) / 2), (0.22, 0.22, LOBBY_Z1 + 0.05))
bevelled(can.done(), 0.02)
steps = Part('Podium_Steps', STONE, 0.35)
for k in range(3):
    steps.box((0, -PD / 2 - 0.3 - k * 0.38, 0.125 - k * 0.04), (9.0 + k * 0.8, 0.4, 0.25 - k * 0.08))
bevelled(steps.done(), 0.01)
plt = Part('Podium_Planters', PLANT, 0.5)
beds = [(sx * 10.5, -PD / 2 - 1.6, 6.0, 1.8) for sx in (-1, 1)] + [(PW / 2 + 1.3, sy * 12.6, 1.6, 4.0) for sy in (-1, 1)]
for x, y, w, d in beds:
    plt.box((x, y, 0.35), (w, d, 0.7))
bevelled(plt.done(), 0.03)
# the podium roof: a paved terrace round the tower with a lawn and a hedge on the north and west
dk = Part('Podium_Deck', ROOF, 0.5)
for x0, x1, y0, y1 in ((-PW / 2 + 0.3, PW / 2 - 0.3, -PD / 2 + 0.3, -D / 2 - 0.6), (-PW / 2 + 0.3, PW / 2 - 0.3, D / 2 + 0.6, PD / 2 - 0.3),
                       (-PW / 2 + 0.3, -W / 2 - 0.6, -D / 2 - 0.6, D / 2 + 0.6), (W / 2 + 0.6, PW / 2 - 0.3, -D / 2 - 0.6, D / 2 + 0.6)):
    slabbox(dk, x0, x1, y0, y1, PODIUM - 0.04, PODIUM)
dk.done()
lawn = Part('Podium_Lawn', GRASS_M, 0.5)
slabbox(lawn, -PW / 2 + 1.5, -W / 2 - 1.2, -D / 2 + 1.0, D / 2 + 3.5, PODIUM, PODIUM + 0.08)
slabbox(lawn, -W / 2 + 1.0, W / 2 - 1.0, D / 2 + 1.4, PD / 2 - 1.5, PODIUM, PODIUM + 0.08)
lawn.done()
leafy('Podium_RoofHedges', [(-PW / 2 + 0.9, 0, 0.8, D + 2, 0.7), (0, PD / 2 - 0.9, W + 6, 0.8, 0.7)], LEAF, PODIUM, cuts=8, strength=0.12)
leafy('Podium_Hedges', [(x, y, w - 0.3, d - 0.3, 0.9) for x, y, w, d in beds], LEAF2, 0.62)

# =====================================================================================================
# the crown, z 0 up from the top of the last floor
# =====================================================================================================
cr = Part('Crown_Roof', CONC, 0.25)
cr.prism(rounded_rect(W + 1.0, D + 1.0, 0.4), 0.0, 0.45)
for sx in (-1, 1):                                                       # the parapet, a solid upstand
    cr.box((sx * (W / 2 + 0.3), 0, 1.15), (0.3, D + 0.3, 1.4))
for sy in (-1, 1):
    cr.box((0, sy * (D / 2 + 0.3), 1.15), (W + 0.9, 0.3, 1.4))
cr.box((5.0, 1.5, 0.49 + 1.7), (3.2, 3.6, 3.4))                          # the lift overrun
bevelled(cr.done(), 0.03)
rf = Part('Crown_Deck', ROOF, 0.5)
rf.box((0, 0, 0.47), (W + 0.28, D + 0.28, 0.04))
rf.done()
lv = Part('Crown_Louvres', BRONZE, 1.0)                                  # the plant screen round the roof plant
PX0, PX1, PY0, PY1, PZ = -9.5, 2.5, -1.0, 6.0, 3.0
for i in range(int((PX1 - PX0) / 0.3) + 1):
    for y in (PY0, PY1):
        lv.box((PX0 + i * 0.3, y, 0.49 + PZ / 2), (0.06, 0.25, PZ))
for i in range(1, int((PY1 - PY0) / 0.3)):
    for x in (PX0, PX1):
        lv.box((x, PY0 + i * 0.3, 0.49 + PZ / 2), (0.25, 0.06, PZ))
for y in (PY0, PY1):
    lv.box(((PX0 + PX1) / 2, y, 0.49 + PZ + 0.06), (PX1 - PX0 + 0.3, 0.3, 0.12))
for x in (PX0, PX1):
    lv.box((x, (PY0 + PY1) / 2, 0.49 + PZ + 0.06), (0.3, PY1 - PY0 - 0.3, 0.12))
lv.done()
pg = Part('Crown_Pergola', BRONZE, 1.0)                                  # a pergola over the south roof terrace
for x in around(0.6, 8.4, 0.0):
    pg.box((x, -5.2, 3.05), (0.1, 5.0, 0.3))
for x in (-8.8, 8.8):
    for y in (-7.4, -3.0):
        pg.box((x, y, 0.49 + 1.25), (0.18, 0.18, 2.5))
for y in (-7.4, -3.0):
    pg.box((0, y, 2.85), (17.8, 0.18, 0.22))
bevelled(pg.done(), 0.01)

# =====================================================================================================
# street trees: two variants
# =====================================================================================================


def tree(name, seed, height=8.0):
    rnd = random.Random(seed)
    root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root)
    trunk_top = Vector((rnd.uniform(-0.2, 0.2), rnd.uniform(-0.2, 0.2), height * 0.45))
    parts = [tube(name + '_Trunk', [(0, 0, 0.0), (0.05, 0.02, height * 0.2), trunk_top], 0.2, BARK, per=4)]
    clumps = []
    for k in range(5):
        a = k * 2 * math.pi / 5 + rnd.uniform(-0.3, 0.3)
        r = rnd.uniform(1.1, 1.8)
        end = Vector((math.cos(a) * r, math.sin(a) * r, height * rnd.uniform(0.62, 0.72)))
        start = trunk_top - Vector((0, 0, 0.22 * k)) + (end - trunk_top).normalized() * 0.05
        parts.append(tube(f'{name}_Branch{k}', [start, (start + end) / 2 + Vector((0, 0, 0.4)), end], 0.08, BARK, per=4))
        clumps.append((end, rnd.uniform(1.4, 1.9)))
    clumps.append((Vector((0, 0, height * 0.82)), 2.2))
    clumps.append((Vector((rnd.uniform(-0.6, 0.6), rnd.uniform(-0.6, 0.6), height * 0.66)), 2.0))
    bm = bmesh.new()
    for c, r in clumps:
        m = Matrix.Translation(c) @ Matrix.Diagonal((r, r, r * 0.8, 1))
        bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0, matrix=m)
    crown = link(name + '_Crown', bm, LEAF if seed % 2 else LEAF2, smooth=True)
    tex = bpy.data.textures.new(name + '_Leaves', 'VORONOI'); tex.noise_scale = 0.3
    md = crown.modifiers.new('Leafy', 'DISPLACE'); md.texture = tex; md.strength = 0.4; md.texture_coords = 'GLOBAL'
    tex2 = bpy.data.textures.new(name + '_Clouds', 'CLOUDS'); tex2.noise_scale = 1.2
    md2 = crown.modifiers.new('Lumps', 'DISPLACE'); md2.texture = tex2; md2.strength = 0.6; md2.texture_coords = 'GLOBAL'
    dec = crown.modifiers.new('Budget', 'DECIMATE'); dec.ratio = 0.5
    for ob in parts + [crown]:
        ob.parent = root
    return root


tree('Tree_A', 1, 8.0)
tree('Tree_B', 2, 6.5)

# the hard-surface skill's render stack: small rounded arrises and weighted normals on every hard part
stack = skill('blender-hardsurface-modeling', 'apply_stack')
for width, names in bevel_groups.items():
    r = stack.run(objects=names, preset='render', width=width)
    report.append(f"apply_stack render {width} m on {len(names)} parts: {'ok' if r.get('ok') else r}")

glb = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'models', 'tower.glb')
tris = export_draco(glb)
report.insert(0, f'ok {glb} {os.path.getsize(glb)} bytes, {tris} tris, {len(bpy.context.scene.objects)} objects')
for pre in ('Floor_', 'Podium_', 'Crown_', 'Tree_A_', 'Tree_B_'):
    dg = bpy.context.evaluated_depsgraph_get(); n = 0
    for ob in bpy.context.scene.objects:
        if ob.name.startswith(pre) and ob.type == 'MESH':
            me = ob.evaluated_get(dg).to_mesh(); n += sum(len(p.vertices) - 2 for p in me.polygons); ob.evaluated_get(dg).to_mesh_clear()
    report.append(f'{pre}* {n} tris')



def assemble(floors, extra=()):
    """Stack the modules as the page does: `floors` copies of the floor on the podium, the crown on top,
    the two trees set apart on the plaza."""
    scene = bpy.context.scene
    module = [o for o in scene.objects if o.name.startswith('Floor_')] + list(extra)
    for i in range(1, floors):
        for o in module:
            c = o.copy(); scene.collection.objects.link(c); c.name = f'{o.name}_{i + 1:02d}'; c.location.z = PODIUM + i * FH
    for o in module:
        o.location.z = PODIUM
    for o in scene.objects:
        if o.name.startswith('Crown_'):
            o.location.z = PODIUM + floors * FH
    bpy.data.objects['Tree_A'].location = (-24.0, -18.0, 0); bpy.data.objects['Tree_B'].location = (24.0, 18.0, 0)


if os.environ.get('BR_ASSEMBLE') and not os.environ.get('BR_RENDER'):
    assemble(int(os.environ['BR_ASSEMBLE']))

# =====================================================================================================
# the render: the whole tower on its site in natural daylight (Cycles), for the page's poster
# =====================================================================================================
render_to = os.environ.get('BR_RENDER')
if render_to:
    def bsdf(m):
        return next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')

    def pbr(m, base=None, rough=None, metal=None, transmission=None, emission=None, strength=0.0, ior=None):
        b = bsdf(m)
        if base: b.inputs['Base Color'].default_value = (*base, 1)
        if rough is not None: b.inputs['Roughness'].default_value = rough
        if metal is not None: b.inputs['Metallic'].default_value = metal
        if transmission is not None: b.inputs['Transmission Weight'].default_value = transmission
        if ior: b.inputs['IOR'].default_value = ior
        if emission:
            b.inputs['Emission Color'].default_value = (*emission, 1); b.inputs['Emission Strength'].default_value = strength
        return m

    def grain(m, scale, amount, base):
        """A noise-varied colour and a faint bump, so big surfaces are not flat colour (stone, concrete, grass)."""
        nt = m.node_tree; b = bsdf(m)
        nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 8
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'
        mix.inputs['A'].default_value = (*[c * (1 - amount) for c in base], 1)
        mix.inputs['B'].default_value = (*[min(1, c * (1 + amount)) for c in base], 1)
        nt.links.new(nz.outputs['Fac'], mix.inputs['Factor']); nt.links.new(mix.outputs['Result'], b.inputs['Base Color'])
        bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.08
        nt.links.new(nz.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])

    grain(STONE, 6.0, 0.12, (0.6, 0.53, 0.43)); grain(CONC, 3.0, 0.08, (0.44, 0.42, 0.39))
    pbr(RAIL, (0.85, 0.95, 0.95), 0.0, 0.0, 1.0, ior=1.5)
    pbr(LOBBY, (0.05, 0.06, 0.07), 0.05, 0.0, emission=(1.0, 0.82, 0.6), strength=1.5)
    CGLASS = pbr(material('R_Glass', (0.6, 0.72, 0.76), rough=0.0), (0.62, 0.74, 0.78), 0.0, 0.0, 1.0, ior=1.52)
    ROOM = material('R_Room', (0.2, 0.18, 0.16), rough=0.9)
    CEIL = pbr(material('R_Ceiling', (0.9, 0.88, 0.84), rough=0.9), emission=(1.0, 0.86, 0.68), strength=0.8)
    ASPH = material('R_Asphalt', (0.07, 0.07, 0.07), rough=0.9)
    PAVE = material('R_Paving', (0.2, 0.19, 0.18), rough=0.8)
    GRASS = material('R_Grass', (0.13, 0.22, 0.06), rough=0.95)
    grain(GRASS, 25.0, 0.3, (0.1, 0.17, 0.05)); grain(PAVE, 9.0, 0.12, (0.21, 0.2, 0.19)); grain(GRASS_M, 25.0, 0.3, (0.1, 0.17, 0.05))
    MARK = material('R_Marking', (0.85, 0.84, 0.8), rough=0.6)

    scene = bpy.context.scene
    # what the page adds per floor: the glass and the rooms behind it, their ceilings lit
    room_ob = Part('R_Rooms', ROOM, 0.5).box((0, 0, (SLAB + FH) / 2), (GW - 0.6, GD - 0.6, FH - SLAB - 0.05)).done()
    ceil_ob = Part('R_Ceil', CEIL, 0.5).box((0, 0, FH - 0.09), (GW - 0.7, GD - 0.7, 0.02)).done()
    gl_ob = Part('R_Curtain', CGLASS, 0.5).box((0, 0, (SLAB + ZG1) / 2), (GW, GD, ZG1 - SLAB)).done()
    for p in room_ob.data.polygons:          # the room box is seen from inside, through the glass
        p.flip()
    assemble(FLOORS, [room_ob, ceil_ob, gl_ob])

    # the site: a plaza, lawns, a road with lane marks and a crossing, the trees along the kerb
    Part('R_Plaza', PAVE, 0.5).box((0, -2, -0.05), (66, 56, 0.1)).done()
    lawn = Part('R_Lawn', GRASS, 0.5)
    for x, y, w, d in ((-27, -6, 10, 34), (27, -6, 8, 34), (0, 22, 56, 9)):
        lawn.box((x, y, 0.0), (w, d, 0.06))
    lawn.done()
    road = Part('R_Road', ASPH, 0.5); road.box((0, -39, -0.02), (600, 16, 0.08)); road.box((41, 0, -0.02), (14, 600, 0.08)); road.done()
    kerb = Part('R_Kerb', PAVE, 0.5); kerb.box((0, -31, 0.04), (600, 0.3, 0.16)); kerb.box((34, 0, 0.04), (0.3, 600, 0.16)); kerb.done()
    Part('R_Ground', PAVE, 0.5).box((0, 0, -0.15), (1200, 1200, 0.1)).done()
    mk = Part('R_Marks', MARK, 0.5)
    for x in range(-300, 300, 9):
        mk.box((x, -39, 0.025), (4.5, 0.15, 0.01))
    for k in range(9):
        mk.box((-6 + k * 1.4, -39, 0.026), (0.7, 12.0, 0.01))
    mk.done()
    src = [bpy.data.objects['Tree_A'], bpy.data.objects['Tree_B']]
    spots = [(-28 + k * 8.0, -28.5) for k in range(8) if abs(-28 + k * 8.0) > 7] + [(31, -24 + k * 8) for k in range(6)] + [(-27, 6), (-26, 16), (22, 24), (-14, 25), (8, 25)]
    for k, (x, y) in enumerate(spots):
        s = src[k % 2]
        if k < 2:
            s.location = (x, y, 0); continue
        dup = s.copy(); scene.collection.objects.link(dup); dup.location = (x, y, 0); dup.rotation_euler.z = k * 1.3
        dup.scale = (1 + (k % 3) * 0.1,) * 3
        for ch in s.children:
            c = ch.copy(); scene.collection.objects.link(c); c.parent = dup
    # neighbours: plain towers round the site, so the glass has a city to reflect
    city = material('R_City', (0.45, 0.47, 0.5), rough=0.2, metal=0.4)
    # their facades: Blender's brick texture laid out as storeys, glass panes in a stone grid
    nt = city.node_tree; b = bsdf(city)
    uvn = nt.nodes.new('ShaderNodeUVMap')
    br = nt.nodes.new('ShaderNodeTexBrick'); br.offset = 0.0; br.squash = 1.0
    br.inputs['Scale'].default_value = 1.0; br.inputs['Brick Width'].default_value = 1.6; br.inputs['Row Height'].default_value = 3.4
    br.inputs['Mortar Size'].default_value = 0.35; br.inputs['Mortar Smooth'].default_value = 0.0
    br.inputs['Color1'].default_value = (0.1, 0.13, 0.16, 1); br.inputs['Color2'].default_value = (0.16, 0.2, 0.24, 1)
    br.inputs['Mortar'].default_value = (0.55, 0.53, 0.5, 1)
    nt.links.new(uvn.outputs['UV'], br.inputs['Vector']); nt.links.new(br.outputs['Color'], b.inputs['Base Color'])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 0.05; mr.inputs['To Max'].default_value = 0.7
    nt.links.new(br.outputs['Fac'], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], b.inputs['Roughness'])
    mm = nt.nodes.new('ShaderNodeMapRange'); mm.inputs['To Min'].default_value = 0.85; mm.inputs['To Max'].default_value = 0.0
    nt.links.new(br.outputs['Fac'], mm.inputs['Value']); nt.links.new(mm.outputs['Result'], b.inputs['Metallic'])
    nb = Part('R_CityBlocks', city, 1.0)
    rr = random.Random(7)
    for k in range(30):
        a = k / 30 * 2 * math.pi + rr.uniform(-0.1, 0.1); rad = rr.uniform(110, 220)
        w, d, h = rr.uniform(16, 34), rr.uniform(14, 28), rr.uniform(14, 52)
        nb.box((math.cos(a) * rad, math.sin(a) * rad, h / 2), (w, d, h), rz=a)
    nb.done()

    # natural daylight: the time-of-day skill's measured sky and matching sun; an afternoon sun from the
    # south-west, so the balconies take the light and the east face falls into soft shade
    mood = skill('blender-time-of-day', 'scene_mood').run(time='afternoon', elevation=34, heading=215,
                                                         fog_visibility=6000)
    report.append(f"scene_mood {({k: mood[k] for k in list(mood)[:6]} if isinstance(mood, dict) else mood)}")

    vs = bpy.context.scene.view_settings; vs.exposure = float(os.environ.get('BR_EXPOSURE', -0.45))
    try:
        vs.look = 'AgX - Medium High Contrast'
    except TypeError:
        pass
    cam_d = bpy.data.cameras.new('Cam'); cam_d.sensor_fit = 'VERTICAL'; cam_d.lens_unit = 'FOV'
    cam_d.angle = math.radians(30); cam_d.clip_end = 2000
    cam = bpy.data.objects.new('Cam', cam_d); scene.collection.objects.link(cam)
    tgt = Vector((0, 0, 24.0)); dirv = Vector((0.55, -0.8, 0.26)).normalized()
    cam.location = tgt + dirv * float(os.environ.get('BR_CAM', 112))
    cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
    scene.camera = cam
    scene.render.film_transparent = False
    rb = skill('blender-rendering', 'render_batch')
    base = os.path.splitext(render_to)[0]
    turn = int(os.environ.get('BR_TURN', 0))
    if turn:
        # the page's idle hero: one seamless turn round the tower, rendered here once and played as a video, so the
        # visitor's GPU does nothing until they start using the tower. The camera orbits clockwise seen from above,
        # as the page's orbit turns; frame turn+1 would equal frame 1.
        off = cam.location - tgt
        for f in range(1, turn + 1):                     # a key on every frame: the orbit is exact and loops
            q = Matrix.Rotation(-(f - 1) / turn * 2 * math.pi, 3, 'Z')
            cam.location = tgt + q @ off
            cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
            cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_euler', frame=f)
        scene.render.fps = int(os.environ.get('BR_FPS', 24)); scene.frame_start, scene.frame_end = 1, turn
        rb.run(engine='CYCLES', preset='preview', res=(int(os.environ.get('BR_W', 960)), int(os.environ.get('BR_H', 540))),
               percent=100, samples=int(os.environ.get('BR_SAMPLES', 24)), out=base + '_first_####', format='JPEG', frames='1', device='GPU')
        r = scene.render; r.image_settings.media_type = 'VIDEO'; r.image_settings.file_format = 'FFMPEG'
        r.ffmpeg.format = 'MPEG4'; r.ffmpeg.codec = 'H264'; r.ffmpeg.constant_rate_factor = os.environ.get('BR_CRF', 'MEDIUM')
        r.ffmpeg.ffmpeg_preset = 'BEST'; r.ffmpeg.gopsize = 24; r.ffmpeg.audio_codec = 'NONE'
        scene.frame_start, scene.frame_end = int(os.environ.get('BR_F0', 1)), int(os.environ.get('BR_F1', turn))
        r.filepath = base + '_'
        import time; t = time.time(); bpy.ops.render.render(animation=True)
        report.append(f'turn {scene.frame_end - scene.frame_start + 1} frames in {time.time() - t:.0f} s')
    else:
        res = rb.run(engine='CYCLES', preset='preview', res=(int(os.environ.get('BR_W', 1600)), int(os.environ.get('BR_H', 900))),
                     percent=100, samples=int(os.environ.get('BR_SAMPLES', 96)), out=base + '_####', format='PNG',
                     frames=str(scene.frame_current), device='GPU')
        report.append(f'render {res}')
    if os.environ.get('BR_BLEND'):
        bpy.ops.wm.save_as_mainfile(filepath=os.environ['BR_BLEND'])

log = os.environ.get('BR_LOG')
if log:
    open(log, 'w').write('\n'.join(report) + '\n')
