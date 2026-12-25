"""Path-traced pictures of the example fit-outs (fitouts.json) inside the architect's floor shell.  python3 render_fit.py <use> <cut|eye|eye2> <w> <h> <samples> <out>"""
import bpy, json, math, random, sys
from mathutils import Vector
use, view, W, H, S, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
random.seed(7)
F = .3048
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
CUT = view == 'cut'
CEIL = 10.2
WH = 4.3 if CUT else CEIL
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
def mat(name, col, rough=.6, metal=0, spec=.5, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Specular IOR Level'].default_value = spec
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m
def nodes(m): return m.node_tree, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']
def wood(name, c1, c2, rough=.42, sc_=(1.2, 14, 14)):
    m = mat(name, c1, rough); t, n, l, b = nodes(m)
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = sc_
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Detail'].default_value = 8; nz.inputs['Distortion'].default_value = .6
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[0].color = lin(c2); r.color_ramp.elements[1].position = .68; r.color_ramp.elements[1].color = lin(c1)
    l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], nz.inputs[0]); l.new(nz.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    return m
def tile(name, c1, c2, joint, size, rough):
    m = mat(name, c1, rough); t, n, l, b = nodes(m)
    g = n.new('ShaderNodeNewGeometry'); br = n.new('ShaderNodeTexBrick'); br.offset = 0; br.squash = 1
    br.inputs['Color1'].default_value = lin(c1); br.inputs['Color2'].default_value = lin(c2); br.inputs['Mortar'].default_value = lin(joint)
    br.inputs['Scale'].default_value = 1; br.inputs['Mortar Size'].default_value = .0022; br.inputs['Brick Width'].default_value = size; br.inputs['Row Height'].default_value = size
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.7; nz.inputs['Detail'].default_value = 7
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'SOFT_LIGHT'; mx.inputs[0].default_value = .28
    l.new(g.outputs['Position'], br.inputs[0]); l.new(g.outputs['Position'], nz.inputs[0]); l.new(br.outputs[0], mx.inputs[6]); l.new(nz.outputs[0], mx.inputs[7]); l.new(mx.outputs[2], b.inputs['Base Color'])
    return m
def emit(name, col, st):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; n.clear(); e = n.new('ShaderNodeEmission'); o = n.new('ShaderNodeOutputMaterial'); e.inputs[0].default_value = lin(col); e.inputs[1].default_value = st; m.node_tree.links.new(e.outputs[0], o.inputs[0]); return m
def glass(name, tint, clear):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; n.clear(); o = n.new('ShaderNodeOutputMaterial'); t = n.new('ShaderNodeBsdfTransparent'); g = n.new('ShaderNodeBsdfGlossy'); mx = n.new('ShaderNodeMixShader'); fr = n.new('ShaderNodeFresnel')
    t.inputs[0].default_value = lin(tint); g.inputs['Roughness'].default_value = .015; fr.inputs[0].default_value = clear
    l = m.node_tree.links; ge = n.new('ShaderNodeNewGeometry'); iv = n.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; l.new(ge.outputs['Backfacing'], iv.inputs[1]); l.new(iv.outputs[0], mu.inputs[0]); l.new(fr.outputs[0], mu.inputs[1]); l.new(mu.outputs[0], mx.inputs[0]); l.new(t.outputs[0], mx.inputs[1]); l.new(g.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs[0]); return m
FLOORS = {'cafe': ('a08063', '967759', '6d5440', .62, .4), 'coach': ('b9b4a8', 'b3aea2', '8f897c', .6, .38), 'office': ('8f8a80', '88837a', '6f6a61', .5, .8), 'bank': ('c9bda8', 'c4b7a1', '9c8f79', .9, .22), 'lab': ('d3cfc5', 'cecabf', 'aaa598', .6, .28), 'showroom': ('c4b7a3', 'beb19c', '988b76', 1.2, .25), 'shell': ('a7a39b', 'a19d95', '8f8b83', 6, .75)}
c = FLOORS[use]
M = dict(floor=tile('floor', *c), slab=mat('slab', '6f675c', .9), wall=mat('wall', 'eee8dd', .85), col=mat('col', 'd9d2c5' if use != 'shell' else 'a9a59d', .8), core=mat('core', 'd8c8ab', .7), ceil=mat('ceil', 'f2eee6' if use != 'shell' else 'aaa69e', .9),
         wood=wood('wood', '94694a', '755035'), woodv=wood('woodv', '94694a', '755035', .42, (14, 1.2, 14)), woodz=wood('woodz', '94694a', '755035', .42, (14, 14, 1.2)), white=mat('white', 'f1eee7', .35), dark=mat('dark', '2a2724', .45), bronze=mat('bronze', 'b58a52', .28, 1), teal=mat('teal', '3f5a58', .8), brick=mat('brick', '9a6844', .55), sand=mat('sand', 'cbbb9d', .9), sofa=mat('sofa', '7a6a58', .95), stone=mat('stone', 'b7aa96', .25),
         steel=mat('steel', 'b9bcbc', .3, .85), leaf=mat('leaf', '46683a', .55, Subsurface_Weight=.1), leaf2=mat('leaf2', '5f8347', .55), pot=mat('pot', '4a433b', .7), black=mat('black', '17161a', .15), glow=emit('glow', 'ffe9cb', 9 if not CUT else 2), bulb=emit('bulb', 'ffdca8', 14), screen=emit('screen', 'e9eef0', 1.0), glass=glass('glass', 'e8f2f0', 1.45), pane=glass('pane', 'eef5f3', 1.4), mull=mat('mull', '2b2622', .4, .6), grass=mat('grass', '7f8c62', 1), road=mat('road', '55534f', .95), trunk=mat('trunk', '5b4634', .9))
groups = {}
def box(u0, v0, u1, v1, h, m, y=0, bev=0.0):
    if m == 'wood' and h > 1 and h > max(abs(u1 - u0), abs(v1 - v0)) * .3: m = 'woodz'
    elif m == 'wood' and abs(v1 - v0) > abs(u1 - u0): m = 'woodv'
    groups.setdefault((m, bev), []).append((min(u0, u1), min(v0, v1), y, max(u0, u1), max(v0, v1), y + h))
def flush():
    for (m, bev), bs in groups.items():
        vs, fs = [], []
        for a, b, c_, d, e, f in bs:
            i = len(vs); x0, x1, y0, y1, z0, z1 = a * F, d * F, -e * F, -b * F, c_ * F, f * F
            vs += [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
            fs += [(i, i + 3, i + 2, i + 1), (i + 4, i + 5, i + 6, i + 7), (i, i + 1, i + 5, i + 4), (i + 1, i + 2, i + 6, i + 5), (i + 2, i + 3, i + 7, i + 6), (i + 3, i, i + 4, i + 7)]
        me = bpy.data.meshes.new(m); me.from_pydata(vs, [], fs); me.materials.append(M[m]); ob = bpy.data.objects.new(m, me); sc.collection.objects.link(ob)
        if bev:
            md = ob.modifiers.new('b', 'BEVEL'); md.width = bev * F; md.segments = 3; md.limit_method = 'ANGLE'
            for p in me.polygons: p.use_smooth = True
            ob.modifiers.new('w', 'WEIGHTED_NORMAL')
    groups.clear()
def cyl(u, v, y, h, r, m, r2=None, n=24):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r * F, radius2=(r if r2 is None else r2) * F, depth=h * F, location=(u * F, -v * F, (y + h / 2) * F)); o = bpy.context.object; o.data.materials.append(M[m])
    for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
    return o
SL = [(0, 0), (40.5, 0), (40.5, 34.22), (36.5, 34.22), (36.5, 60.47), (40.5, 60.47), (40.5, 94.5), (0, 94.5)]
def plate(z, t, m):
    n = len(SL); vs = [(u * F, -v * F, z * F) for u, v in SL] + [(u * F, -v * F, (z + t) * F) for u, v in SL]
    fs = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], fs); me.materials.append(M[m]); me.validate(); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o)
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
plate(-.05, .05, 'floor'); plate(-1.3, 1.24, 'slab')
for a in [[1, 5.01, 2.24, 7.01], [23.25, 5.01, 24.49, 7.27], [35.5, 5.01, 36.5, 7.01], [1, 19.14, 3, 20.15], [35.5, 32.22, 36.5, 34.22], [23.25, 32.72, 24.49, 34.98], [1, 33.5, 3, 34.5], [1, 47.77, 3, 48.77], [23.25, 47.22, 24.49, 49.23], [1, 60.25, 3, 61.25], [23.25, 58.97, 24.49, 61.21], [35.5, 60.47, 36.5, 62.47], [1, 75, 3, 76], [23.25, 87.27, 24.49, 89.51], [35.5, 87.51, 36.5, 89.51], [1, 88.51, 3, 89.51]]: box(*a, WH + (.02 if CUT else 0), 'col', 0, .04)
for a in [[0, 5, .38, 94.5], [0, 94.1, 40.5, 94.5], [40.1, 60.47, 40.5, 94.1], [40.1, 5, 40.5, 34.2], [36.5, 33.8, 40.1, 34.2], [36.5, 60.47, 40.1, 60.85]]: box(*a, WH, 'wall')
for a in [[23.75, 33.5, 36.5, 34.2], [23.75, 34.2, 24.15, 40.4], [28.9, 34.2, 29.6, 40.4], [35.7, 34.2, 36.5, 40.4], [24.15, 39.6, 25.7, 40.4], [23.75, 45.4, 24.5, 61.2], [24.5, 60.5, 36.5, 61.2], [35.7, 45.4, 36.5, 60.5]]: box(*a, WH, 'core')
box(30.7, 39.6, 34.6, 40, min(7, WH), 'steel')
for i in range(10): box(30.6, 46 + i, 35.7, 47 + i, .5 + i * .5 if .5 + i * .5 < WH else WH, 'stone')
if not CUT: box(23.75, 33.5, 36.5, 61.2, .3, 'ceil', CEIL - .3)
# glass front and its short returns
box(.38, .14, 40.1, .2, WH, 'glass'); box(.1, .2, .16, 5, WH, 'glass'); box(40.34, .2, 40.4, 5, WH, 'glass')
for i in range(9): u = .3 + i * 4.97; box(u - .1, 0, u + .1, .42, WH, 'mull')
box(0, 0, 40.5, .42, .3, 'mull'); 
if not CUT: box(0, 0, 40.5, .42, .5, 'mull', CEIL - .5)
for v in (0.2, 4.9): box(0, v, .3, v + .2, WH, 'mull'); box(40.2, v, 40.5, v + .2, WH, 'mull')
data = json.load(open(__file__.rsplit('/', 1)[0] + '/fitouts.json'))[use]['items']
def chair(u, v, m, d, side):
    q = lambda a, b, e, f, h, mm, y, bv=.06: (box(u + a, v + b * (d or 1), u + e, v + f * (d or 1), h, mm, y, bv) if d else box(u + b * side, v + a, u + f * side, v + e, h, mm, y, bv))
    q(-.78, -.78, .78, .72, .24, m, 1.4, .1); q(-.74, .62, .74, .84, 1.35, m, 1.72, .09)
    for a in (-.66, .58):
        for b in (-.66, .6): q(a, b, a + .09, b + .09, 1.4, 'dark', 0, 0)
