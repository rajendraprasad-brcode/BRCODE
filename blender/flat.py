# BR Code.ai hero: the flat the buyer walks through, rendered in Cycles as 360-degree panoramas in daylight.
# Run: BR_OUT=folder blender --background --python blender/flat.py
#   writes BR_OUT/<spot>.jpg (equirectangular, BR_W x BR_W/2) for every viewpoint in SPOTS, and BR_OUT/spots.json
#   (each spot's position, so js/hero-estate.js can place the hotspots that step from room to room).
#
# A two-bed corner flat on the seventh floor of the sample tower (blender/tower.py), in metres, Z up, south -Y:
#   living, dining and kitchen in one room 7 by 7.5 m, floor-to-ceiling glazing to the south and a balcony;
#   the main bedroom 3 by 7.5 m to the east. Oak plank floor, plaster walls, a fluted walnut media wall,
#   a sage kitchen with a quartz island, linen and wool, brass and blackened steel.
# Light: the time-of-day skill's measured afternoon sky and sun from the south-south-west, sun patches across the
# floor through the glazing (its glass lets shadow rays through, as archviz glass does), a portal light at the
# glazing for clean sampling, and warm lamps on low. Rendered with the rendering skill's Cycles settings and
# OpenImageDenoise; checked with the asset-QA skill first.
import bpy, bmesh, math, os, sys, json, random
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import reset, material, box_uv, link, tube, skill, soft_box

reset()
OUT = os.environ.get('BR_OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'flat_out'))
os.makedirs(OUT, exist_ok=True)
H = 2.8                                   # ceiling height
X0, X1, Y0, Y1 = -5.0, 5.0, -3.75, 3.75   # the flat's inside faces; the glazing is at Y0
BX = 2.0                                  # the bedroom wall
LEVEL = -23.7                             # the street, below this seventh-floor flat


# ---------------------------------------------------------------- materials (Cycles node set-ups)
def nodes(m):
    nt = m.node_tree
    return nt, next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')


def setp(m, **kw):
    nt, b = nodes(m)
    names = {'base': 'Base Color', 'rough': 'Roughness', 'metal': 'Metallic', 'coat': 'Coat Weight', 'sheen': 'Sheen Weight',
             'trans': 'Transmission Weight', 'emit': 'Emission Color', 'strength': 'Emission Strength', 'sss': 'Subsurface Weight'}
    for k, v in kw.items():
        sock = b.inputs[names[k]]
        sock.default_value = (*v, 1) if isinstance(v, tuple) else v
    return m


def bump(m, scale, strength, detail=6):
    nt, b = nodes(m)
    tx = nt.nodes.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = scale; tx.inputs['Detail'].default_value = detail
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = strength
    nt.links.new(tx.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])


def vary(m, a, b2, scale=4.0):
    """Colour drifting between two tones with a noise: plaster, fabric, stone."""
    nt, b = nodes(m)
    tx = nt.nodes.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = scale; tx.inputs['Detail'].default_value = 4
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    mx.inputs['A'].default_value = (*a, 1); mx.inputs['B'].default_value = (*b2, 1)
    nt.links.new(tx.outputs['Fac'], mx.inputs['Factor']); nt.links.new(mx.outputs['Result'], b.inputs['Base Color'])


