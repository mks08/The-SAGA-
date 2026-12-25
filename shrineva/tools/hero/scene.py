"""SHRINEVA 4th-floor study: parametric Blender scene.  usage:
   python3 scene.py <variant: A|EXIST|B> <view> <preview|final> [--night]
Local frame in geom.py (u east, v south, z up, feet).  Blender: X=u, Y=-v (north=+Y), Z=z (metres).
"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector
sys.path.insert(0, os.path.dirname(__file__))
import geom as G
import decor
import decor2
F = G.F
random.seed(11)

# ------------------------------------------------------------------ mesh builder
class Mesh:
    def __init__(self, name):
        self.name, self.v, self.f = name, [], []
    def box(self, u0, v0, z0, u1, v1, z1):
        x0, x1 = sorted((u0 * F, u1 * F)); y0, y1 = sorted((-v0 * F, -v1 * F)); a, b = sorted((z0 * F, z1 * F))
        i = len(self.v)
        self.v += [(x0, y0, a), (x1, y0, a), (x1, y1, a), (x0, y1, a), (x0, y0, b), (x1, y0, b), (x1, y1, b), (x0, y1, b)]
        self.f += [(i, i + 3, i + 2, i + 1), (i + 4, i + 5, i + 6, i + 7), (i, i + 1, i + 5, i + 4),
                   (i + 1, i + 2, i + 6, i + 5), (i + 2, i + 3, i + 7, i + 6), (i + 3, i, i + 4, i + 7)]
    def cyl(self, u, v, z0, z1, r, n=28, r2=None):
        r2 = r if r2 is None else r2
        i = len(self.v); cx, cy = u * F, -v * F
        for k in range(n):
            a = 2 * math.pi * k / n
            self.v.append((cx + r * F * math.cos(a), cy + r * F * math.sin(a), z0 * F))
        for k in range(n):
            a = 2 * math.pi * k / n
            self.v.append((cx + r2 * F * math.cos(a), cy + r2 * F * math.sin(a), z1 * F))
        for k in range(n):
            k2 = (k + 1) % n
            self.f.append((i + k, i + k2, i + n + k2, i + n + k))
        self.f.append(tuple(i + k for k in reversed(range(n))))
        self.f.append(tuple(i + n + k for k in range(n)))
    def prism(self, prof, u0, u1):
        """extrude a (v, z) profile polygon along u from u0 to u1"""
        x0, x1 = u0 * F, u1 * F; i = len(self.v); n = len(prof)
        for (v, z) in prof: self.v.append((x0, -v * F, z * F))
        for (v, z) in prof: self.v.append((x1, -v * F, z * F))
        self.f.append(tuple(i + k for k in reversed(range(n)))); self.f.append(tuple(i + n + k for k in range(n)))
        for k in range(n):
            k2 = (k + 1) % n
            self.f.append((i + k, i + k2, i + n + k2, i + n + k))
    def sph(self, u, v, z, r, seg=10, rings=7, sx=1.0, sz=0.8):
        i = len(self.v); cx, cy, cz = u * F, -v * F, z * F
        for rg in range(rings + 1):
            ph = math.pi * rg / rings
            for s in range(seg):
                th = 2 * math.pi * s / seg
                self.v.append((cx + r * F * sx * math.sin(ph) * math.cos(th), cy + r * F * sx * math.sin(ph) * math.sin(th), cz + r * F * sz * math.cos(ph)))
        for rg in range(rings):
            for s in range(seg):
                a = i + rg * seg + s; b = i + rg * seg + (s + 1) % seg
                self.f.append((a, b, b + seg, a + seg))
    def build(self, mat, smooth=False):
        me = bpy.data.meshes.new(self.name); me.from_pydata(self.v, [], self.f); me.update()
        ob = bpy.data.objects.new(self.name, me); bpy.context.scene.collection.objects.link(ob)
        for p in me.polygons: p.use_smooth = smooth
        if mat: ob.data.materials.append(mat)
        return ob

MESH = {}
def M(name):
    if name not in MESH: MESH[name] = Mesh(name)
    return MESH[name]

# ------------------------------------------------------------------ materials
def _mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    return m, nt, out
def _n(nt, t, **kw):
    n = nt.nodes.new(t)
    for k, v in kw.items():
        try: setattr(n, k, v)
        except Exception: pass
    return n
def L(nt, a, b): nt.links.new(a, b)

def principled(name, col, rough=0.5, metal=0.0, **inputs):
    m, nt, out = _mat(name)
    b = _n(nt, 'ShaderNodeBsdfPrincipled')
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for k, v in inputs.items():
        if k in b.inputs:
            b.inputs[k].default_value = v if not isinstance(v, tuple) else (*v, 1)
    L(nt, b.outputs[0], out.inputs[0]); return m

def noisy(name, c1, c2, rough=0.8, scale=6.0, bump=0.0, metal=0.0):
    m, nt, out = _mat(name)
    tc = _n(nt, 'ShaderNodeTexCoord'); nz = _n(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 8
    ramp = _n(nt, 'ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (*c1, 1); ramp.color_ramp.elements[1].color = (*c2, 1)
    b = _n(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    L(nt, tc.outputs['Object'], nz.inputs['Vector']); L(nt, nz.outputs['Fac'], ramp.inputs['Fac']); L(nt, ramp.outputs['Color'], b.inputs['Base Color'])
    if bump > 0:
        bp = _n(nt, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = 0.01
        L(nt, nz.outputs['Fac'], bp.inputs['Height']); L(nt, bp.outputs['Normal'], b.inputs['Normal'])
    L(nt, b.outputs[0], out.inputs[0]); return m

def stone(name, c1, c2, panel_w=0.61, panel_h=0.30, joint=(0.42, 0.36, 0.28), rough=0.75):
    """cream cladding with 2ft x 1ft panel joints on every orientation"""
    m, nt, out = _mat(name)
    tc = _n(nt, 'ShaderNodeTexCoord')
    def lines(axis, period):
        mp = _n(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 1)
        w = _n(nt, 'ShaderNodeTexWave', wave_type='BANDS', bands_direction=axis, wave_profile='SAW')
        w.inputs['Scale'].default_value = 1.0 / period / 2.0 if period else 1; w.inputs['Distortion'].default_value = 0
        L(nt, tc.outputs['Object'], w.inputs['Vector'])
        r = _n(nt, 'ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'
        r.color_ramp.elements[0].position = 0.0; r.color_ramp.elements[0].color = (0, 0, 0, 1)
        e = r.color_ramp.elements.new(0.985); e.color = (1, 1, 1, 1)
        L(nt, w.outputs['Fac'], r.inputs['Fac']); return r.outputs['Color']
    lz = lines('Z', panel_h * 2); lx = lines('X', panel_w * 2); ly = lines('Y', panel_w * 2)
    mx = _n(nt, 'ShaderNodeVectorMath', operation='MAXIMUM')
    L(nt, lx, mx.inputs[0]); L(nt, ly, mx.inputs[1])
    mx2 = _n(nt, 'ShaderNodeVectorMath', operation='MAXIMUM'); L(nt, mx.outputs[0], mx2.inputs[0]); L(nt, lz, mx2.inputs[1])
    sep = _n(nt, 'ShaderNodeSeparateColor'); L(nt, mx2.outputs[0], sep.inputs[0])
    nz = _n(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5; nz.inputs['Detail'].default_value = 6
    L(nt, tc.outputs['Object'], nz.inputs['Vector'])
    r2 = _n(nt, 'ShaderNodeValToRGB'); r2.color_ramp.elements[0].color = (*c1, 1); r2.color_ramp.elements[1].color = (*c2, 1)
    L(nt, nz.outputs['Fac'], r2.inputs['Fac'])
    mix = _n(nt, 'ShaderNodeMix', data_type='RGBA'); mix.inputs['B'].default_value = (*joint, 1)
    L(nt, sep.outputs[0], mix.inputs['Factor']); L(nt, r2.outputs['Color'], mix.inputs['A'])
    b = _n(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = rough
    L(nt, mix.outputs['Result'], b.inputs['Base Color'])
    bp = _n(nt, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.6; bp.inputs['Distance'].default_value = 0.004
    inv = _n(nt, 'ShaderNodeMath', operation='SUBTRACT'); inv.inputs[0].default_value = 1.0; L(nt, sep.outputs[0], inv.inputs[1])
    L(nt, inv.outputs[0], bp.inputs['Height']); L(nt, bp.outputs['Normal'], b.inputs['Normal'])
    L(nt, b.outputs[0], out.inputs[0]); return m

def wood(name, c1=(0.22, 0.11, 0.05), c2=(0.10, 0.05, 0.025), rough=0.42, grain_axis='Z', scale=40):
    m, nt, out = _mat(name)
    tc = _n(nt, 'ShaderNodeTexCoord')
    w = _n(nt, 'ShaderNodeTexWave', wave_type='BANDS', bands_direction='X', wave_profile='SIN')
    w.inputs['Scale'].default_value = scale * 0.2; w.inputs['Distortion'].default_value = 6; w.inputs['Detail'].default_value = 3; w.inputs['Detail Scale'].default_value = 4
    L(nt, tc.outputs['Object'], w.inputs['Vector'])
    r = _n(nt, 'ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*c2, 1); r.color_ramp.elements[1].color = (*c1, 1)
    L(nt, w.outputs['Fac'], r.inputs['Fac'])
    b = _n(nt, 'ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = rough
    L(nt, r.outputs['Color'], b.inputs['Base Color']); L(nt, b.outputs[0], out.inputs[0]); return m

def glass(name, tint=(0.80, 0.93, 0.95), rough=0.02):
    m, nt, out = _mat(name)
    g = _n(nt, 'ShaderNodeBsdfGlass'); g.inputs['Color'].default_value = (*tint, 1); g.inputs['Roughness'].default_value = rough; g.inputs['IOR'].default_value = 1.45
    t = _n(nt, 'ShaderNodeBsdfTransparent'); t.inputs['Color'].default_value = (*tint, 1)
    lp = _n(nt, 'ShaderNodeLightPath'); mx = _n(nt, 'ShaderNodeMixShader')
    L(nt, lp.outputs['Is Shadow Ray'], mx.inputs['Fac']); L(nt, g.outputs[0], mx.inputs[1]); L(nt, t.outputs[0], mx.inputs[2])
    L(nt, mx.outputs[0], out.inputs[0]); return m

def emissive(name, col, strength):
    m, nt, out = _mat(name)
    e = _n(nt, 'ShaderNodeEmission'); e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = strength
    L(nt, e.outputs[0], out.inputs[0]); return m

def jali(name):
    """bronze screen with a flowing 'Ganga wave' perforation (transparent where perforated)"""
    m, nt, out = _mat(name)
    tc = _n(nt, 'ShaderNodeTexCoord')
    w = _n(nt, 'ShaderNodeTexWave', wave_type='BANDS', bands_direction='Z', wave_profile='SIN')
    w.inputs['Scale'].default_value = 3.4; w.inputs['Distortion'].default_value = 5.0; w.inputs['Detail'].default_value = 1; w.inputs['Detail Scale'].default_value = 1.2
    L(nt, tc.outputs['Object'], w.inputs['Vector'])
    gt = _n(nt, 'ShaderNodeMath', operation='GREATER_THAN'); gt.inputs[1].default_value = 0.52; L(nt, w.outputs['Fac'], gt.inputs[0])
    br = _n(nt, 'ShaderNodeBsdfPrincipled'); br.inputs['Base Color'].default_value = (0.45, 0.27, 0.10, 1); br.inputs['Metallic'].default_value = 1.0; br.inputs['Roughness'].default_value = 0.32
    tr = _n(nt, 'ShaderNodeBsdfTransparent'); mx = _n(nt, 'ShaderNodeMixShader')
    L(nt, gt.outputs[0], mx.inputs['Fac']); L(nt, tr.outputs[0], mx.inputs[1]); L(nt, br.outputs[0], mx.inputs[2])
    L(nt, mx.outputs[0], out.inputs[0]); return m

def goldjali(name):
    m, nt, out = _mat(name)
    tc = _n(nt, 'ShaderNodeTexCoord')
    ck = _n(nt, 'ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = 13.0
    L(nt, tc.outputs['Object'], ck.inputs['Vector'])
    gd = _n(nt, 'ShaderNodeBsdfPrincipled'); gd.inputs['Base Color'].default_value = (0.78, 0.50, 0.16, 1); gd.inputs['Metallic'].default_value = 1.0; gd.inputs['Roughness'].default_value = 0.30
    dk = _n(nt, 'ShaderNodeBsdfPrincipled'); dk.inputs['Base Color'].default_value = (0.05, 0.03, 0.012, 1); dk.inputs['Roughness'].default_value = 0.6
    mx = _n(nt, 'ShaderNodeMixShader'); L(nt, ck.outputs['Fac'], mx.inputs['Fac']); L(nt, gd.outputs[0], mx.inputs[1]); L(nt, dk.outputs[0], mx.inputs[2])
    L(nt, mx.outputs[0], out.inputs[0]); return m

def build_materials(night):
    mt = {}
    mt['stone'] = stone('stone', (0.84, 0.74, 0.58), (0.78, 0.67, 0.50))
    mt['plaster'] = noisy('plaster', (0.84, 0.78, 0.66), (0.78, 0.71, 0.60), rough=0.9, scale=3.0, bump=0.1)
    mt['neigh'] = noisy('neigh', (0.46, 0.27, 0.19), (0.56, 0.34, 0.24), rough=0.95, scale=5.0, bump=0.2)
    mt['neigh2'] = noisy('neigh2', (0.82, 0.72, 0.66), (0.72, 0.60, 0.54), rough=0.95, scale=4.0, bump=0.15)
    mt['basalt'] = principled('basalt', (0.045, 0.045, 0.05), 0.38)
    mt['walnut'] = wood('walnut')
    mt['brass'] = principled('brass', (0.80, 0.60, 0.22), 0.22, 1.0)
    mt['bronze'] = principled('bronze', (0.20, 0.13, 0.07), 0.38, 1.0)
    mt['steel'] = principled('steel', (0.03, 0.03, 0.035), 0.5, 0.6)
    mt['jali'] = jali('jali')
    mt['goldjali'] = goldjali('goldjali')
    mt['glass'] = glass('glass')
    mt['concrete_new'] = noisy('concrete_new', (0.66, 0.65, 0.62), (0.57, 0.56, 0.53), rough=0.95, scale=9.0, bump=0.15)
    mt['brick'] = noisy('brick', (0.43, 0.22, 0.15), (0.55, 0.30, 0.20), rough=0.95, scale=30.0, bump=0.4)
    mt['brick_new'] = noisy('brick_new', (0.55, 0.28, 0.19), (0.66, 0.36, 0.24), rough=0.95, scale=30.0, bump=0.4)
    mt['concrete'] = noisy('concrete', (0.45, 0.45, 0.43), (0.36, 0.36, 0.34), rough=0.95, scale=8.0, bump=0.2)
    mt['asphalt'] = noisy('asphalt', (0.055, 0.055, 0.06), (0.09, 0.09, 0.095), rough=0.92, scale=60.0, bump=0.3)
    mt['pave'] = noisy('pave', (0.62, 0.55, 0.45), (0.52, 0.46, 0.38), rough=0.85, scale=40.0, bump=0.1)
    mt['terrace'] = noisy('terrace', (0.70, 0.62, 0.50), (0.60, 0.52, 0.42), rough=0.7, scale=30.0, bump=0.05)
    mt['timberfl'] = wood('timberfl', (0.36, 0.20, 0.10), (0.24, 0.12, 0.06), 0.5, scale=25)
    mt['grass'] = noisy('grass', (0.12, 0.22, 0.05), (0.25, 0.36, 0.08), rough=0.95, scale=50.0, bump=0.2)
    mt['leaf'] = noisy('leaf', (0.05, 0.16, 0.04), (0.20, 0.36, 0.07), rough=0.65, scale=14.0)
    mt['leaf2'] = noisy('leaf2', (0.07, 0.20, 0.06), (0.30, 0.42, 0.10), rough=0.65, scale=18.0)
    mt['tank'] = principled('tank', (0.06, 0.07, 0.08), 0.45)
    mt['fabric'] = principled('fabric', (0.86, 0.80, 0.66), 0.95)
    mt['fabric2'] = principled('fabric2', (0.33, 0.20, 0.13), 0.9)
    mt['sofa'] = principled('sofa', (0.30, 0.27, 0.23), 0.95)
    mt['white'] = principled('white', (0.82, 0.80, 0.76), 0.6)
    mt['dirt'] = noisy('dirt', (0.32, 0.26, 0.18), (0.42, 0.34, 0.24), rough=1.0, scale=20.0, bump=0.3)
    mt['wall_far'] = noisy('wall_far', (0.66, 0.58, 0.50), (0.78, 0.70, 0.60), rough=0.95, scale=3.0)
    mt['sign'] = principled('sign', (0.03, 0.03, 0.03), 0.4)
    mt['emit_warm'] = emissive('emit_warm', (1.0, 0.62, 0.30), 18.0 if night else 3.0)
    mt['emit_led'] = emissive('emit_led', (1.0, 0.72, 0.38), 40.0 if night else 4.0)
    mt['emit_cool'] = emissive('emit_cool', (0.85, 0.92, 1.0), 8.0 if night else 1.0)
    mt['lamp'] = emissive('lamp', (1.0, 0.78, 0.5), 60.0 if night else 2.0)
    mt['velvet_rust'] = principled('velvet_rust', (0.40, 0.15, 0.07), 0.85)
    mt['velvet_olive'] = principled('velvet_olive', (0.16, 0.19, 0.08), 0.85)
    mt['velvet_teal'] = principled('velvet_teal', (0.06, 0.19, 0.20), 0.85)
    mt['boucle'] = principled('boucle', (0.86, 0.82, 0.72), 0.97)
    mt['leather'] = principled('leather', (0.26, 0.13, 0.06), 0.45)
    mt['mustard'] = principled('mustard', (0.52, 0.36, 0.12), 0.85)
    mt['marble'] = noisy('marble', (0.90, 0.89, 0.86), (0.78, 0.77, 0.75), rough=0.15, scale=3.5, bump=0.0)
    mt['ceramic'] = principled('ceramic', (0.90, 0.89, 0.85), 0.2)
    mt['planter'] = principled('planter', (0.07, 0.07, 0.075), 0.55)
    mt['rug'] = noisy('rug', (0.72, 0.64, 0.50), (0.64, 0.56, 0.43), rough=1.0, scale=60.0, bump=0.3)
    mt['rug_b'] = noisy('rug_b', (0.45, 0.30, 0.18), (0.38, 0.24, 0.14), rough=1.0, scale=60.0, bump=0.3)
    mt['bottle'] = principled('bottle', (0.18, 0.10, 0.03), 0.12)
    return mt

# ------------------------------------------------------------------ helpers for common compound shapes
def slab_boxes(m, z_top, t=0.5, front=-5.0):
    m.box(0, front, z_top - t, G.W, G.RECESS_V0, z_top)
    m.box(0, G.RECESS_V0, z_top - t, G.RECESS_U0, G.RECESS_V1, z_top)
    m.box(0, G.RECESS_V1, z_top - t, G.W, G.L, z_top)

def fascia(m, z_top, h=1.3, front=-5.0):
    # sandstone fascia on slab edges
    m.box(0, front, z_top - h, G.W, front + 0.35, z_top)
    m.box(G.W - 0.35, front, z_top - h, G.W, G.RECESS_V0, z_top)
    m.box(0, front, z_top - h, 0.35, G.L, z_top)
    m.box(G.RECESS_U0 - 0.35, G.RECESS_V0, z_top - h, G.RECESS_U0, G.RECESS_V1, z_top)
    m.box(G.W - 0.35, G.RECESS_V1, z_top - h, G.W, G.L, z_top)
    m.box(0, G.L - 0.35, z_top - h, G.W, G.L, z_top)

def shrub_line(m, pts, z, n_per_ft=0.7, r=0.9):
    for (u0, v0, u1, v1) in pts:
        d = math.hypot(u1 - u0, v1 - v0); n = max(2, int(d * n_per_ft))
        for k in range(n):
            t = (k + random.random() * 0.8) / n
            u, v = u0 + (u1 - u0) * t, v0 + (v1 - v0) * t
            rr = r * (0.7 + random.random() * 0.6)
            m.cyl(u, v, z + 0.2, z + 0.2 + rr * 1.6, rr, n=8, r2=rr * 0.6)

SKIP_TREES = False
def tree(u, v, h=26, r=9, trunk=0.9):
    if SKIP_TREES: return
    M('trunk').cyl(u, v, 0, h * 0.55, trunk * 1.2, n=10, r2=trunk * 0.6)
    nm = 'canopy1' if random.random() < 0.5 else 'canopy2'
    for k in range(9):
        a = random.random() * 2 * math.pi; d = r * 0.55 * random.random()
        rr = r * (0.42 + 0.3 * random.random())
        M(nm).sph(u + d * math.cos(a), v + d * math.sin(a), h * (0.58 + 0.2 * random.random()) + (random.random() - 0.3) * r * 0.5, rr * 1.15, seg=9, rings=6)

def table(m_top, m_leg, kind, u, v, z, seats, m_chair):
    if kind == 'T4': w, d = 3.0, 3.0
    elif kind == 'T2': w, d = 2.0, 2.5
    elif kind == 'LONG': w, d = 10.0, 3.0
    elif kind == 'EXEC': w, d = 7.0, 3.5
    else: w, d = 0, 0
    if kind in ('T4', 'T2', 'LONG', 'EXEC'):
        m_top.box(u - w / 2, v - d / 2, z + 2.3, u + w / 2, v + d / 2, z + 2.45)
        for du in (-1, 1):
            for dv in (-1, 1):
                m_leg.box(u + du * (w / 2 - 0.2) - 0.07, v + dv * (d / 2 - 0.2) - 0.07, z, u + du * (w / 2 - 0.2) + 0.07, v + dv * (d / 2 - 0.2) + 0.07, z + 2.3)
        # chairs
        pos = []
        if kind == 'T4': pos = [(-0.8, -d / 2 - 0.7, 0), (0.8, -d / 2 - 0.7, 0), (-0.8, d / 2 + 0.7, 1), (0.8, d / 2 + 0.7, 1)]
        elif kind == 'T2': pos = [(0, -d / 2 - 0.7, 0), (0, d / 2 + 0.7, 1)]
        elif kind == 'LONG': pos = [(-4 + 2 * i, s * (d / 2 + 0.7), 0 if s < 0 else 1) for i in range(5) for s in (-1, 1)]
        elif kind == 'EXEC': pos = [(-2.2 + 1.45 * i, s * (d / 2 + 0.8), 0 if s < 0 else 1) for i in range(4) for s in (-1, 1)]
        for (du, dv, back) in pos:
            cu, cv = u + du, v + dv
            m_chair.box(cu - 0.7, cv - 0.7, z + 1.35, cu + 0.7, cv + 0.7, z + 1.55)
            m_leg.box(cu - 0.65, cv - 0.65, z, cu - 0.55, cv - 0.55, z + 1.35); m_leg.box(cu + 0.55, cv + 0.55, z, cu + 0.65, cv + 0.65, z + 1.35)
            m_leg.box(cu - 0.65, cv + 0.55, z, cu - 0.55, cv + 0.65, z + 1.35); m_leg.box(cu + 0.55, cv - 0.65, z, cu + 0.65, cv - 0.55, z + 1.35)
            by = cv + (0.62 if back == 0 else -0.62) * (-1 if back == 0 else -1) if False else (cv - 0.62 if back == 0 else cv + 0.62)
            m_chair.box(cu - 0.7, by - 0.08, z + 1.55, cu + 0.7, by + 0.08, z + 2.7)
    elif kind == 'SOFA':
        # lounge group: sofa + two armchairs + low table
        m_top.box(u - 1.6, v - 0.9, z + 1.1, u + 1.6, v + 0.9, z + 1.25)
        m_chair.box(u - 3.0, v - 1.1, z + 0.0 + 0.3, u - 0.2, v + 1.1, z + 1.5); m_chair.box(u - 3.0, v + 1.0, z + 1.5, u - 0.2, v + 1.3, z + 2.6)
        m_chair.box(u + 0.2, v - 1.1, z + 0.3, u + 3.0, v + 1.1, z + 1.5); m_chair.box(u + 0.2, v - 1.3, z + 1.5, u + 3.0, v - 1.0, z + 2.6)
        m_leg.box(u - 1.6, v - 0.9, z, u - 1.5, v - 0.8, z + 1.1); m_leg.box(u + 1.5, v + 0.8, z, u + 1.6, v + 0.9, z + 1.1)

def umbrella(u, v, z, r=4.5):
    M('fabric').cyl(u, v, z + 7.0, z + 8.0, r, n=16, r2=0.15)
    M('steel').cyl(u, v, z, z + 8.0, 0.08, n=6)


def core_arrival(ZR, ZC, c, cab_open):
    """Variant I: lift lobby + west archway + lift doors carved into the core (the core is otherwise a solid stone block)."""
    lu0, lu1, lv0, lv1 = 24.5, 35.75, 34.2, 39.9
    S = M('stone'); zt = ZC; zf = ZR + 0.12
    S.box(c['u0'], lv1, ZR, c['u1'], c['v1'], zt)                                   # stair block
    S.box(lu1, lv0, ZR, c['u1'], lv1, zt)                                           # lobby east wall
    S.box(c['u0'], lv0, ZR, lu0, 35.2, zt); S.box(c['u0'], 39.2, ZR, lu0, lv1, zt); S.box(c['u0'], 35.2, ZR + 8.2, lu0, 39.2, zt)   # west wall with archway
    cu0, cu1, cv0 = 29.9, 35.5, 28.95
    if not cab_open:
        S.box(c['u0'], c['v0'] - 0.2, ZR, c['u1'], lv0, zt)
    else:
        S.box(c['u0'], c['v0'] - 0.2, ZR, cu0, lv0, zt); S.box(cu1, c['v0'] - 0.2, ZR, c['u1'], lv0, zt)
        S.box(cu0, c['v0'] - 0.2, ZR, cu1, cv0, zt); S.box(cu0, cv0, ZR + 8.0, cu1, lv0, zt)
        # lift cab: marble floor, walnut back wall, steel sides, brass rail, lit ceiling, open doors
        M('marble').box(cu0, cv0, ZR, cu1, lv0, zf)
        M('walnut').box(cu0, cv0, zf, cu1, cv0 + 0.1, ZR + 7.6)
        M('plaster').box(cu0, cv0, zf, cu0 + 0.1, lv0, ZR + 7.6); M('plaster').box(cu1 - 0.1, cv0, zf, cu1, lv0, ZR + 7.6)
        M('brass').box(cu0 + 0.1, cv0 + 0.1, ZR + 3.0, cu1 - 0.1, cv0 + 0.25, ZR + 3.15)
        M('white').box(cu0, cv0, ZR + 7.6, cu1, lv0, ZR + 7.7); M('emit_warm').box(cu0 + 0.5, cv0 + 0.5, ZR + 7.56, cu1 - 0.5, lv0 - 0.5, ZR + 7.6)
        M('steel').box(cu1 - 0.45, lv0 - 0.15, ZR + 3.0, cu1 - 0.1, lv0 - 0.1, ZR + 5.0)
        for k in range(6): M('brass').cyl(cu1 - 0.275, lv0 - 0.17, ZR + 3.3 + k * 0.28, ZR + 3.34 + k * 0.28, 0.07, n=8)
    # lift doors (lobby face v = 34.2)
    if cab_open:
        M('steel').box(cu0, lv0 - 0.25, ZR, 30.7, lv0, ZR + 7.3); M('steel').box(34.7, lv0 - 0.25, ZR, cu1, lv0, ZR + 7.3); M('steel').box(cu0, lv0 - 0.25, ZR + 7.3, cu1, lv0, ZR + 8.0)
    else:
        M('steel').box(30.7, lv0 - 0.14, zf, 32.65, lv0, ZR + 7.3); M('steel').box(32.75, lv0 - 0.14, zf, 34.7, lv0, ZR + 7.3)
    M('brass').box(30.5, lv0 - 0.2, zf, 30.7, lv0 - 0.1, ZR + 7.5); M('brass').box(34.7, lv0 - 0.2, zf, 34.9, lv0 - 0.1, ZR + 7.5); M('brass').box(30.5, lv0 - 0.2, ZR + 7.3, 34.9, lv0 - 0.1, ZR + 7.5)
    M('brass').box(35.1, lv0 - 0.1, ZR + 3.6, 35.4, lv0 - 0.05, ZR + 4.4)                                                     # call plate
    # lobby finishes
    M('marble').box(lu0, lv0, ZR, lu1, lv1, zf)
    for k in range(20):                                                                                                      # fluted walnut feature wall on the stair block
        M('walnut').box(25.6 + k * 0.5, lv1 - 0.18, zf, 25.6 + k * 0.5 + 0.3, lv1, ZR + 7.6)
    M('emit_warm').box(25.4, lv1 - 0.22, ZR + 7.62, 35.6, lv1 - 0.1, ZR + 7.72)
    M('brass').box(25.4, lv1 - 0.22, zf, 35.6, lv1 - 0.1, zf + 0.12)
    M('white').box(lu0, lv0, ZC - 0.64, lu1, lv1, ZC - 0.55); M('emit_warm').box(lu0 + 0.4, 36.6, ZC - 0.67, lu1 - 0.4, 37.0, ZC - 0.64)
    M('brass').box(24.45, 35.1, zf, 24.55, 35.2, ZR + 8.2); M('brass').box(24.45, 39.2, zf, 24.55, 39.3, ZR + 8.2); M('brass').box(24.45, 35.1, ZR + 8.1, 24.55, 39.3, ZR + 8.25)
    M('walnut').box(lu1 - 0.15, 35.2, zf, lu1, 38.9, ZR + 7.4)
    decor.planter(M, 35.0, 39.0, 1.1, 1.8, True, zf)
    M('emit_warm').box(lu1 - 0.2, 35.2, ZR + 7.5, lu1, 38.9, ZR + 7.62)

def temp_stair(zb, zd):
    """Temporary steel stair, terrace (zb) -> executive deck (zd), along the front face of the core. Straight run, 2 flights + landing."""
    T = G.TSTAIR; g = G.tstair_geometry()
    u0, u1 = T['u0'], T['u1']; n, n1, t, vtop = T['risers'], T['lower'], T['tread'], T['vtop']
    r = (zd - zb) / n; vb, vL0, vL1 = g['vb'], g['vL0'], g['vL1']
    st, tr, gl = M('steel'), M('timberfl'), M('glass')
    zL = zb + n1 * r
    # treads + risers, lower flight (1..n1-1), upper flight (n1+1..n-1)
    for k in range(1, n):
        if k == n1: continue
        vs = vb + (k - 1) * t if k < n1 else vL1 + (k - n1 - 1) * t
        zt = zb + k * r
        tr.box(u0 + 0.15, vs - 0.03, zt - 0.13, u1 - 0.15, vs + t + 0.03, zt)
        st.box(u0 + 0.15, vs, zt - r, u1 - 0.15, vs + 0.05, zt - 0.13)
    st.box(u0 + 0.15, vL0, zL - r, u1 - 0.15, vL0 + 0.05, zL - 0.13)           # riser 9 at the landing
    st.box(u0 + 0.15, vL1, zL, u1 - 0.15, vL1 + 0.05, zL + r - 0.13)            # riser 10 (landing to first upper tread)
    # landing slab + frame + posts
    tr.box(u0 + 0.15, vL0, zL - 0.13, u1 - 0.15, vL1, zL)
    st.box(u0, vL0, zL - 0.7, u1, vL1, zL - 0.13)
    for (pu, pv) in ((u0 + 0.1, vL0 + 0.1), (u1 - 0.35, vL0 + 0.1), (u0 + 0.1, vL1 - 0.35), (u1 - 0.35, vL1 - 0.35)):
        st.box(pu, pv, zb, pu + 0.25, pv + 0.25, zL - 0.7)
    # stringers + glass guards + handrails (both sides) -- sloped profiles extruded along u
    def flight(va, za, vz, zz):               # nosing line from (va, za) to (vz, zz)
        for (a, b) in ((u0, u0 + 0.15), (u1 - 0.15, u1)):
            st.prism([(va, max(zb, za - 0.12 - 0.05)), (va, za - 0.12), (vz, zz - 0.12), (vz, zz - 0.12 - 0.75)], a, b)
        for (a, b) in ((u0 + 0.02, u0 + 0.08), (u1 - 0.08, u1 - 0.02)):
            gl.prism([(va, za + 0.15), (vz, zz + 0.15), (vz, zz + 3.0), (va, za + 3.0)], a, b)
        for (a, b) in ((u0 - 0.03, u0 + 0.13), (u1 - 0.13, u1 + 0.03)):
            st.prism([(va, za + 3.0), (vz, zz + 3.0), (vz, zz + 3.12), (va, za + 3.12)], a, b)
            st.box(a, va - 0.08, za, b, va + 0.08, za + 3.1)
            st.box(a, vz - 0.08, zz, b, vz + 0.08, zz + 3.1)
    flight(vb, zb + r, vL0, zL)
    flight(vL1, zL + r, vtop, zd)
    for (a, b) in ((u0 + 0.02, u0 + 0.08), (u1 - 0.08, u1 - 0.02)):              # landing guards
        gl.box(a, vL0, zL + 0.15, b, vL1, zL + 3.0)
    for (a, b) in ((u0 - 0.03, u0 + 0.13), (u1 - 0.13, u1 + 0.03)):
        st.box(a, vL0, zL + 3.0, b, vL1, zL + 3.12)

# ------------------------------------------------------------------ bare structure (no finishes) -----------------
def build_bare(stage):
    """stage 0 = frame as it stands today; 1 = + new columns & core extension; 2 = + beams; 3 = + roof slab/deck (core ends flush under it) + temporary deck stair"""
    ZR = G.Z_ROOF; ZC = G.Z_DECK
    old = M('concrete'); new = M('concrete_new'); brick = M('brick'); bricknew = M('brick_new'); bar = M('steel')
    levels = [G.Z_L1, G.Z_L2, G.Z_L3, ZR]
    cols = []
    for gi, v in enumerate(G.GRIDS_V):
        cols.append((2.0, v))
        if gi in (0, 6): cols.append((24.0, v))
        if gi in (0, 2, 4, 6): cols.append((36.0, v))
    zs = [0.0] + levels
    for (u, v) in cols:
        for k in range(4):
            old.box(u - 0.65, v - 0.8, zs[k], u + 0.65, v + 0.8, zs[k + 1] - 0.5)
    for z in levels:
        slab_boxes(old, z)
        old.box(0, -5.0, z - 2.1, G.W, -4.1, z - 0.5)                         # front edge beam (the projecting cantilever)
        for v in G.GRIDS_V:
            u1 = G.RECESS_U0 if G.RECESS_V0 < v < G.RECESS_V1 else G.W
            old.box(0, v - 0.5, z - 2.1, u1, v + 0.5, z - 0.5)
        for u in (2.0, 36.0):
            old.box(u - 0.5, 0, z - 2.1, u + 0.5, G.GRIDS_V[-1], z - 0.5)
        old.box(23.5, 0, z - 2.1, 24.5, G.GRIDS_V[-1], z - 0.5)
        old.box(12.5, 0, z - 1.7, 13.3, G.GRIDS_V[-1], z - 0.5)
        old.box(0, G.L - 1.0, z - 2.1, G.W, G.L, z - 0.5)
    # core (brickwork + RCC walls) from the stilt up to the roof slab
    c = G.CORE; cw = 0.75
    for b in ((c['u0'], c['v0'] + cw, c['u0'] + cw, c['v1'] - cw), (c['u1'] - cw, c['v0'] + cw, c['u1'], c['v1'] - cw), (c['u0'], c['v0'], c['u1'], c['v0'] + cw), (c['u0'], c['v1'] - cw, c['u1'], c['v1'])):
        brick.box(b[0], b[1], 0, b[2], b[3], ZR)
    brick.box(G.LIFT['u0'] - 0.4, 34.0, 0, G.LIFT['u1'] + 0.4, 34.75, ZR); brick.box(G.SERV['u0'] - 0.4, 34.0, 0, G.SERV['u1'] + 0.4, 34.75, ZR)
    # stair flights and landings in the core (schematic, stilt to roof)
    for fl in range(4):
        z0 = fl * 11.5 if fl else 0
    # existing roof-level column stubs (cast ~4.5 ft, curing-wrapped) with starter bars standing a further ~5 ft, as seen in the Nov-2026 roof photos
    STUB, BARS = 4.5, 5.0
    for (u, v) in cols:
        old.box(u - 0.65, v - 0.8, ZR, u + 0.65, v + 0.8, ZR + STUB)
        if stage == 0 or v < G.CAST_V0 + 0.5:
            for du in (-0.5, -0.17, 0.17, 0.5):
                for dv in (-0.65, 0.0, 0.65):
                    bar.box(u + du - 0.03, v + dv - 0.03, ZR + STUB, u + du + 0.03, v + dv + 0.03, ZR + STUB + BARS)
            bar.box(u - 0.6, v - 0.75, ZR + STUB + 1.2, u + 0.6, v + 0.75, ZR + STUB + 1.28)
    if stage == 0: return
    # ---- new cast (lighter concrete) ----
    for (u, v) in cols:
        if v >= G.CAST_V0 + 0.5:
            new.box(u - 0.65, v - 0.8, ZR + STUB, u + 0.65, v + 0.8, ZC - 0.5)
    ZT = ZC + 0.04 if stage < 3 else ZC - 0.25          # from stage 3 the core ends under the deck slab (no hood, no mumty above)
    bricknew.box(c['u0'], c['v0'] + cw, ZR - 0.04, c['u0'] + cw, c['v1'] - cw, ZT); bricknew.box(c['u1'] - cw, c['v0'] + cw, ZR - 0.04, c['u1'], c['v1'] - cw, ZT)
    bricknew.box(c['u0'], c['v0'], ZR - 0.04, c['u1'], c['v0'] + cw, ZT); bricknew.box(c['u0'], c['v1'] - cw, ZR - 0.04, c['u1'], c['v1'], ZT)
    bricknew.box(G.LIFT['u0'] - 0.4, 34.0, ZR, G.LIFT['u1'] + 0.4, 34.75, ZC if stage < 3 else ZC - 0.25)
    if stage == 1: return
    zb = ZC
    for v in G.GRIDS_V[2:]:
        u1 = G.RECESS_U0 if v < G.RECESS_V1 else G.W - 0.9      # stop at the edge beams (no coplanar overlap at the outer faces)
        new.box(0.9, v - 0.5, zb - 2.1, u1, v + 0.5, zb - 0.5)
    new.box(0, G.CAST_V0 - 0.5, zb - 2.1, G.RECESS_U0, G.CAST_V0 + 0.5, zb - 0.5)
    for u in (2.0,):
        new.box(u - 0.5, G.GRIDS_V[2], zb - 2.1, u + 0.5, G.GRIDS_V[-1], zb - 0.5)
    new.box(35.5, G.RECESS_V1, zb - 2.1, 36.5, G.GRIDS_V[-1], zb - 0.5); new.box(23.5, 55.75, zb - 2.1, 24.5, G.GRIDS_V[-1], zb - 0.5)
    new.box(12.5, G.CAST_V0, zb - 1.7, 13.3, G.GRIDS_V[-1], zb - 0.5)
    new.box(0, G.L - 1.0, zb - 2.1, G.W, G.L, zb - 0.5); new.box(0, G.CAST_V0 + 0.5, zb - 2.1, 0.9, G.L - 1.0, zb - 0.5); new.box(G.W - 0.9, G.RECESS_V1, zb - 2.1, G.W, G.L - 1.0, zb - 0.5)
    if stage == 2: return
    new.box(0, G.CAST_V0, zb - 0.5, G.RECESS_U0, G.RECESS_V1, zb); new.box(0, G.RECESS_V1, zb - 0.5, G.W, G.L, zb)
    temp_stair(ZR, ZC)                                      # temporary steel stair, terrace -> deck


# ================================================================== BUILD
def build(variant, night):
    mt = build_materials(night)
    FINE = (variant in ('I', 'N'))    # 'I' = finished interiors; 'N' = the revised layout (glass cabins, lounges, daybeds) from layout2
    NEW = (variant == 'N')
    EMPTY = (variant == 'S')          # 'S' = finished shell with NO furniture, umbrellas, pergolas or loose planters
    ZR, ZD = G.Z_ROOF, G.Z_DECK
    # ---------------- ground / site  (front = north; the road lies at v < plot front)
    P = G.PLOT
    ry1 = P['v0'] - 8.0; ry0 = ry1 - 79.0          # 24 m road
    M('asphalt').box(-160, ry0, -0.6, 210, ry1, -0.05)
    M('pave').box(-160, ry1, -0.25, 210, P['v0'], 0.0)
    M('pave').box(-160, ry0 - 40, -0.25, 210, ry0, 0.0)
    M('grass').box(-160, ry0 - 70, -0.3, 210, ry0 - 40, -0.02) if False else None
    M('pave').box(P['u0'], P['v0'], -0.25, P['u1'], P['v1'], 0.0)             # open frontage: paved forecourt + stilt
    M('grass').box(-160, P['v0'], -0.3, P['u0'], 260, -0.02)                  # open green plot to the west
    M('dirt').box(P['u1'], P['v0'], -0.3, 210, 260, -0.02)
    M('dirt').box(P['u0'], P['v1'], -0.3, P['u1'], 260, -0.02)
    M('grass').box(-160, ry0 + 36.5, -0.04, 210, ry0 + 42.5, 0.5)             # median strip with shrubs
    M('white').box(-160, ry0 + 34.0, 0.0, 210, ry0 + 34.4, 0.5) if False else None
    for k in range(-5, 8):
        M('leaf').cyl(-130 + k * 28, ry0 + 39.5, 0.5, 3.2, 1.7, n=10, r2=1.0)
    for k in range(14):   # lane marking dashes either side of the median
        M('white').box(-150 + k * 26, ry0 + 20.0, -0.04, -138 + k * 26, ry0 + 20.4, -0.02)
        M('white').box(-150 + k * 26, ry0 + 59.0, -0.04, -138 + k * 26, ry0 + 59.4, -0.02)
    M('grass').box(-40000, -40000, -2.0, 40000, 40000, -0.7)
    for k in range(26):
        a = k * 0.25 + 0.3; rad = 520 + 90 * ((k * 7) % 5)
        tree(60 + rad * math.cos(a) * 1.0, 40 + rad * math.sin(a), 70, 28)
    # east neighbour: balconied G+3 (as in the road-side site photo), set against the east boundary
    EU0 = P['u1'] + 3.0
    M('neigh').box(EU0, 0, 0, EU0 + 52, 62, 44.5)
    for fl in range(4):
        z = fl * 10.2
        M('concrete').box(EU0, -1.5, z + 9.5, EU0 + 52, 62, z + 10.2)
        for vv in (3, 13, 23, 33, 43, 53):
            M('glass').box(EU0 - 0.05, vv, z + 2.3, EU0, vv + 4, z + 8)
            M('concrete').box(EU0 - 3.2, vv - 0.5, z + 9.5, EU0, vv + 5, z + 10.2)
            if fl < 3: M('steel').box(EU0 - 3.2, vv - 0.5, z + 10.2, EU0 - 3.1, vv + 5, z + 13.3)
    for fl in range(4):
        z = fl * 10.2
        for k in range(5):
            uu = EU0 + 3 + k * 10
            M('glass').box(uu, -0.1, z + 2.3, uu + 5, -0.05, z + 8)
            M('concrete').box(uu - 0.5, -3.5, z + 9.5, uu + 5.5, 0, z + 10.2)
            if fl < 3: M('steel').box(uu - 0.5, -3.5, z + 10.2, uu + 5.5, -3.4, z + 13.2)
    M('neigh2').box(EU0, 66, 0, EU0 + 52, 150, 24)
    # west: low houses beyond the open plot
    M('neigh2').box(-125, 10, 0, -88, 52, 22); M('neigh').box(-125, 70, 0, -92, 108, 20)
    # far side of the road: low-rise shops
    far = M('neigh2')
    x = -150
    heights = [24, 33, 24, 33, 24, 24, 33, 24, 33]
    for k in range(9):
        far.box(x, ry0 - 90, 0, x + 38, ry0 - 50, heights[k]); x += 40
    for k in range(9):
        M('concrete').box(-150 + k * 40, ry0 - 50.5, heights[k] - 1, -150 + k * 40 + 38, ry0 - 49.5, heights[k] + 2.5)
        for fl in range(heights[k] // 10):
            M('glass').box(-147 + k * 40, ry0 - 50.2, 3 + fl * 10, -124 + k * 40, ry0 - 50.15, 8 + fl * 10)
    # distant hospital-like block (Apollo, under construction) in haze
    M('neigh').box(96, ry1 - 40, 0, 146, ry1 + 10, 66) if False else None
    # trees (west green plot + a few beyond)
    for (u, v, h, r) in [(-18, 8, 36, 11), (-34, 30, 40, 13), (-12, 52, 34, 11), (-48, 70, 40, 14), (-26, 96, 36, 12), (-60, 20, 38, 13), (-14, 120, 36, 12),
                          (40, 122, 38, 13), (74, 100, 38, 14), (-70, -8, 34, 12), (-40, -8, 30, 11), (-70, 140, 38, 14)]:
        tree(u, v, h, r)
    # boundary walls: west, east, rear only (frontage is open)
    M('stone').box(P['u1'] - 0.8, P['v0'] + 1.0, 0, P['u1'], P['v1'], 5.0)
    M('stone').box(P['u0'], P['v0'] + 1.0, 0, P['u0'] + 0.8, P['v1'], 6.0)
    M('stone').box(P['u0'], P['v1'] - 0.8, 0, P['u1'], P['v1'], 6.0)
    # front kerb line of the forecourt
    M('basalt').box(P['u0'], P['v0'] - 0.1, -0.2, P['u1'], P['v0'] + 0.3, 0.12)
    # lamp posts
    for u in (-30, 60, 120):
        M('steel').box(u - 0.2, ry1 - 3, 0, u + 0.2, ry1 - 2.6, 24); M('steel').box(u - 0.2, ry1 - 3, 23.5, u + 5.0, ry1 - 2.6, 24.0)
        M('lamp').cyl(u + 5.0, ry1 - 2.8, 23.2, 23.5, 0.8, n=10)

    if variant.startswith('BARE'):
        build_bare(int(variant[4:])); return mt
    # ---------------- existing frame
    cols = M('concrete')
    # stilt columns (A line west, B and C lines)
    for gi, gv in enumerate(G.GRIDS_V):
        cols.box(1.0, gv + (0 if gi == 0 else -0.5) if gi == 0 else gv - 0.5, 0, 2.9, gv + 1.0 if gi == 0 else gv + 0.5, G.Z_L1 - 0.5)
    for gv in (G.GRIDS_V[0] + 0.0, G.GRIDS_V[-1] - 1.6):
        cols.box(23.2, gv, 0, 24.8, gv + 1.6, G.Z_L1 - 0.5); cols.box(35.0, gv, 0, 36.5, gv + 1.6, G.Z_L1 - 0.5)
    # lift / stair core walls (existing, stilt to roof) – dark basalt-faced shaft
    core = M('plaster'); cw = 0.75
    c = G.CORE
    for (z0, z1) in ((0, ZR),):
        core.box(c['u0'], c['v0'], z0, c['u0'] + cw, c['v1'], z1); core.box(c['u1'] - cw, c['v0'], z0, c['u1'], c['v1'], z1)
        core.box(c['u0'], c['v0'], z0, c['u1'], c['v0'] + cw, z1); core.box(c['u0'], c['v1'] - cw, z0, c['u1'], c['v1'], z1)
    # stilt-level walls of the east walkway (open) not drawn.
    # floor slabs + fascia
    for z in (G.Z_L1, G.Z_L2, G.Z_L3, ZR):
        slab_boxes(M('concrete'), z); fascia(M('stone'), z, 1.3 if z != ZR else 1.4)
    # floors 1-3 : enclosing walls, glass, facade
    for (z0, z1) in ((G.Z_L1, G.Z_L2), (G.Z_L2, G.Z_L3), (G.Z_L3, ZR)):
        h0, h1 = z0, z1 - 0.5
        M('plaster').box(0, 0, h0, 0.75, G.L, h1)                                   # west wall
        M('plaster').box(G.W - 0.75, 0, h0, G.W, G.RECESS_V0, h1); M('plaster').box(G.W - 0.75, G.RECESS_V1, h0, G.W, G.L, h1)
        M('plaster').box(0, G.L - 0.75, h0, G.W, G.L, h1)                           # rear wall
        M('plaster').box(G.RECESS_U0 - 0.01, G.RECESS_V0, h0, G.W - 0.0, G.RECESS_V0 + 0.75, h1)
        for vv in (3.0, 10.0, 17.0, 24.0, 60.0, 67.0, 74.0, 81.0):                  # east windows
            if 0 < vv < 28.0 or vv > 55.5:
                M('glass').box(G.W - 0.1, vv, h0 + 2.5, G.W + 0.02, vv + 4.2, h0 + 8.2)
                M('basalt').box(G.W - 0.12, vv - 0.15, h0 + 2.4, G.W + 0.05, vv + 4.35, h0 + 2.55)
                M('basalt').box(G.W - 0.12, vv - 0.15, h0 + 8.2, G.W + 0.05, vv + 4.35, h0 + 8.35)
        M('plaster').box(G.RECESS_U0 - 0.0, G.RECESS_V0, h0, G.RECESS_U0, G.RECESS_V1, h1)
    # ---------------- front facade (matches the website renders): black bands, glass + vertical fins,
    # gold jali pier on the road-left (east), dark pier on the road-right (west), stepped crown
    fr = -5.0
    GP0 = 32.5
    def facade_floor(z0, z1, vg, band_v, gtop=None, ua=2.2, ub=None):
        ub = GP0 if ub is None else ub
        gt = (z1 - 3.45) if gtop is None else gtop
        M('glass').box(ua, vg + 0.05, z0 + 0.45, ub, vg + 0.15, gt)
        n = int((ub - ua) / 2.35)
        for k in range(n + 1):
            u = ua + k * (ub - ua) / n
            M('white' if k % 2 == 0 else 'walnut').box(u - 0.17, vg - 0.55, z0 + 0.45, u + 0.17, vg + 0.1, gt)
        M('basalt').box(ua, vg - 0.1, z0, ub, vg + 0.2, z0 + 0.45)
        if band_v is not None:
            M('basalt').box(ua, band_v - 0.4, z1 - 3.4, ub, band_v + 0.3, z1)
            M('emit_led').box(ua, band_v - 0.43, z1 - 3.4, ub, band_v - 0.40, z1 - 3.3)
            M('emit_led').box(ua, band_v - 0.43, z1 - 0.1, ub, band_v - 0.40, z1)
    def crown(zb, vf, h0=4.0, steps=(0.0, 0.4, 0.8, 0.4, 0.0), th=1.1, gap=None):
        seg = G.W / 5.0
        for i, st in enumerate(steps):
            u0, u1 = i * seg, (i + 1) * seg
            if gap is not None and u1 > gap[0] and u0 < gap[1]:
                u1 = min(u1, gap[0])
                if u1 - u0 < 1.0: continue
            top = zb + h0 + st
            M('basalt').box(u0 + 0.04, vf - 0.2, zb, u1 - 0.04, vf + th, top)
            M('goldjali').box(u0 + 0.04, vf - 0.25, top, u1 - 0.04, vf + th + 0.05, top + 0.4)
            M('emit_led').box(u0 + 0.9, vf - 0.24, zb + 0.8, u1 - 0.9, vf - 0.2, zb + 0.9)
            M('emit_led').box(u0 + 0.9, vf - 0.24, top - 0.9, u1 - 0.9, vf - 0.2, top - 0.8)
    def open_crown(zb, vf):
        """front guard of the fourth-floor terrace: stone planter plinth, frameless glass, brass rail; the two end piers keep the website's crown language"""
        pe = 2.2
        M('basalt').box(0.04, vf - 0.2, zb, pe, vf + 1.2, zb + 5.2); M('goldjali').box(0.04, vf - 0.25, zb + 5.2, pe, vf + 1.25, zb + 5.6)
        gw = G.W - GP0
        M('goldjali').box(GP0, vf - 0.25, zb, G.W - 0.04, vf + 1.25, zb + 5.6) if False else None
        M('basalt').box(G.W - pe, vf - 0.2, zb, G.W - 0.04, vf + 1.2, zb + 5.2); M('goldjali').box(G.W - pe, vf - 0.25, zb + 5.2, G.W - 0.04, vf + 1.25, zb + 5.6)
        M('stone').box(pe, vf - 0.1, zb, G.W - pe, vf + 1.3, zb + 1.35)
        M('brass').box(pe, vf - 0.13, zb + 1.35, G.W - pe, vf + 1.33, zb + 1.42)
        M('emit_led').box(pe + 0.4, vf - 0.13, zb + 0.5, G.W - pe - 0.4, vf - 0.10, zb + 0.58)
        M('glass').box(pe, vf + 0.55, zb + 1.42, G.W - pe, vf + 0.63, zb + 3.95)
        M('brass').box(pe, vf + 0.50, zb + 3.95, G.W - pe, vf + 0.68, zb + 4.05)
        n = int((G.W - 2 * pe) / 6.0)
        for k in range(n + 1):
            u = pe + 0.15 + k * (G.W - 2 * pe - 0.3) / n
            M('brass').box(u - 0.05, vf + 0.5, zb + 1.42, u + 0.05, vf + 0.68, zb + 3.95)
        shrub_line(M('leaf2'), [(pe + 0.5, vf + 1.0, G.W - pe - 0.5, vf + 1.0)], zb + 1.4, 1.1, 0.5)
    for (z0, z1) in ((G.Z_L1, G.Z_L2), (G.Z_L2, G.Z_L3), (G.Z_L3, ZR)):
        facade_floor(z0, z1, fr, fr)
    # piers: west dark pier, east gold jali pier (full height from first floor to roof) + jali strip on west face
    M('basalt').box(0, fr - 0.3, G.Z_L1, 2.2, fr + 0.9, ZR)
    M('goldjali').box(GP0, fr - 0.25, G.Z_L1, G.W, fr + 0.35, ZR)
    M('goldjali').box(-0.25, fr, G.Z_L1, 0.0, fr + 10.0, ZR)
    # stilt-level black fascia band under the first floor, thin brass line, planters, totem (panel left blank)
    M('basalt').box(0, fr - 0.4, G.Z_L1 - 3.4, G.W, fr + 0.4, G.Z_L1)
    M('brass').box(0, fr - 0.43, G.Z_L1 - 3.4, G.W, fr - 0.40, G.Z_L1 - 3.33)
    for (u0, u1) in ((1.0, 9.0), (26.0, 39.0)):
        M('stone').box(u0, -12.5, 0, u1, -8.5, 1.5)
        shrub_line(M('leaf'), [(u0 + 0.6, -10.5, u1 - 0.6, -10.5)], 1.5, 0.9, 0.85)
    M('basalt').box(9.6, -13.8, 0, 13.2, -13.0, 15.5); M('brass').box(9.5, -13.85, 0, 9.6, -12.95, 15.5); M('brass').box(13.2, -13.85, 0, 13.3, -12.95, 15.5)
    M('sign').box(9.9, -13.82, 1.0, 12.9, -13.78, 14.6)
    # first-floor level glow strips etc are in the lighting section

    # ---------------- stilt-level soffit + stilt lobby glass box, lift shaft visible
    M('glass').box(23.75, -0.4, 0.0, 36.5, -0.3, G.Z_L1 - 1.0) if False else None

    # ---------------- ROOF LEVEL  --------------------------------------------------------
    if variant == 'EXIST':
        crown(ZR, -5.0, h0=5.2, th=1.2)
        M('stone').box(0, 0, ZR, 0.5, G.L, ZR + 3.2); M('stone').box(G.W - 0.5, 0, ZR, G.W, G.RECESS_V0, ZR + 3.2)
        M('stone').box(G.W - 0.5, G.RECESS_V1, ZR, G.W, G.L, ZR + 3.2); M('stone').box(0, G.L - 0.5, ZR, G.W, G.L, ZR + 3.2)
        M('stone').box(G.RECESS_U0 - 0.5, G.RECESS_V0, ZR, G.RECESS_U0, G.RECESS_V1, ZR + 3.2)
        M('terrace').box(0.5, 0, ZR, G.W - 0.5, G.L - 0.5, ZR + 0.08)
        # stair cover over the existing stair/lobby (mumty) as the permissible rooftop element
        M('plaster').box(c['u0'], 34.9, ZR, c['u1'], c['v1'], ZR + 8.5); M('concrete').box(c['u0'] - 0.3, 34.9 - 0.3, ZR + 8.5, c['u1'] + 0.3, c['v1'] + 0.3, ZR + 9.0)
        M('plaster').box(G.LIFT['u0'] - 0.5, c['v0'], ZR, c['u1'], 34.9, ZR + 6.0); M('concrete').box(G.LIFT['u0'] - 0.8, c['v0'] - 0.3, ZR + 6.0, c['u1'] + 0.3, 34.9, ZR + 6.5)
        for (u, v) in ((4, 58), (14, 70), (30, 80)):
            M('tank').cyl(u, v, ZR + 0.1, ZR + 6.0, 3.2, n=24)
        return mt
    # ---------------- VARIANT A (scheme A2): rear cast from the core to the back wall; front half stays an open terrace ---------
    ZC = ZR + G.FF
    CV = G.CAST_V0
    # ===== open front terrace on the existing roof slab (website crown kept; east gate for the new stair)
    open_crown(ZR, -5.0)
    M('timberfl').box(0.5, -4.0, ZR, G.W - 0.5, CV, ZR + 0.08)
    M('stone').box(0, -5.0, ZR, 0.6, CV, ZR + 1.3); M('glass').box(0.1, -4.0, ZR + 1.3, 0.2, CV, ZR + 3.7)
    M('stone').box(G.W - 0.6, -5.0, ZR, G.W, CV, ZR + 1.3)
    M('glass').box(G.W - 0.3, -4.0, ZR + 1.3, G.W - 0.2, CV, ZR + 3.7)
    M('stone').box(0.6, -3.7, ZR, 2.6, CV - 1.2, ZR + 1.3); shrub_line(M('leaf'), [(1.6, -3.0, 1.6, CV - 2.0)], ZR + 1.3, 0.8, 0.85)
    M('stone').box(G.W - 2.6, 1.0, ZR, G.W - 0.6, CV - 1.2, ZR + 1.3); shrub_line(M('leaf2'), [(G.W - 1.6, 2.0, G.W - 1.6, CV - 2.0)], ZR + 1.3, 0.8, 0.8)
    if NEW: decor2.terrace2(M, G, ZR, umbrella)
    elif FINE: decor.terrace(M, G, ZR, G.TERRACE_TABLES, umbrella)
    for (k, u, v, s) in ([] if (EMPTY or FINE) else G.TERRACE_TABLES):
        table(M('walnut'), M('steel'), k, u, v, ZR + 0.08, s, M('sofa'))
        if (int(u) // 9 + int(v) // 8) % 2 == 0: umbrella(u, v, ZR + 0.08)
    # ===== cast block: floor finishes
    M('timberfl').box(0.75, CV, ZR, G.RECESS_U0 - 0.5, G.RECESS_V1, ZR + 0.1); M('timberfl').box(0.75, G.RECESS_V1, ZR, G.W - 0.75, G.L - 0.75, ZR + 0.1)
    # slab (new roof) + stone fascias
    M('concrete').box(0, CV, ZC - 0.55, G.RECESS_U0, G.RECESS_V1, ZC); M('concrete').box(0, G.RECESS_V1, ZC - 0.55, G.W, G.L, ZC)
    M('stone').box(G.RECESS_U0 - 0.35, CV, ZC - 1.6, G.RECESS_U0, G.RECESS_V1, ZC); M('stone').box(G.RECESS_U0, G.RECESS_V1 - 0.35, ZC - 1.6, G.W, G.RECESS_V1, ZC)
    # front face of the block: black band + glass + fins (website language), west of the core
    facade_floor(ZR, ZC, CV + 0.3, CV, ua=0.75, ub=c['u0'])
    M('basalt').box(0, CV - 0.4, ZR, 0.75, CV + 0.9, ZC)
    if FINE: core_arrival(ZR, ZC, c, 'v_lift_cab' in sys.argv)
    else: M('stone').box(c['u0'], c['v0'] - 0.2, ZR, c['u1'], c['v1'], ZC)                         # core clad in stone up to the deck
    M('basalt').box(c['u0'] + 1.0, c['v0'] - 0.25, ZR + 0.0, c['u0'] + 2.4, c['v0'] - 0.2, ZR + 8.0)
    # west + east faces (glass with fins, black band) – kitchen/staff stretches stay solid with jali
    def side_facade(up, out, v0, v1, z0, z1):
        gt = z1 - 3.45
        a, b = (up, up + 0.1) if out < 0 else (up - 0.1, up)
        M('glass').box(a, v0, z0 + 0.45, b, v1, gt)
        n = max(1, int((v1 - v0) / 2.35))
        for k in range(n + 1):
            v = v0 + 0.3 + k * (v1 - v0 - 0.6) / n
            fa, fb = (up - 0.55, up + 0.1) if out < 0 else (up - 0.1, up + 0.55)
            M('white' if k % 2 == 0 else 'walnut').box(fa, v - 0.17, z0 + 0.45, fb, v + 0.17, gt)
        ka, kb = (up - 0.1, up + 0.2) if out < 0 else (up - 0.2, up + 0.1)
        M('basalt').box(ka, v0, z0, kb, v1, z0 + 0.45)
    def side_band(up, out, v0, v1, z1):
        ba, bb = (up - 0.4, up + 0.3) if out < 0 else (up - 0.3, up + 0.4)
        M('basalt').box(ba, v0, z1 - 3.4, bb, v1, z1)
        e = up - 0.43 if out < 0 else up + 0.40
        M('emit_led').box(e, v0, z1 - 3.4, e + 0.03, v1, z1 - 3.3); M('emit_led').box(e, v0, z1 - 0.1, e + 0.03, v1, z1)
    side_facade(0.0, -1, CV + 0.75, 69.5, ZR, ZC); side_band(0.0, -1, CV, G.L, ZC)
    M('plaster').box(0, 69.5, ZR, 0.75, G.L, ZC - 3.4); M('jali').box(-0.3, 70.5, ZR + 0.5, -0.25, G.L - 1.0, ZC - 3.5)
    side_facade(G.W, 1, 56.5, 75.5, ZR, ZC); side_band(G.W, 1, G.RECESS_V1, G.L, ZC)
    M('plaster').box(G.W - 0.75, G.RECESS_V1, ZR, G.W, 56.5, ZC - 3.4); M('plaster').box(G.W - 0.75, 75.5, ZR, G.W, G.L, ZC - 3.4)
    M('stone').box(G.W - 0.1, 76.5, ZR, G.W + 0.0, G.L - 0.8, ZC - 3.5)
    M('plaster').box(0, G.L - 0.75, ZR, G.W, G.L, ZC - 3.4); M('basalt').box(-0.4, G.L - 0.3, ZC - 3.4, G.W + 0.4, G.L + 0.4, ZC)
    M('jali').box(2.0, G.L + 0.0, ZR + 0.8, G.W - 2.0, G.L + 0.05, ZC - 3.6)
    # ---- café furniture and fit-out
    chair = M('sofa'); legs = M('steel'); tops = M('walnut')
    wb = G.WINDOW_BAR
    if NEW: decor2.cafe2(M, G, ZR, ZC)
    elif FINE: decor.cafe(M, G, ZR, ZC, G.COVERED_TABLES)
    if not EMPTY and not FINE:
        for (k, u, v, s) in G.COVERED_TABLES: table(tops, legs, k, u, v, ZR + 0.1, s, chair)
        M('walnut').box(wb['u0'], wb['v'], ZR + 3.0, wb['u1'], wb['v'] + 1.4, ZR + 3.15); M('basalt').box(wb['u0'], wb['v'], ZR + 0.1, wb['u1'], wb['v'] + 1.4, ZR + 3.0)
        for k in range(wb['stools']):
            u = wb['u0'] + 1.2 + k * (wb['u1'] - wb['u0'] - 2.4) / (wb['stools'] - 1)
            M('sofa').box(u - 0.55, wb['v'] + 2.0, ZR + 2.2, u + 0.55, wb['v'] + 3.1, ZR + 2.4); M('steel').box(u - 0.05, wb['v'] + 2.5, ZR + 0.1, u + 0.05, wb['v'] + 2.6, ZR + 2.2)
        cc_ = G.COUNTER; M('basalt').box(cc_[0], cc_[1], ZR + 0.1, cc_[2], cc_[3], ZR + 3.4); M('brass').box(cc_[0], cc_[1] - 0.03, ZR + 3.4, cc_[2], cc_[3] + 0.03, ZR + 3.5)
        M('walnut').box(G.BACKBAR[0], G.BACKBAR[1], ZR + 0.1, G.BACKBAR[2], G.BACKBAR[3], ZR + 7.0)
    for rm in (G.KITCHEN, G.WC, G.STAFF):
        M('plaster').box(rm[0], rm[1], ZR, rm[2], rm[1] + 0.5, ZC - 0.5); M('plaster').box(rm[2], rm[1], ZR, rm[2] + 0.5, rm[3], ZC - 0.5)
    for k in range(9):
        M('emit_warm' if night else 'white').box(3 + k * 4.4, 31.0, ZC - 0.62, 3.5 + k * 4.4, 68.0, ZC - 0.60) if k < 8 else None
    import layout2 as _L2
    _cabs = [next(p[1] for p in u_['parts'] if p[0] == 'GL') for u_ in _L2.UNITS if u_['kind'] == 'cabin']
    for k in range(8):
        lu_, lv_ = 4.0 + (k % 4) * 9.5, 38.0 + (k // 4) * 24.0
        if NEW and any(cb[0] - 0.6 < lu_ < cb[2] + 0.6 and cb[1] - 0.6 < lv_ < cb[3] + 0.6 for cb in _cabs): continue
        M('lamp').cyl(lu_, lv_, ZC - 3.3, ZC - 2.6, 0.5, n=12)
    # ===== executive deck on the new roof (ZC)
    zd = ZC
    M('terrace').box(0.4, CV, zd, G.RECESS_U0 - 0.2, G.RECESS_V1, zd + 0.08); M('terrace').box(0.4, G.RECESS_V1, zd, G.W - 0.4, G.L - 0.3, zd + 0.08)
    M('timberfl').box(1.2, CV + 1.0, zd + 0.08, G.RECESS_U0 - 0.6, 56.0, zd + 0.14); M('timberfl').box(1.2, 56.5, zd + 0.08, G.W - 1.2, 73.0, zd + 0.14)
    # perimeter: stone ledge + glass guard (front/west/east), solid parapet at the back
    su0 = G.TSTAIR['u0']          # the front guard runs to the temporary stair's head; the stair carries its own guards
    M('stone').box(0, CV, zd, su0, CV + 0.8, zd + 1.0); M('glass').box(0.4, CV + 0.2, zd + 1.0, su0, CV + 0.3, zd + 3.8)
    # east edge of the deck beside the recess (the old core tower used to close this edge)
    M('stone').box(G.RECESS_U0 - 0.8, CV, zd, G.RECESS_U0, G.RECESS_V1, zd + 1.0); M('glass').box(G.RECESS_U0 - 0.3, CV, zd + 1.0, G.RECESS_U0 - 0.2, G.RECESS_V1, zd + 3.8)
    M('stone').box(G.RECESS_U0, G.RECESS_V1 - 0.8, zd, G.W, G.RECESS_V1, zd + 1.0); M('glass').box(G.RECESS_U0, G.RECESS_V1 - 0.3, zd + 1.0, G.W, G.RECESS_V1 - 0.2, zd + 3.8)
    M('stone').box(0, CV, zd, 0.8, G.L, zd + 1.0); M('glass').box(0.2, CV, zd + 1.0, 0.3, G.L, zd + 3.8)
    M('stone').box(G.W - 0.8, G.RECESS_V1, zd, G.W, G.L, zd + 1.0); M('glass').box(G.W - 0.3, G.RECESS_V1, zd + 1.0, G.W - 0.2, G.L, zd + 3.8)
    M('stone').box(0, G.L - 0.8, zd, G.W, G.L, zd + 3.6)
    # pergolas: bronze frame + timber louvres
    for pg in ([] if EMPTY else G.PERGOLAS):
        for (u, v) in ((pg[0], pg[1]), (pg[2], pg[1]), (pg[0], pg[3]), (pg[2], pg[3]), ((pg[0] + pg[2]) / 2, pg[1]), ((pg[0] + pg[2]) / 2, pg[3])):
            M('bronze').box(u - 0.3, v - 0.3, zd + 0.08, u + 0.3, v + 0.3, zd + 10.0)
        M('bronze').box(pg[0] - 0.4, pg[1] - 0.3, zd + 10.0, pg[2] + 0.4, pg[1] + 0.3, zd + 10.8); M('bronze').box(pg[0] - 0.4, pg[3] - 0.3, zd + 10.0, pg[2] + 0.4, pg[3] + 0.3, zd + 10.8)
        nn = max(8, int((pg[2] - pg[0]) / 0.9))
        for k in range(nn + 1):
            u = pg[0] - 0.4 + k * (pg[2] - pg[0] + 0.8) / nn
            M('walnut').box(u - 0.13, pg[1] - 0.3, zd + 10.8, u + 0.13, pg[3] + 0.3, zd + 11.5)
        for k in range(5):
            M('emit_led').box(pg[0] + 1 + k * (pg[2] - pg[0] - 2) / 4, pg[1] + 0.3, zd + 9.9, pg[0] + 1.2 + k * (pg[2] - pg[0] - 2) / 4, pg[3] - 0.3, zd + 9.95)
    if NEW: decor2.deck2(M, G, zd)
    elif FINE: decor.deck(M, G, zd)
    for (k, u, v, s) in ([] if (EMPTY or FINE) else G.DECK_TABLES): table(M('walnut'), M('steel'), k, u, v, zd + 0.14, s, M('sofa'))
    for (u, v) in ([] if EMPTY else ((1.8, 56.0), (21.8, 56.0), (38.0, 73.0), (2.4, 73.0))):
        M('stone').box(u - 1.5, v - 1.5, zd + 0.08, u + 1.5, v + 1.5, zd + 1.5); M('leaf').sph(u, v, zd + 3.2, 1.7, seg=8, rings=5)
    # jali screen + tank / plant zone at the very back
    sv = G.SCREEN_V
    M('jali').box(0.8, sv, zd, G.W - 0.8, sv + 0.1, zd + 7.0)
    M('bronze').box(0.8, sv - 0.12, zd, G.W - 0.8, sv, zd + 0.3); M('bronze').box(0.8, sv - 0.12, zd + 6.8, G.W - 0.8, sv, zd + 7.1)
    for u in (0.8, 7.0, 13.2, 19.4, 25.6, 31.8, 38.0, G.W - 0.9):
        M('bronze').box(u - 0.12, sv - 0.15, zd, u + 0.12, sv + 0.15, zd + 7.1)
    M('concrete').box(0.8, sv + 0.5, zd, G.W - 0.8, G.L - 1.0, zd + 0.3)
    for (u, v, d, h) in G.TANKS:
        M('tank').cyl(u, v, zd + 0.3, zd + 0.3 + h, d / 2, n=28, r2=d / 2 * 0.97)
        M('tank').cyl(u, v, zd + 0.3 + h, zd + 0.3 + h + 0.25, d / 2 * 0.55, n=20, r2=d / 2 * 0.45)
    for (u, v) in G.CONDENSERS:
        M('steel').box(u - 1.2, v - 1.0, zd + 0.3, u + 1.2, v + 1.0, zd + 3.3); M('concrete').cyl(u, v, zd + 3.3, zd + 3.38, 0.9, n=16)
    for k in range(7):
        M('steel').box(1.0 + k * 5.6, sv + 1.0, zd + 8.3, 1.0 + k * 5.6 + 4.8, G.L - 1.5, zd + 8.4)
    for (u, v) in ((1.0, sv + 1.0), (20.0, sv + 1.0), (38.5, sv + 1.0), (1.0, G.L - 1.5), (20.0, G.L - 1.5), (38.5, G.L - 1.5)):
        M('steel').box(u - 0.15, v - 0.15, zd + 0.3, u + 0.15, v + 0.15, zd + 8.3)
    M('steel').box(8.0, G.L + 0.0, ZR + 2.0, 9.6, G.L + 1.6, zd + 3.5)        # kitchen exhaust riser on the back wall
    # ---- the core ends flush with the deck slab (no hood, no mumty). Temporary steel stair from the terrace to the deck:
    temp_stair(ZR, ZC)
    # terrace door: brass-framed glazed double door in the café front glass (the only way onto the terrace now)
    M('brass').box(17.0, CV - 0.12, ZR, 17.25, CV + 0.1, ZR + 8.0); M('brass').box(22.0, CV - 0.12, ZR, 22.25, CV + 0.1, ZR + 8.0); M('brass').box(17.0, CV - 0.12, ZR + 7.8, 22.25, CV + 0.1, ZR + 8.05); M('brass').box(19.55, CV - 0.1, ZR, 19.7, CV + 0.08, ZR + 7.8)
    M('stone').box(17.0, CV - 3.0, ZR - 0.0, 22.25, CV, ZR + 0.12)
    return mt

# ------------------------------------------------------------------ build mesh objects + lights + world + camera
def finalize(mt, night, variant):
    matmap = {'concrete': 'concrete', 'concrete_new': 'concrete_new', 'brick': 'brick', 'brick_new': 'brick_new', 'stone': 'stone', 'plaster': 'plaster', 'neigh': 'neigh', 'neigh2': 'neigh2', 'basalt': 'basalt', 'walnut': 'walnut',
              'brass': 'brass', 'bronze': 'bronze', 'steel': 'steel', 'jali': 'jali', 'goldjali': 'goldjali', 'glass': 'glass', 'asphalt': 'asphalt', 'pave': 'pave',
              'terrace': 'terrace', 'timberfl': 'timberfl', 'grass': 'grass', 'leaf': 'leaf', 'leaf2': 'leaf2', 'tank': 'tank', 'fabric': 'fabric',
              'sofa': 'sofa', 'white': 'white', 'dirt': 'dirt', 'sign': 'sign', 'emit_warm': 'emit_warm', 'emit_led': 'emit_led', 'emit_cool': 'emit_cool',
              'lamp': 'lamp', 'trunk': 'dirt', 'canopy1': 'leaf', 'canopy2': 'leaf2', 'leafs': 'leaf', 'leafs2': 'leaf2',
              **{k: k for k in ('velvet_rust', 'velvet_olive', 'velvet_teal', 'boucle', 'leather', 'mustard', 'marble', 'ceramic', 'planter', 'rug', 'rug_b', 'bottle')}}
    for name, mesh in MESH.items():
        if mesh.v: mesh.build(mt[matmap[name]] if name in matmap else mt['plaster'], smooth=(name.startswith('canopy') or name.startswith('leafs')))

def add_area(u, v, z, sx, sy, power, color=(1.0, 0.72, 0.45), name='L'):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = power; d.color = color; d.shape = 'RECTANGLE'; d.size = sx * F; d.size_y = sy * F
    o = bpy.data.objects.new(name, d); o.location = (u * F, -v * F, z * F); o.rotation_euler = (math.pi, 0, 0)
    bpy.context.scene.collection.objects.link(o); return o

def setup_world(night, sun_el, sun_rot, strength=1.0):
    sc = bpy.context.scene
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    nt = w.node_tree
    sk = nt.nodes.new('ShaderNodeTexSky'); sk.sky_type = 'MULTIPLE_SCATTERING'
    sk.sun_elevation = math.radians(sun_el); sk.sun_rotation = math.radians(sun_rot); sk.air_density = 1.2; sk.aerosol_density = 1.0; sk.sun_intensity = ([float(a.split('=')[1]) for a in sys.argv if a.startswith('--sun=')] or [1.0])[0]
    sk.altitude = 60
    bg = nt.nodes['Background']; bg.inputs['Strength'].default_value = strength
    nt.links.new(sk.outputs[0], bg.inputs[0])

def look(cam, loc, tgt):
    d = Vector(tgt) - Vector(loc)
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

def run(variant, view, quality, night=False):
    sc = bpy.context.scene
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    global SKIP_TREES
    SKIP_TREES = view.startswith('elev')
    mt = build(variant, night)
    finalize(mt, night, variant)
    # views: (cam loc ft, target ft, lens, sun elevation, sun rotation, shift_y)
    V = {
        'road_day':    ((-26, -142, 6.5), (20, 0, 33), 38, 18, 318, 0.0),
        'road_before': ((-26, -142, 6.5), (20, 0, 33), 38, 18, 318, 0.0),
        'road_dusk':   ((-40, -125, 6.0), (18, 0, 36), 36, 3.0, 300, 0.0),
        'road_night':  ((-40, -125, 6.0), (18, 0, 36), 36, -5.0, 300, 0.0),
        'aerial_front': ((-95, -120, 100), (20, 25, 40), 32, 20, 300, -0.05),
        'aerial_rear': ((-75, 205, 105), (20, 55, 48), 28, 24, 250, -0.05),
        'deck':        ((16.0, 46.0, G.Z_DECK + 5.4), (22, -12, G.Z_DECK - 13.0), 21, 16, 300, 0.0),
        'deck2':       ((37.0, 63.0, G.Z_DECK + 5.6), (4, 42, G.Z_DECK + 3.0), 17, 16, 300, 0.0),
        'deck3':       ((2.5, 60.0, G.Z_DECK + 5.8), (36, 50, G.Z_DECK + 3.2), 17, 16, 300, 0.0),
        'terrace':     ((4.0, -1.0, G.Z_ROOF + 5.6), (24, 42, G.Z_ROOF + 9), 20, 16, 310, 0.0),
        'interior':    ((14.0, 58.0, G.Z_ROOF + 5.2), (12, 29, G.Z_ROOF + 5.5), 18, 14, 330, 0.0),
        'drone_front': ((-45, -150, 66), (20, 20, 40), 34, 18, 318, -0.05),
        'drone_dusk':  ((-45, -150, 66), (20, 20, 40), 34, 3.0, 300, -0.05),
        'drone_night': ((-45, -150, 66), (20, 20, 40), 34, -5.0, 300, -0.05),
        'bare_roof':   ((18, 2, G.Z_ROOF + 5.8), (22, 70, G.Z_ROOF + 7.0), 20, 20, 300, 0.0),
        'bare_front':  ((-80, -85, 34), (20, 25, 40), 26, 22, 300, 0.0),
        'bare_rear':   ((-65, 150, 60), (20, 45, 42), 26, 22, 250, -0.05),
        'bare_aerial': ((-85, -125, 105), (20, 35, 35), 30, 24, 300, -0.05),
        'stair':       ((14.0, -2.5, G.Z_ROOF + 6.0), (36, 18, G.Z_ROOF + 7.0), 22, 18, 310, 0.0),
        'deck_empty':  ((3.0, 68.0, G.Z_DECK + 5.8), (33, 29, G.Z_DECK + 2.0), 18, 18, 300, 0.0),
        'deck_hi':     ((4.0, 74.0, G.Z_DECK + 13.0), (30, 30, G.Z_DECK + 0.5), 20, 20, 300, 0.0),
        'i_front':     ((37.8, 75.4, G.Z_ROOF + 4.9), (11, 36, G.Z_ROOF + 4.6), 17, 26, 330, 0.0),
        'i_counter':   ((16.5, 43.5, G.Z_ROOF + 5.0), (8.0, 66.0, G.Z_ROOF + 4.5), 19, 26, 330, 0.0),
        'i_window':    ((9.5, 49.6, G.Z_ROOF + 4.8), (14.0, 29.5, G.Z_ROOF + 5.0), 19, 26, 330, 0.0),
        'i_lounge':    ((9.0, 49.8, G.Z_ROOF + 4.9), (21.0, 53.0, G.Z_ROOF + 4.4), 22, 26, 330, 0.0),
        'i_cafe_dusk': ((37.8, 75.4, G.Z_ROOF + 4.9), (11, 36, G.Z_ROOF + 4.6), 17, 1.5, 330, 0.0),
        'i_terrace':   ((22.0, 27.0, G.Z_ROOF + 5.3), (14.0, -4.0, G.Z_ROOF + 3.2), 20, 22, 300, 0.0),
        'i_deck_a':    ((4.5, 56.4, G.Z_DECK + 5.2), (13.0, 31.0, G.Z_DECK + 4.4), 19, 22, 300, 0.0),
        'i_deck_b':    ((3.0, 58.0, G.Z_DECK + 5.3), (36.0, 66.0, G.Z_DECK + 3.8), 17, 22, 300, 0.0),
        'i_deck_dusk': ((4.5, 56.4, G.Z_DECK + 5.2), (13.0, 31.0, G.Z_DECK + 4.4), 19, 1.5, 300, 0.0),
        'n_cabins':    ((21.0, 36.4, G.Z_ROOF + 4.9), (5.0, 50.5, G.Z_ROOF + 4.4), 17, 26, 330, 0.0),
        'n_cabin1':    ((22.0, 38.4, G.Z_ROOF + 4.7), (4.0, 43.5, G.Z_ROOF + 3.9), 26, 26, 330, 0.0),
        'n_rear':      ((30.5, 75.2, G.Z_ROOF + 4.9), (9.0, 44.0, G.Z_ROOF + 4.4), 17, 26, 330, 0.0),
        'n_cabin3':    ((20.0, 63.8, G.Z_ROOF + 4.9), (36.0, 68.0, G.Z_ROOF + 4.2), 22, 26, 330, 0.0),
        'n_terrace':   ((24.0, 26.5, G.Z_ROOF + 5.4), (9.0, 3.0, G.Z_ROOF + 2.6), 19, 22, 300, 0.0),
        'n_deck_c':    ((17.5, 50.5, G.Z_DECK + 5.6), (30.0, 40.0, G.Z_DECK + 2.8), 20, 22, 300, 0.0),
        'n_deck_a':    ((5.2, 58.0, G.Z_DECK + 5.3), (14.0, 33.0, G.Z_DECK + 4.0), 24, 22, 300, 0.0),
        'n_terrace2':  ((20.5, 24.5, G.Z_ROOF + 5.3), (13.0, -3.0, G.Z_ROOF + 3.0), 22, 22, 300, 0.0),
        'v_stair_mid':  ((34.0, 17.8, G.Z_ROOF + 10.5), (15.0, -6.0, G.Z_ROOF + 5.0), 20, 26, 300, 0.0),
        'v_stair_road': ((34.0, 24.5, G.Z_ROOF + 14.2), (20.0, -40.0, G.Z_ROOF + 5.5), 22, 26, 300, 0.0),
        'v_stair_top':  ((34.0, 25.8, G.Z_ROOF + 14.9), (14.0, 52.0, G.Z_DECK + 3.6), 19, 26, 300, 0.0),
        'v_lift_cab':   ((34.8, 29.5, G.Z_ROOF + 5.0), (29.5, 39.0, G.Z_ROOF + 4.5), 17, 26, 330, 0.0),
        'v_lift_out':   ((29.0, 37.3, G.Z_ROOF + 5.1), (8.0, 37.3, G.Z_ROOF + 4.5), 18, 26, 330, 0.0),
        'elev_west':   ((-6.0, 45.0, 26.0), (60.0, 45.0, 26.0), 50, 30, 20, 0.0),
    }
    loc, tgt, lens, sel, srot, shy = V[view]
    setup_world(night, sel, srot, 1.0 if not night else 1.0)
    cam = bpy.data.cameras.new('cam'); cam.lens = lens; cam.sensor_width = 36; cam.shift_y = shy; cam.clip_start = 0.05; cam.clip_end = 200000.0
    if view.startswith('elev'): cam.type = 'ORTHO'; cam.ortho_scale = 122.0 * F; cam.clip_start = 0.1
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
    co.location = (loc[0] * F, -loc[1] * F, loc[2] * F); look(co, (tgt[0] * F, -tgt[1] * F, tgt[2] * F), (0, 0, 0)) if False else None
    d = Vector((tgt[0] * F, -tgt[1] * F, tgt[2] * F)) - Vector(co.location); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if variant in ('A', 'S', 'I', 'N'):
        zr = G.Z_ROOF
        for (u, v) in ((10, 36), (10, 50), (12, 62), (28, 62), (30, 72), (6, 66), (20, 46)):
            add_area(u, v, zr + G.FF - 0.8, 7, 7, 520 if night else 260, (1.0, 0.70, 0.42), 'cafe')
        add_area(21, 37, zr + 9.0, 8, 8, 200, (1.0, 0.7, 0.45), 'vest')
        if variant in ('I', 'N'):
            add_area(30.0, 37.0, zr + 9.7, 9, 4, 160, (1.0, 0.72, 0.45), 'lobby')
            if variant == 'N':
                import layout2 as _L2
                for u_ in _L2.UNITS:
                    if u_['kind'] == 'cabin':
                        gl_ = next(p_[1] for p_ in u_['parts'] if p_[0] == 'GL')
                        add_area((gl_[0] + gl_[2]) / 2, (gl_[1] + gl_[3]) / 2, zr + 0.1 + 8.6, gl_[2] - gl_[0] - 2.0, gl_[3] - gl_[1] - 2.0, 150, (1.0, 0.76, 0.52), 'cabin')
            if 'v_lift_cab' in sys.argv: add_area(32.7, 31.5, zr + 7.45, 4, 4, 140, (1.0, 0.74, 0.5), 'cab')
    if night or sel < 8:
        if variant in ('A', 'S', 'I', 'N'):
            zr = G.Z_ROOF
            for (u, v) in ((10, 8), (22, 8), (32, 8), (10, 20), (22, 20), (32, 20)):
                add_area(u, v, zr + 9.0, 9, 9, 380 if night else 80, (1.0, 0.72, 0.45), 'terr')
            zd = G.Z_DECK
            for (u, v) in ((11, 42), (12, 62), (28, 62), (9, 68)):
                add_area(u, v, zd + 9.5, 9, 9, 420 if night else 120, (1.0, 0.70, 0.40), 'deck')
        if not variant.startswith('BARE'):
            for z in (G.Z_L1, G.Z_L2, G.Z_L3):
                add_area(10, 20, z + 9.0, 14, 14, 600 if night else 40, (1.0, 0.8, 0.55), 'floor')
                add_area(30, 20, z + 9.0, 14, 14, 600 if night else 40, (1.0, 0.8, 0.55), 'floor')
                add_area(20, 60, z + 9.0, 20, 14, 500 if night else 30, (1.0, 0.8, 0.55), 'floor')
            add_area(20, -12, 6.0, 14, 6, 700 if night else 60, (1.0, 0.75, 0.5), 'stilt')
    # render settings
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    if quality == 'tiny': sc.cycles.samples = 10; rx, ry = 560, 373
    elif quality == 'preview': sc.cycles.samples = 24; rx, ry = 800, 533
    elif quality == 'mid': sc.cycles.samples = 64; rx, ry = 1400, 933
    elif quality == 'std': sc.cycles.samples = 40; rx, ry = 1200, 800
    else: sc.cycles.samples = 140; rx, ry = 2100, 1400
    sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 6; sc.cycles.transmission_bounces = 4; sc.cycles.glossy_bounces = 4; sc.cycles.transparent_max_bounces = 8
    sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02
    sc.cycles.sample_clamp_indirect = 8.0
    sc.render.resolution_x, sc.render.resolution_y = rx, ry
    sc.view_settings.view_transform = 'AgX'
    try: sc.view_settings.look = 'AgX - Medium High Contrast'
    except Exception: pass
    ex = [float(a.split('=')[1]) for a in sys.argv if a.startswith('--exp=')]
    sc.view_settings.exposure = ex[0] if ex else (0.0 if not night else 0.4)
    out = f'/home/claude/work/r3d/out/{variant}_{view}_{quality}.png'
    os.makedirs(os.path.dirname(out), exist_ok=True)
    sc.render.filepath = out
    bpy.ops.render.render(write_still=True)
    print('WROTE', out)

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    night = '--night' in sys.argv
    run(args[0], args[1], args[2], night)