def leafy(u, v, s):
    cyl(u, v, 0, 1.5 * s, .62 * s, 'pot', .78 * s); vs = {'leaf': [], 'leaf2': []}; fs = {'leaf': [], 'leaf2': []}
    for i in range(70):
        a = random.uniform(0, 6.283); L = random.uniform(1.5, 3.1) * s; up = random.uniform(.25, 1.25); w = random.uniform(.16, .3) * s; k = 'leaf' if random.random() < .6 else 'leaf2'; n = 6; base = len(vs[k]); z0 = 1.4 * s + random.uniform(0, 1.3) * s
        for j in range(n + 1):
            t = j / n; r = L * t * math.cos(up) ; z = z0 + L * t * math.sin(up) - 1.1 * s * t * t; ww = w * math.sin(math.pi * min(.98, .08 + t * .92)); cx, cy = u + r * math.cos(a), v + r * math.sin(a)
            for sg in (-1, 1): vs[k].append(((cx - sg * ww * math.sin(a)) * F, -(cy + sg * ww * math.cos(a)) * F, z * F))
            if j: b = base + 2 * j; fs[k].append((b - 2, b - 1, b + 1, b))
    for k in vs:
        me = bpy.data.meshes.new(k); me.from_pydata(vs[k], [], fs[k]); me.materials.append(M[k]); [setattr(p, 'use_smooth', True) for p in me.polygons]; sc.collection.objects.link(bpy.data.objects.new(k, me))