def wood(name, light, dark, rough=0.4, planks=False, grain=18.0):
    """Wood: wave-texture grain along the length (x); as planks, Blender's brick texture lays boards with joints."""
    m = material(name, light, rough=rough); nt, b = nodes(m)
    uv = nt.nodes.new('ShaderNodeUVMap')
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.12, 1.0, 1.0)
    nt.links.new(uv.outputs['UV'], mp.inputs['Vector'])
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'Y'
    wv.inputs['Scale'].default_value = grain; wv.inputs['Distortion'].default_value = 6; wv.inputs['Detail'].default_value = 4
    nt.links.new(mp.outputs['Vector'], wv.inputs['Vector'])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    mx.inputs['A'].default_value = (*light, 1); mx.inputs['B'].default_value = (*dark, 1)
    nt.links.new(wv.outputs['Fac'], mx.inputs['Factor'])
    col = mx.outputs['Result']
    if planks:
        br = nt.nodes.new('ShaderNodeTexBrick'); br.offset = 0.42; br.offset_frequency = 2
        br.inputs['Scale'].default_value = 1.0; br.inputs['Brick Width'].default_value = 1.4; br.inputs['Row Height'].default_value = 0.19
        br.inputs['Mortar Size'].default_value = 0.0025; br.inputs['Bias'].default_value = 0.0
        br.inputs['Color1'].default_value = (1, 1, 1, 1); br.inputs['Color2'].default_value = (0.78, 0.74, 0.7, 1)
        br.inputs['Mortar'].default_value = (0.25, 0.2, 0.16, 1)
        nt.links.new(uv.outputs['UV'], br.inputs['Vector'])
        mul = nt.nodes.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1.0
        nt.links.new(col, mul.inputs['A']); nt.links.new(br.outputs['Color'], mul.inputs['B']); col = mul.outputs['Result']
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.25; bp.invert = True
        nt.links.new(br.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    nt.links.new(col, b.inputs['Base Color'])
    return m


def glass_mat(name, tint=(0.92, 0.97, 0.97), rough=0.0):
    """Window glass: reflects and refracts for the camera, lets shadow and diffuse rays straight through so the
    sun and sky light the room (the usual archviz set-up)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    g = nt.nodes.new('ShaderNodeBsdfPrincipled'); g.inputs['Base Color'].default_value = (*tint, 1)
    g.inputs['Transmission Weight'].default_value = 1.0; g.inputs['Roughness'].default_value = rough; g.inputs['IOR'].default_value = 1.5
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    lp = nt.nodes.new('ShaderNodeLightPath'); mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'
    nt.links.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); nt.links.new(lp.outputs['Is Diffuse Ray'], mx.inputs[1])
    ms = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(mx.outputs[0], ms.inputs[0]); nt.links.new(g.outputs[0], ms.inputs[1]); nt.links.new(tr.outputs[0], ms.inputs[2])
    nt.links.new(ms.outputs[0], out.inputs['Surface'])
    return m


def sheer_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    tl = nt.nodes.new('ShaderNodeBsdfTranslucent'); tl.inputs['Color'].default_value = (0.95, 0.93, 0.88, 1)
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    df = nt.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value = (0.92, 0.9, 0.85, 1)
    m1 = nt.nodes.new('ShaderNodeMixShader'); m1.inputs[0].default_value = 0.45
    m2 = nt.nodes.new('ShaderNodeMixShader'); m2.inputs[0].default_value = 0.4
    nt.links.new(tl.outputs[0], m1.inputs[1]); nt.links.new(df.outputs[0], m1.inputs[2])
    nt.links.new(m1.outputs[0], m2.inputs[1]); nt.links.new(tr.outputs[0], m2.inputs[2]); nt.links.new(m2.outputs[0], out.inputs['Surface'])
    return m


def emit_mat(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = (*color, 1); e.inputs['Strength'].default_value = strength
    nt.links.new(e.outputs[0], out.inputs['Surface']); return m


OAK = wood('F_Oak', (0.6, 0.44, 0.28), (0.47, 0.32, 0.2), rough=0.32, planks=True, grain=70)
setp(OAK, coat=0.25)
WALNUT = wood('F_Walnut', (0.3, 0.19, 0.11), (0.17, 0.1, 0.06), rough=0.38, grain=26)
PLASTER = material('F_Plaster', (0.83, 0.8, 0.75), rough=0.92); vary(PLASTER, (0.82, 0.79, 0.74), (0.86, 0.83, 0.78), 3); bump(PLASTER, 60, 0.03)
CEIL = material('F_Ceiling', (0.88, 0.87, 0.84), rough=0.95)
LINEN = material('F_Linen', (0.86, 0.84, 0.79), rough=0.9); setp(LINEN, sheen=0.6); bump(LINEN, 220, 0.12)
FABRIC = material('F_Fabric', (0.5, 0.46, 0.4), rough=0.9); setp(FABRIC, sheen=0.8); vary(FABRIC, (0.47, 0.43, 0.38), (0.53, 0.49, 0.43), 12); bump(FABRIC, 260, 0.18)
BOUCLE = material('F_Boucle', (0.7, 0.66, 0.59), rough=1.0); setp(BOUCLE, sheen=1.0); bump(BOUCLE, 90, 0.45, detail=8)
WOOL = material('F_Rug', (0.66, 0.6, 0.52), rough=1.0); vary(WOOL, (0.62, 0.56, 0.48), (0.7, 0.65, 0.57), 2.5); bump(WOOL, 120, 0.5, detail=10)
SAGE = material('F_Sage', (0.29, 0.34, 0.28), rough=0.45)
QUARTZ = material('F_Quartz', (0.9, 0.89, 0.86), rough=0.18); vary(QUARTZ, (0.86, 0.85, 0.82), (0.93, 0.92, 0.9), 9)
TILE = material('F_Tile', (0.8, 0.78, 0.73), rough=0.15)
BRASS = material('F_Brass', (0.8, 0.6, 0.33), rough=0.28, metal=1.0)
STEEL = material('F_Black', (0.025, 0.025, 0.025), rough=0.4, metal=0.6)
ALU = material('F_Alu', (0.12, 0.12, 0.13), rough=0.35, metal=0.9)
SCREEN = material('F_Screen', (0.01, 0.01, 0.012), rough=0.05)
CERAMIC = material('F_Ceramic', (0.78, 0.74, 0.68), rough=0.55)
LEAF = material('F_Leaf', (0.08, 0.17, 0.05), rough=0.6); setp(LEAF, sss=0.2)
LEAF2 = material('F_Leaf2', (0.13, 0.22, 0.06), rough=0.6)
CONC = material('F_Concrete', (0.5, 0.48, 0.45), rough=0.7); vary(CONC, (0.47, 0.45, 0.42), (0.54, 0.52, 0.49), 3)
ART = material('F_Art', (0.7, 0.4, 0.25), rough=0.85)
nt, b = nodes(ART)                                        # an abstract canvas: warm earth fields from a noise ramp
tx = nt.nodes.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = 1.6; tx.inputs['Detail'].default_value = 2
cr = nt.nodes.new('ShaderNodeValToRGB'); el = cr.color_ramp.elements
el[0].color = (0.62, 0.3, 0.17, 1); el[1].color = (0.9, 0.84, 0.72, 1); e2 = el.new(0.5); e2.color = (0.25, 0.22, 0.2, 1)
cr.color_ramp.interpolation = 'CONSTANT'
nt.links.new(tx.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
BOOK = [material(f'F_Book{i}', c, rough=0.8) for i, c in enumerate(((0.55, 0.2, 0.12), (0.18, 0.25, 0.32), (0.8, 0.75, 0.62), (0.3, 0.32, 0.24)))]
GLASS = glass_mat('F_Glass')
SHEER = sheer_mat('F_Sheer')
LAMP = emit_mat('F_Lamp', (1.0, 0.82, 0.6), 9.0)
DOWN = emit_mat('F_Downlight', (1.0, 0.86, 0.7), 18.0)


# ---------------------------------------------------------------- builders
def box(name, c, s, mat, bevel=0.0, rz=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation(Vector(c)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Diagonal((*s, 1)))
    box_uv(bm, 1.0)
    ob = link(name, bm, mat, smooth=False)
    if bevel:
        md = ob.modifiers.new('Bevel', 'BEVEL'); md.width = bevel; md.segments = 3; md.limit_method = 'ANGLE'
        md.harden_normals = True
        for p in ob.data.polygons:
            p.use_smooth = True
    return ob


def span(name, x0, x1, y0, y1, z0, z1, mat, bevel=0.0):
    return box(name, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), (x1 - x0, y1 - y0, z1 - z0), mat, bevel)


def cyl(name, r, h, mat, loc, seg=32, r2=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h,
                          matrix=Matrix.Translation(Vector(loc) + Vector((0, 0, h / 2))))
    box_uv(bm, 1.0)
    return link(name, bm, mat, smooth=True)


def ball(name, r, mat, loc, sub=3, squash=1.0):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r, matrix=Matrix.Translation(loc) @ Matrix.Diagonal((1, 1, squash, 1)))
    return link(name, bm, mat, smooth=True)


def plant(name, loc, h=1.4, pot_r=0.22):
    x, y = loc
    cyl(name + '_Pot', pot_r, 0.45, CERAMIC, (x, y, 0), r2=pot_r * 0.8)
    bm = bmesh.new()
    for k in range(9):
        a = k * 2.4; r = 0.15 + 0.03 * (k % 3)
        c = Vector((x + math.cos(a) * r, y + math.sin(a) * r, 0.55 + (h - 0.55) * (0.35 + 0.65 * k / 8)))
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0, matrix=Matrix.Translation(c) @ Matrix.Diagonal((0.22, 0.22, 0.17, 1)))
    ob = link(name + '_Leaves', bm, LEAF, smooth=True)
    tex = bpy.data.textures.new(name + '_T', 'VORONOI'); tex.noise_scale = 0.06
    md = ob.modifiers.new('Leafy', 'DISPLACE'); md.texture = tex; md.strength = 0.08; md.texture_coords = 'GLOBAL'
    tube(name + '_Stem', [(x, y, 0.4), (x + 0.03, y, h * 0.6), (x, y + 0.02, h * 0.9)], 0.015, WALNUT, per=3)


# ---------------------------------------------------------------- the shell
span('Slab', X0 - 0.3, X1 + 0.3, Y0 - 0.05, Y1 + 0.3, -0.35, -0.001, CONC)
span('Floor', X0, X1, Y0, Y1, -0.001, 0.0, OAK)
span('Ceiling', X0 - 0.2, X1 + 0.2, Y0 - 0.1, Y1 + 0.2, H, H + 0.35, CEIL)
span('Wall_N', X0 - 0.15, X1 + 0.15, Y1, Y1 + 0.15, 0, H, PLASTER)
span('Wall_W', X0 - 0.15, X0, Y0, Y1, 0, H, PLASTER)
span('Wall_E', X1, X1 + 0.15, Y0, Y1, 0, H, PLASTER)
DOOR0, DOOR1 = 2.5, 3.4                               # the bedroom door, in the wall at BX
span('Wall_Bed_S', BX, BX + 0.12, Y0, DOOR0 - 0.04, 0, H, PLASTER)
span('Wall_Bed_N', BX, BX + 0.12, DOOR1 + 0.04, Y1, 0, H, PLASTER)
span('Wall_Bed_Head', BX, BX + 0.12, DOOR0 - 0.04, DOOR1 + 0.04, 2.15, H, PLASTER)
for nm, (x0, x1, y0, y1) in {'Sk_N': (1.8, BX, Y1 - 0.012, Y1 - 0.0005), 'Sk_W': (X0 + 0.0005, X0 + 0.012, Y0 + 0.05, -3.16),
                             'Sk_W2': (X0 + 0.0005, X0 + 0.012, 2.11, Y1 - 0.012),
                             'Sk_E': (X1 - 0.012, X1 - 0.0005, Y0 + 0.05, -1.61), 'Sk_E2': (X1 - 0.012, X1 - 0.0005, 1.01, Y1 - 0.62), 'Sk_B1': (BX - 0.012, BX - 0.0005, Y0, DOOR0 - 0.04),
                             'Sk_B2': (BX + 0.1205, BX + 0.132, Y0, DOOR0 - 0.04)}.items():
    span(nm, x0, x1, y0, y1, 0, 0.08, CEIL)
# the door: a walnut frame and the leaf standing open into the bedroom
span('Door_Frame_A', BX - 0.01, BX + 0.13, DOOR0 - 0.04, DOOR0, 0, 2.15, WALNUT)
span('Door_Frame_B', BX - 0.01, BX + 0.13, DOOR1, DOOR1 + 0.04, 0, 2.15, WALNUT)
span('Door_Frame_T', BX - 0.01, BX + 0.13, DOOR0, DOOR1, 2.11, 2.15, WALNUT)
box('Door_Leaf', (BX + 0.14 + 0.43, DOOR1 - 0.03, 1.055), (0.86, 0.04, 2.09), WALNUT)
cyl('Door_Handle', 0.012, 0.14, BRASS, (BX + 0.14 + 0.78, DOOR1 - 0.061, 1.02), seg=12)

# the glazing: aluminium mullions, a sill and a head, low-iron glass
GY = Y0 - 0.02
NM = round((X1 - X0) / 1.25)
for i in range(NM + 1):
    x = X0 + i * (X1 - X0) / NM
    span(f'Mullion_{i}', x - 0.03, x + 0.03, GY - 0.08, GY + 0.06, 0.05, H - 0.06, ALU)
span('Glaze_Sill', X0, X1, GY - 0.081, GY + 0.061, 0, 0.05, ALU)
span('Glaze_Head', X0, X1, GY - 0.081, GY + 0.061, H - 0.06, H, ALU)
span('Glass', X0, X1, GY - 0.012, GY + 0.0, 0.05, H - 0.06, GLASS)
# sheer curtains gathered at the glazing's ends and at the bedroom, on a ceiling track
for nm, x0, w in (('W', X0 + 0.05, 1.1), ('Mid', BX - 0.7, 0.65), ('E', X1 - 1.05, 1.0)):
    bm = bmesh.new(); n = int(w / 0.04)
    vs = [[bm.verts.new((x0 + i * w / n, Y0 + 0.18 + 0.05 * math.sin(i * 1.3), z)) for z in (0.02, H - 0.08)] for i in range(n + 1)]
    for i in range(n):
        bm.faces.new((vs[i][0], vs[i + 1][0], vs[i + 1][1], vs[i][1]))
    link(f'Sheer_{nm}', bm, SHEER, smooth=True)
span('Curtain_Track', X0, X1, Y0 + 0.14, Y0 + 0.22, H - 0.06, H - 0.02, ALU)

# ---------------------------------------------------------------- outside: balcony, the floor above, the city below
span('Balcony', X0 - 0.3, X1 + 0.3, Y0 - 2.45, Y0 - 0.11, -0.35, -0.05, CONC)
span('Balcony_Above', X0 - 0.3, X1 + 0.3, Y0 - 2.45, Y0 - 0.11, H + 0.05, H + 0.4, CONC)
span('Balcony_Glass', X0 + 0.5, X1 - 0.5, Y0 - 2.32, Y0 - 2.3, -0.05, 1.0, GLASS)
span('Balcony_Rail', X0 + 0.5, X1 - 0.5, Y0 - 2.34, Y0 - 2.28, 1.0, 1.05, BRASS)
for i in range(8):
    x = X0 + 0.5 + i * (X1 - X0 - 1.0) / 7
    span(f'Balcony_Post_{i}', x - 0.02, x + 0.02, Y0 - 2.37, Y0 - 2.34, -0.05, 1.0, STEEL)
for sx in (-1, 1):
    span(f'Balcony_Planter_{sx}', sx * 4.2 - 0.5, sx * 4.2 + 0.5, Y0 - 2.2, Y0 - 1.6, -0.05, 0.6, STEEL)
    for k in range(5):
        ball(f'Balcony_Shrub_{sx}_{k}', 0.22, LEAF2, Vector((sx * 4.2 - 0.36 + k * 0.18, Y0 - 1.9, 0.68)), sub=2, squash=0.8)
for j, x in enumerate((-1.6, 0.6)):                   # two lounge chairs and a side table on the balcony
    soft_box(f'Balcony_Chair_{j}', 0.7, 0.75, 0.3, FABRIC, puff=0.02, side=0.01, bevel=0.03, loc=(x, Y0 - 1.15, 0.1))
    soft_box(f'Balcony_ChairBack_{j}', 0.7, 0.14, 0.45, FABRIC, puff=0.02, side=0.01, bevel=0.03, loc=(x, Y0 - 1.5, 0.38), rot=(-0.25, 0, 0))
    for sx in (-1, 1):
        span(f'Balcony_ChairLeg_{j}_{sx}', x + sx * 0.33 - 0.02, x + sx * 0.33 + 0.02, Y0 - 1.5, Y0 - 0.8, -0.05, 0.1, STEEL)
cyl('Balcony_Table', 0.25, 0.04, WALNUT, (-0.5, Y0 - 1.1, 0.45)); cyl('Balcony_TableLeg', 0.02, 0.5, STEEL, (-0.5, Y0 - 1.1, -0.05))

# the street seven floors down, the plaza, lawns, trees and the neighbouring towers
GROUND = material('O_Ground', (0.25, 0.24, 0.22), rough=0.9); vary(GROUND, (0.22, 0.21, 0.2), (0.28, 0.27, 0.25), 0.05)
LAWN = material('O_Lawn', (0.1, 0.17, 0.05), rough=0.95); vary(LAWN, (0.08, 0.15, 0.04), (0.13, 0.2, 0.06), 0.4)
ROAD = material('O_Road', (0.06, 0.06, 0.06), rough=0.9)
span('O_Ground', -600, 600, -600, 600, LEVEL - 0.1, LEVEL, GROUND)
span('O_Road', -600, 600, -38, -24, LEVEL, LEVEL + 0.02, ROAD)
span('O_Road2', 28, 42, -600, -38, LEVEL, LEVEL + 0.02, ROAD)
span('O_Lawn', -26, 24, -22, -12, LEVEL, LEVEL + 0.05, LAWN)
for k in range(10):
    x, y = -24 + k * 5.2, -21 + (k % 2) * 1.5
    cyl(f'O_Trunk_{k}', 0.18, 3.5, WALNUT, (x, y, LEVEL))
    ball(f'O_Crown_{k}', 2.3, LEAF2 if k % 2 else LEAF, Vector((x, y, LEVEL + 5.2)), sub=3, squash=0.85)
CITY = material('O_City', (0.45, 0.47, 0.5), rough=0.2, metal=0.3)
nt, b = nodes(CITY)                                       # facades: Blender's brick texture as storeys of glass in stone
uvn = nt.nodes.new('ShaderNodeUVMap')
br = nt.nodes.new('ShaderNodeTexBrick'); br.offset = 0.0; br.squash = 1.0
br.inputs['Scale'].default_value = 1.0; br.inputs['Brick Width'].default_value = 1.6; br.inputs['Row Height'].default_value = 3.4
br.inputs['Mortar Size'].default_value = 0.35; br.inputs['Mortar Smooth'].default_value = 0.0
br.inputs['Color1'].default_value = (0.1, 0.13, 0.16, 1); br.inputs['Color2'].default_value = (0.17, 0.21, 0.25, 1)
br.inputs['Mortar'].default_value = (0.6, 0.58, 0.54, 1)
nt.links.new(uvn.outputs['UV'], br.inputs['Vector']); nt.links.new(br.outputs['Color'], b.inputs['Base Color'])
mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 0.06; mr.inputs['To Max'].default_value = 0.7
nt.links.new(br.outputs['Fac'], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], b.inputs['Roughness'])
cityrnd = random.Random(11)
for k in range(34):
    a = math.radians(-170 + k * 10.5 + cityrnd.uniform(-3, 3)) if k < 30 else math.radians(cityrnd.uniform(0, 360))
    rad = cityrnd.uniform(70, 260); w, d, h = cityrnd.uniform(16, 34), cityrnd.uniform(14, 26), cityrnd.uniform(18, 80)
    cx, cy = math.sin(a) * rad, -math.cos(a) * rad
    box(f'O_Block_{k}', (cx, cy, LEVEL + h / 2), (w, d, h), CITY, rz=a)

# ---------------------------------------------------------------- living room (west)
for k in range(int(5.2 / 0.055)):                    # the fluted walnut media wall
    cyl(f'Flute_{k}', 0.02, 2.62, WALNUT, (X0 + 0.045, -3.1 + k * 0.055, 0.0), seg=8)
span('Media_Back', X0, X0 + 0.024, -3.15, 2.1, 0.0005, 2.62, WALNUT)
span('TV', X0 + 0.064, X0 + 0.094, -1.95, -0.35, 1.0, 1.9, SCREEN, bevel=0.005)
span('Lowboard', X0 + 0.066, X0 + 0.5, -2.6, 0.3, 0.12, 0.5, WALNUT, bevel=0.01)
for i, y in enumerate((-2.4, -2.3, -2.2)):           # a few books and a vase on the lowboard
    span(f'LB_Book_{i}', X0 + 0.15, X0 + 0.38, y, y + 0.05 + i * 0.01, 0.5, 0.78 - i * 0.04, BOOK[i])
cyl('LB_Vase', 0.08, 0.32, CERAMIC, (X0 + 0.28, 0.0, 0.5), r2=0.05)
span('Rug_Living', -4.5, -1.9, -2.7, 0.2, 0.0, 0.012, WOOL)
# the sofa: an L of boucle on a low plinth, facing the media wall
span('Sofa_Plinth', -2.42, -1.45, -2.7, 0.7, 0.012, 0.2, BOUCLE, bevel=0.04)
span('Sofa_Plinth2', -3.85, -2.43, -0.26, 0.7, 0.012, 0.2, BOUCLE, bevel=0.04)
soft_box('Sofa_Seat', 0.72, 2.9, 0.22, BOUCLE, puff=0.03, side=0.015, bevel=0.05, loc=(-2.06, -1.25, 0.203))
soft_box('Sofa_Back', 0.24, 3.38, 0.42, BOUCLE, puff=0.02, side=0.03, bevel=0.06, loc=(-1.57, -1.01, 0.207))
soft_box('Sofa_Chaise', 1.45, 0.7, 0.22, BOUCLE, puff=0.03, side=0.015, bevel=0.05, loc=(-3.12, 0.1, 0.203))
soft_box('Sofa_ChaiseBack', 2.1, 0.24, 0.42, BOUCLE, puff=0.02, side=0.03, bevel=0.06, loc=(-2.8, 0.58, 0.207))
for k, (y, c) in enumerate(((-2.3, FABRIC), (-1.75, LINEN))):
    soft_box(f'Cushion_{k}', 0.16, 0.46, 0.42, c, puff=0.05, side=0.05, bevel=0.06, loc=(-1.78, y, 0.43), rot=(0, -0.25, 0.1))
cyl('Coffee_Base', 0.28, 0.36, WALNUT, (-3.1, -1.25, 0.012), seg=48)
cyl('Coffee_Table', 0.55, 0.05, WALNUT, (-3.1, -1.25, 0.372), seg=64)
for i in range(3):
    span(f'CT_Book_{i}', -3.3 + i * 0.01, -2.95, -1.45 + i * 0.01, -1.2, 0.422 + i * 0.028, 0.45 + i * 0.028, BOOK[i + 1])
ball('CT_Bowl', 0.1, CERAMIC, Vector((-2.85, -1.0, 0.46)), squash=0.45)
# a lounge chair in the corner, a floor lamp, a tall plant by the glass
soft_box('Armchair_Seat', 0.8, 0.8, 0.2, LINEN, puff=0.03, side=0.02, bevel=0.05, loc=(-4.25, -2.95, 0.24), rot=(0, 0, 0.6))
soft_box('Armchair_Back', 0.8, 0.18, 0.5, LINEN, puff=0.02, side=0.02, bevel=0.05, loc=(-4.47, -3.25, 0.4), rot=(-0.2, 0, 0.6))
for k in range(4):
    a = 0.6 + k * math.pi / 2 + math.pi / 4
    tube(f'Armchair_Leg_{k}', [(-4.25 + math.cos(a) * 0.4, -2.95 + math.sin(a) * 0.4, 0.012), (-4.25 + math.cos(a) * 0.33, -2.95 + math.sin(a) * 0.33, 0.25)], 0.015, WALNUT)
cyl('FloorLamp_Base', 0.16, 0.025, STEEL, (-4.45, 0.85, 0))
tube('FloorLamp_Pole', [(-4.45, 0.85, 0.025), (-4.45, 0.85, 1.5), (-4.15, 0.55, 1.72)], 0.012, STEEL)
cyl('FloorLamp_Shade', 0.2, 0.25, LINEN, (-4.1, 0.5, 1.5), r2=0.13)
ball('FloorLamp_Bulb', 0.05, LAMP, Vector((-4.1, 0.5, 1.6)))
plant('Plant_Living', (-4.55, -3.35 + 0.0), h=1.7, pot_r=0.24)

# ---------------------------------------------------------------- dining (centre)
span('Dining_Top', -0.55, 1.45, -2.3, -1.3, 0.72, 0.76, WALNUT, bevel=0.006)
for sx in (-1, 1):
    span(f'Dining_Leg_{sx}', 0.45 + sx * 0.82 - 0.04, 0.45 + sx * 0.82 + 0.04, -2.15, -1.45, 0.0, 0.722, WALNUT)
for k, x in enumerate((-0.1, 0.45, 1.0)):
    for sy in (-1, 1):
        y = -1.8 + sy * 0.72
        soft_box(f'Chair_{k}_{sy}_Seat', 0.46, 0.44, 0.06, FABRIC, puff=0.01, side=0.0, bevel=0.02, loc=(x, y, 0.441))
        soft_box(f'Chair_{k}_{sy}_Back', 0.46, 0.05, 0.36, FABRIC, puff=0.01, side=0.0, bevel=0.02, loc=(x, y + sy * 0.2, 0.49), rot=(sy * 0.12, 0, 0))
        for lx in (-0.19, 0.19):
            for ly in (-0.17, 0.17):
                span(f'Chair_{k}_{sy}_L{lx}{ly}', x + lx - 0.015, x + lx + 0.015, y + ly - 0.015, y + ly + 0.015, 0, 0.44, STEEL)
cyl('Pendant_Disc', 0.45, 0.03, BRASS, (0.45, -1.8, 1.72), seg=64)
cyl('Pendant_Cap', 0.03, 0.03, BRASS, (0.45, -1.8, 1.745), seg=16)
cyl('Pendant_Diffuser', 0.42, 0.005, LAMP, (0.45, -1.8, 1.714), seg=64)
tube('Pendant_Cord', [(0.45, -1.8, 1.75), (0.45, -1.8, H)], 0.004, STEEL)
cyl('Dining_Vase', 0.09, 0.28, CERAMIC, (0.6, -1.85, 0.761), r2=0.06)
for k in range(4):
    tube(f'Dining_Stem_{k}', [(0.6, -1.85, 0.9), (0.6 + 0.12 * math.cos(k * 1.6), -1.85 + 0.12 * math.sin(k * 1.6), 1.25)], 0.006, LEAF2)
    ball(f'Dining_Leaf_{k}', 0.06, LEAF2, Vector((0.6 + 0.12 * math.cos(k * 1.6), -1.85 + 0.12 * math.sin(k * 1.6), 1.255)), sub=2, squash=0.5)
# art over a walnut sideboard on the bedroom wall
span('Sideboard', BX - 0.45, BX - 0.013, -2.9, -0.9, 0.0, 0.75, WALNUT, bevel=0.01)
span('Art_Frame', BX - 0.04, BX - 0.0005, -2.6, -1.2, 1.1, 2.1, STEEL)
span('Art_Canvas', BX - 0.05, BX - 0.04, -2.56, -1.24, 1.14, 2.06, ART)
cyl('Sideboard_Lamp', 0.07, 0.35, BRASS, (BX - 0.22, -1.2, 0.751), r2=0.05)
ball('Sideboard_Lamp_Shade', 0.14, LAMP, Vector((BX - 0.22, -1.2, 1.18)), squash=0.8)

# ---------------------------------------------------------------- kitchen (north)
KY = Y1 - 0.62
span('Tall_Units', -4.99, -3.7, KY, Y1 - 0.001, 0, 2.5, SAGE, bevel=0.004)
span('Tall_Split', -4.35 - 0.003, -4.35 + 0.003, KY - 0.004, KY, 0.05, 2.45, STEEL)
span('Oven', -4.85, -4.42, KY - 0.006, KY, 0.9, 1.5, SCREEN)
span('Base_Units', -3.7, 1.8, KY, Y1 - 0.001, 0.1, 0.88, SAGE, bevel=0.004)
span('Plinth', -3.7, 1.8, KY + 0.05, Y1 - 0.001, 0, 0.1, STEEL)
span('Worktop', -3.7, 1.82, KY - 0.03, Y1 - 0.001, 0.88, 0.92, QUARTZ, bevel=0.003)
span('Splash', -3.7, 1.8, Y1 - 0.016, Y1 - 0.001, 0.92, 1.5, TILE)
span('Wall_Units', -3.7, 1.8, Y1 - 0.36, Y1 - 0.016, 1.5, 2.3, SAGE, bevel=0.004)
span('Under_Light', -3.6, 1.7, Y1 - 0.34, Y1 - 0.3, 1.485, 1.499, LAMP)
for k in range(9):                                    # the door joints and brass pulls on the base run
    x = -3.7 + (k + 1) * 5.5 / 10
    span(f'Base_Joint_{k}', x - 0.002, x + 0.002, KY - 0.003, KY, 0.12, 0.86, STEEL)
    span(f'Pull_{k}', x - 0.2, x - 0.05, KY - 0.026, KY, 0.8, 0.815, BRASS)
span('Sink', -1.3, -0.6, KY + 0.08, Y1 - 0.1, 0.86, 0.925, STEEL)
tube('Tap', [(-0.95, Y1 - 0.08, 0.92), (-0.95, Y1 - 0.08, 1.3), (-0.95, Y1 - 0.35, 1.3), (-0.95, Y1 - 0.35, 1.18)], 0.012, BRASS, per=4)
span('Hob', 0.6, 1.3, KY + 0.06, Y1 - 0.06, 0.92, 0.927, SCREEN)
span('Hood', 0.65, 1.25, Y1 - 0.5, Y1 - 0.016, 2.301, H - 0.001, STEEL)
# the island: walnut, a quartz top with a waterfall end, three stools, two pendants
span('Island', -2.9, -0.5, 1.15, 2.05, 0.0, 0.899, WALNUT, bevel=0.004)
span('Island_Top', -2.95, -0.45, 1.05, 2.1, 0.9, 0.94, QUARTZ, bevel=0.003)
span('Island_Fall', -0.49, -0.451, 1.05, 2.1, 0.0, 0.899, QUARTZ)
for k, x in enumerate((-2.4, -1.7, -1.0)):
    cyl(f'Stool_Seat_{k}', 0.19, 0.06, LINEN, (x, 0.75, 0.66))
    cyl(f'Stool_Ring_{k}', 0.15, 0.015, BRASS, (x, 0.75, 0.25))
    for j in range(4):
        a = j * math.pi / 2 + 0.4
        tube(f'Stool_Leg_{k}_{j}', [(x + math.cos(a) * 0.2, 0.75 + math.sin(a) * 0.2, 0), (x + math.cos(a) * 0.13, 0.75 + math.sin(a) * 0.13, 0.66)], 0.012, STEEL)
for k, x in enumerate((-2.2, -1.2)):
    tube(f'Isl_Cord_{k}', [(x, 1.6, 1.77), (x, 1.6, H)], 0.004, STEEL)
    ball(f'Isl_Globe_{k}', 0.16, LAMP, Vector((x, 1.6, 1.62)), sub=3)
ball('Fruit_Bowl', 0.16, CERAMIC, Vector((-1.8, 1.6, 1.0)), squash=0.4)
for k in range(5):
    ball(f'Fruit_{k}', 0.045, material(f'F_Fruit{k}', ((0.8, 0.35, 0.1), (0.85, 0.7, 0.15), (0.5, 0.6, 0.15))[k % 3], rough=0.4),
         Vector((-1.8 + 0.07 * math.cos(k * 1.3), 1.6 + 0.07 * math.sin(k * 1.3), 1.05)), sub=2)
span('Board', -0.2, 0.25, Y1 - 0.12, Y1 - 0.08, 0.921, 1.35, WALNUT)
plant('Plant_Kitchen', (1.45, 1.15), h=1.2, pot_r=0.18)

# ---------------------------------------------------------------- the main bedroom (east)
span('Rug_Bed', 2.7, 4.9, -2.0, 1.4, 0.0, 0.012, WOOL)
span('Headboard', X1 - 0.08, X1 - 0.0005, -1.6, 1.0, 0.0, 1.25, FABRIC, bevel=0.02)
span('Bed_Base', 3.0, X1 - 0.081, -1.2, 0.6, 0.012, 0.32, WALNUT, bevel=0.01)
soft_box('Mattress', 1.9, 1.8, 0.2, LINEN, puff=0.01, side=0.01, bevel=0.04, loc=(3.96, -0.3, 0.321))
soft_box('Duvet', 1.45, 1.86, 0.08, LINEN, puff=0.05, side=0.02, bevel=0.04, loc=(3.7, -0.3, 0.52))
soft_box('Throw', 0.5, 1.9, 0.04, FABRIC, puff=0.02, side=0.02, bevel=0.02, loc=(3.25, -0.3, 0.6))
for k, y in enumerate((-0.75, 0.15)):
    soft_box(f'Pillow_{k}', 0.42, 0.7, 0.14, LINEN, puff=0.06, side=0.04, bevel=0.05, loc=(X1 - 0.35, y, 0.52), rot=(0, 0.35, 0))
for k, (y0, y1) in enumerate(((-2.05, -1.62), (1.02, 1.45))):
    span(f'Nightstand_{k}', X1 - 0.5, X1 - 0.081, y0, y1, 0.012, 0.5, WALNUT, bevel=0.006)
    yy = (y0 + y1) / 2
    cyl(f'Bed_Lamp_Base_{k}', 0.06, 0.3, CERAMIC, (X1 - 0.3, yy, 0.501), r2=0.04)
    cyl(f'Bed_Lamp_Shade_{k}', 0.13, 0.18, LINEN, (X1 - 0.3, yy, 0.78), r2=0.1)
    ball(f'Bed_Lamp_Bulb_{k}', 0.035, LAMP, Vector((X1 - 0.3, yy, 0.84)))
span('Wardrobe', BX + 0.6, X1 - 0.001, Y1 - 0.62, Y1 - 0.001, 0.0, 2.6, WALNUT, bevel=0.004)
for k in range(4):
    x = BX + 0.6 + (k + 1) * (X1 - BX - 0.6) / 5
    span(f'Wardrobe_Joint_{k}', x - 0.002, x + 0.002, Y1 - 0.624, Y1 - 0.62, 0.05, 2.55, STEEL)
    span(f'Wardrobe_Pull_{k}', x - 0.05, x - 0.03, Y1 - 0.645, Y1 - 0.62, 0.9, 1.5, BRASS)
span('Bench', 2.45, 2.85, -1.0, 0.4, 0.012, 0.45, FABRIC, bevel=0.03)
span('Art_Bed_Frame', BX + 0.1205, BX + 0.16, -1.5, 0.5, 1.2, 1.9, STEEL)
span('Art_Bed_Canvas', BX + 0.16, BX + 0.17, -1.46, 0.46, 1.24, 1.86, ART)
plant('Plant_Bed', (X1 - 0.35, -3.2), h=1.3, pot_r=0.2)

# ---------------------------------------------------------------- ceiling lights
for k, (x, y) in enumerate(((-3.6, -2.0), (-3.6, 0.0), (-1.2, 2.6), (-3.2, 2.6), (0.4, 2.6), (3.5, -1.6), (3.5, 1.6), (0.45, 0.2), (-2.4, -3.2))):
    cyl(f'Downlight_{k}', 0.05, 0.004, DOWN, (x, y, H - 0.005), seg=24)

# ---------------------------------------------------------------- checks: the asset-QA skill on the interior
log = []
qa = skill('blender-asset-qa', 'qa_check').run(objects=[o.name for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE') and not o.name.startswith('O_')], profile='render')
log.append(f"qa pass={qa.get('pass')} errors={qa.get('errors', [])[:14]}")
if os.environ.get('BR_QA_ONLY'):
    open(os.environ['BR_LOG'], 'w').write('\n'.join(log) + '\n'); raise SystemExit

# ---------------------------------------------------------------- light and render
mood = skill('blender-time-of-day', 'scene_mood').run(time='afternoon', elevation=float(os.environ.get('BR_SUN', 30)),
                                                     heading=float(os.environ.get('BR_HEADING', 200)), fog_visibility=7000)
log.append(f"scene_mood {mood.get('key')}")
# a portal at the glazing guides the sky's light into the room
pd = bpy.data.lights.new('Portal', 'AREA'); pd.shape = 'RECTANGLE'; pd.size = X1 - X0; pd.size_y = H
try:
    pd.cycles.is_portal = True
except Exception:
    pd.is_portal = True
po = bpy.data.objects.new('Portal', pd); bpy.context.scene.collection.objects.link(po)
po.location = (0, Y0 + 0.03, H / 2); po.rotation_euler = (-math.pi / 2, 0, 0)

sc = bpy.context.scene
vs = sc.view_settings; vs.exposure = float(os.environ.get('BR_EXPOSURE', 1.4))
try:
    vs.look = 'AgX - Medium High Contrast'
except TypeError:
    pass
sc.cycles.max_bounces = 8; sc.cycles.diffuse_bounces = 5; sc.cycles.glossy_bounces = 4; sc.cycles.transmission_bounces = 8
sc.cycles.transparent_max_bounces = 12; sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
sc.cycles.blur_glossy = 1.0; sc.cycles.sample_clamp_indirect = 8.0

cam_d = bpy.data.cameras.new('Pano'); cam_d.type = 'PANO'
try:
    cam_d.panorama_type = 'EQUIRECTANGULAR'
except Exception:
    cam_d.cycles.panorama_type = 'EQUIRECTANGULAR'
cam = bpy.data.objects.new('Pano', cam_d); sc.collection.objects.link(cam)
cam.rotation_euler = (math.pi / 2, 0, 0)            # forward +Y at the image centre (calibrated), up +Z
sc.camera = cam

# the viewpoints: name, room label, eye position, the point to face on arrival
EYE = 1.6
SPOTS = [
    ('living', 'Living room · 5.4 × 4.2 m', (-2.9, -3.1), (-0.5, 0.5)),
    ('dining', 'Dining · seats six', (0.9, -0.5), (-1.0, -3.7)),
    ('kitchen', 'Kitchen · island and pantry', (-0.1, 0.25), (-1.7, 3.7)),
    ('bedroom', 'Main bedroom · 3.0 × 7.5 m', (2.65, -2.75), (5.0, -0.3)),
    ('balcony', 'Balcony · south-facing', (1.9, Y0 - 1.0), (-4.0, -40.0)),
]
only = os.environ.get('BR_ONLY')
rb = skill('blender-rendering', 'render_batch')
Wd = int(os.environ.get('BR_W', 3072))
meta = []
for name, label, (x, y), (lx, ly) in SPOTS:
    yaw = math.atan2(lx - x, ly - y)                  # clockwise from +Y (the image centre)
    meta.append({'id': name, 'label': label, 'pos': [x, y, EYE], 'yaw': round(yaw, 3)})
    if only and name not in only.split(','):
        continue
    cam.location = (x, y, EYE)
    vs.exposure = float(os.environ.get('BR_EXPOSURE', 1.4)) + {'bedroom': 0.35}.get(name, 0.0)
    res = rb.run(engine='CYCLES', preset='preview', res=(Wd, Wd // 2), percent=100, samples=int(os.environ.get('BR_SAMPLES', 192)),
                 out=os.path.join(OUT, name + '_####'), format='JPEG', frames=str(sc.frame_current), device='GPU')
    sc.render.image_settings.quality = 82
    f = res['files'][0]; final = os.path.join(OUT, name + '.jpg')
    if os.path.exists(final):
        os.remove(final)
    os.replace(f, final)
    log.append(f"{name}: {res.get('sec_per_image')} s, {os.path.getsize(final)} bytes")
json.dump({'eye': EYE, 'spots': meta}, open(os.path.join(OUT, 'spots.json'), 'w'), indent=1)
if os.environ.get('BR_BLEND'):
    bpy.ops.wm.save_as_mainfile(filepath=os.environ['BR_BLEND'])
if os.environ.get('BR_LOG'):
    open(os.environ['BR_LOG'], 'w').write('\n'.join(log) + '\n')