for it in data:
    t = it[0]
    if t == 'b':
        _, u0, v0, u1, v1, h, m, y = it; box(u0, v0, u1, v1, min(h, WH - y) if CUT and h + y > WH else h, m, y, .03 if m not in ('pane',) else 0) if y < WH or not CUT else None
    elif t == 'c': chair(*it[1:])
    elif t == 'w':
        _, u, v, n, m, d = it
        for i in range(n): x = u + i * 2.05; box(x, v - .8, x + 1.8, v + .75, .28, m, 1.35, .1); box(x, v + .66 * d, x + 1.8, v + .9 * d, 1.35, m, 1.68, .09)
        box(u - .1, v - .1, u + n * 2.05 - .15, v + .1, .14, 'dark', 1.18); [box(u + a, v - .6, u + a + .12, v + .6, 1.2, 'dark') for a in (.7, n * 2.05 - 1.1)]
    elif t == 'd':
        _, u0, v0, u1, v1, m = it; box(u0, v0, u1, v1, .14, m, 2.3, .03); g = min(.18, (v1 - v0) * .1)
        for a in (u0 + .12, u1 - .24):
            for b in (v0 + g, v1 - g - .12): box(a, b, a + .12, b + .12, 2.3, 'dark')
    elif t == 'g':
        _, u0, v0, u1, v1 = it; box(u0, v0, u1, v1, min(8.4, WH), 'glass'); hor = u1 - u0 > v1 - v0; L = (u1 - u0) if hor else (v1 - v0); n = max(1, round(L / 4.2))
        for i in range(n + 1):
            a = i * L / n; (box(u0 + a - .06, v0 - .06, u0 + a + .06, v1 + .06, min(8.4, WH), 'mull') if hor else box(u0 - .06, v0 + a - .06, u1 + .06, v0 + a + .06, min(8.4, WH), 'mull'))
        for y in ((0,) if CUT else (0, 8.3)): box(u0 - .05, v0 - .05, u1 + .05, v1 + .05, .14, 'mull', y)
        if not CUT: box(u0, v0, u1, v1, CEIL - 8.4, 'wall', 8.44)
    elif t == 's': box(*it[1:5], WH, 'wall')
    elif t == 'p': leafy(*it[1:])
    elif t == 'r': box(*it[1:5], .05, it[5], 0, 0)
    elif t == 'x': 
        _, u0, v0, u1, v1, y, h = it
        if h > 2: box(u0 - .12, v0 - .02, u1 + .12, v1 + .02, h + .24, 'black', y - .12) if not CUT or y + h < WH + 4 else None; (box(u0, v0 - .05, u1, v1 + .05, h, 'screen', y) if u1 - u0 > v1 - v0 else box(u0 - .05, v0, u1 + .05, v1, h, 'screen', y))
        else: box(u0, v0, u1, v1, h, 'black', y, .02); box((u0 + u1) / 2 - .12, v0, (u0 + u1) / 2 + .12, v1, y - 2.44, 'dark', 2.44) if y < 3 else None
    elif t == 'l' and not CUT:
        u, v = it[1:3]; cyl(u, v, 6.9, .7, .62, 'bronze', .2); cyl(u, v, 6.88, .06, .5, 'bulb'); cyl(u, v, 7.6, CEIL - 7.6, .02, 'dark', n=8)
if not CUT:
    plate(CEIL, .3, 'ceil')
    if use == 'shell':
        for v in (5.5, 19.6, 34, 48.3, 60.7, 75.5, 89): box(.4, v, 40 if v < 34 or v > 61 else 23.7, v + 1, 1.3, 'ceil', CEIL - 1.3)
        for u in (1.2, 23.4): box(u, 5, u + 1, 94, 1.3, 'ceil', CEIL - 1.3)
    else:
        for u0, u1, v0, v1 in [(3, 38, 8.4, 32), (3, 22, 37, 60), (3, 38, 64.5, 92)]:
            v = v0
            while v < v1: box(u0, v, u1, v + .28, .07, 'glow', CEIL - .07); v += 6
    box(-400, -420, 440, 120, .2, 'grass', -13.2); box(-400, -62, 440, 0, .22, 'road', -13.2)
    for i in range(34):
        u = -190 + i * 13 + random.uniform(-4, 4); v = -118 - random.uniform(0, 46); h = random.uniform(15, 27); cyl(u, v, -13, h * .5, .6, 'trunk')
        for k in range(5):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=h * .23 * F, location=((u + random.uniform(-5, 5)) * F, -(v + random.uniform(-5, 5)) * F, (-13 + h * random.uniform(.5, .85)) * F)); o = bpy.context.object; o.data.materials.append(M['leaf' if k % 2 else 'leaf2']); d = o.modifiers.new('d', 'DISPLACE'); tx = bpy.data.textures.new('t', 'CLOUDS'); tx.noise_scale = .7; d.texture = tx; d.strength = 1.0
flush()
if not CUT:
    hz = bpy.data.materials.new('haze'); hz.use_nodes = True; n = hz.node_tree.nodes; n.clear(); o_ = n.new('ShaderNodeOutputMaterial'); tr = n.new('ShaderNodeBsdfTransparent'); em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = lin('f3f4ef'); em.inputs[1].default_value = 1.5; mx = n.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .5; lk = hz.node_tree.links; lk.new(tr.outputs[0], mx.inputs[1]); lk.new(em.outputs[0], mx.inputs[2]); lk.new(mx.outputs[0], o_.inputs[0])
    me = bpy.data.meshes.new('hz'); me.from_pydata([(-60 * F, 20 * F, -30 * F), (100 * F, 20 * F, -30 * F), (100 * F, 20 * F, 60 * F), (-60 * F, 20 * F, 60 * F)], [], [(0, 1, 2, 3)]); me.materials.append(hz); ho = bpy.data.objects.new('hz', me); sc.collection.objects.link(ho); ho.visible_shadow = False; ho.visible_diffuse = False
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.clip_end = 1000
def look(p, t, lens, sh=0):
    a = Vector((p[0] * F, -p[1] * F, p[2] * F)); b = Vector((t[0] * F, -t[1] * F, t[2] * F)); co.location = a; co.rotation_euler = (b - a).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens; cam.shift_y = sh
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
if CUT:
    bg.inputs[0].default_value = lin('efe6d8'); bg.inputs[1].default_value = .55
    look((-66, -62, 96), (17.2, 49.0, -4), 54)
    s = bpy.data.lights.new('s', 'SUN'); s.energy = 3.4; s.angle = .045; s.color = (1, .93, .82); so = bpy.data.objects.new('s', s); so.rotation_euler = (math.radians(44), math.radians(-14), math.radians(-128)); sc.collection.objects.link(so)
    sc.render.film_transparent = True
else:
    sky = w.node_tree.nodes.new('ShaderNodeTexSky')
    try: sky.sky_type = 'MULTIPLE_SCATTERING'
    except Exception: pass
    sky.sun_elevation = math.radians(38); sky.sun_rotation = math.radians(250); sky.sun_disc = True; sky.sun_intensity = .35
    w.node_tree.links.new(sky.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .17
    E = {'bank': ((22.6, 31.6, 5.2), (13.5, 6, 4.3), 19), 'lab': ((24.4, 32.4, 5.2), (11, 8, 4.1), 19), 'coach': ((18.7, 32.2, 5.4), (7.6, 8, 4.0), 19), 'office': ((25.8, 31.8, 5.3), (12.5, 8, 4.0), 19), 'showroom': ((12.9, 34.6, 5.6), (17.5, 5, 3.9), 18), 'cafe': ((22.0, 32.6, 5.2), (15, 5, 4.0), 19), 'shell': ((8, 60, 5.4), (20, 5, 5.0), 19)}
    E2 = {'cafe': ((22.2, 47.5, 5.2), (8, 70, 4.4), 20), 'lab': ((21.8, 63.2, 5.2), (6, 84, 4.0), 19), 'coach': ((22, 41.5, 5.2), (7, 52, 4), 19), 'office': ((22, 40.4, 5.2), (6, 53, 3.8), 19)}
    look(*(E2 if view == 'eye2' else E)[use])
    for u, v in [(11, 14), (30, 14), (11, 26), (30, 26), (11, 44), (11, 56), (11, 72), (31, 72), (11, 86), (31, 86)]:
        a = bpy.data.lights.new('a', 'AREA'); a.shape = 'RECTANGLE'; a.size = 9 * F; a.size_y = 6 * F; a.energy = 26 if use != "shell" else 52; a.color = (1, .9, .76); o = bpy.data.objects.new('a', a); o.location = (u * F, -v * F, (CEIL - .25) * F); o.visible_camera = False; o.visible_glossy = False; sc.collection.objects.link(o)
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = W, H; cy = sc.cycles; cy.samples = S; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .025; cy.max_bounces = 8; cy.transparent_max_bounces = 24; cy.diffuse_bounces = 4; cy.sample_clamp_indirect = 6; cy.caustics_reflective = False
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast' if not CUT else 'AgX - Punchy'
sc.view_settings.exposure = .35 if CUT else (.55 if use != 'shell' else .95)
r.filepath = out; bpy.ops.render.render(write_still=True); print('WROTE', out)
