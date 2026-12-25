"""3D furniture for the revised layout (variant 'N'), driven by layout2.UNITS so the plan sheets and the renders cannot disagree.
M(name) is scene.M (returns a Mesh with box / cyl / sph); z arguments are floor-top heights."""
import math
import decor as D
import layout2 as L
from decor import chair, pendant, planter, round_table, tabletop_dressing, SEAT_COLS

CAB_H = 9.0                      # glass cabin height above the floor (the slab soffit is about 10'-4")
BACK = {'BQ': 'N', 'BK': 'E'}    # which side of a fixed banquette is its backrest


def _c(r): return ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)


def _near(pt, r):
    return (min(max(pt[0], r[0]), r[2]), min(max(pt[1], r[1]), r[3]))


def _dir(frm, to):
    du, dv = to[0] - frm[0], to[1] - frm[1]
    if abs(du) >= abs(dv): return (1, 0) if du > 0 else (-1, 0)
    return (0, 1) if dv > 0 else (0, -1)


def _inside(a, b, tol=0.05):
    return a[0] >= b[0] - tol and a[1] >= b[1] - tol and a[2] <= b[2] + tol and a[3] <= b[3] + tol


class Fr:
    """local frame of a seat: s runs along the back, t runs from the front (0) to the back (Dp)"""
    def __init__(s, rect, axis, side):
        a, b, c, d = rect; s.axis, s.side = axis, side
        if axis == 'v': s.Ls, s.Dp = d - b, c - a; s.o = (a if side > 0 else c, b)
        else: s.Ls, s.Dp = c - a, d - b; s.o = (a, b if side > 0 else d)

    def box(s, M, s0, s1, t0, t1, z0, z1):
        if s.axis == 'v':
            us = (s.o[0] + s.side * t0, s.o[0] + s.side * t1); vs = (s.o[1] + s0, s.o[1] + s1)
        else:
            us = (s.o[0] + s0, s.o[0] + s1); vs = (s.o[1] + s.side * t0, s.o[1] + s.side * t1)
        M.box(min(us), min(vs), z0, max(us), max(vs), z1)


def _backside(rect, back):
    bu, bv = _c(back); cu, cv = _c(rect)
    if (back[2] - back[0]) < (back[3] - back[1]):
        return 'v', (1 if bu > cu else -1)
    return 'u', (1 if bv > cv else -1)


# ------------------------------------------------------------------------------------------------ pieces
def sofa(M, rect, back, z, col='boucle', pillows=('velvet_rust', 'mustard')):
    ax, sd = _backside(rect, back); f = Fr(rect, ax, sd); Ls, Dp = f.Ls, f.Dp
    f.box(M(col), 0.0, Ls, 0.0, Dp, z + 0.3, z + 1.3)
    f.box(M(col), 0.0, Ls, Dp - 0.75, Dp, z + 1.3, z + 2.85)
    for (s0, s1) in ((0.0, 0.42), (Ls - 0.42, Ls)): f.box(M(col), s0, s1, 0.0, Dp - 0.75, z + 1.3, z + 1.95)
    n = max(1, round((Ls - 0.84) / 2.5)); w = (Ls - 0.84) / n
    for k in range(n):
        s0 = 0.42 + k * w + 0.03; s1 = 0.42 + (k + 1) * w - 0.03
        f.box(M('boucle'), s0, s1, 0.04, Dp - 0.8, z + 1.3, z + 1.62)
        f.box(M('boucle'), s0 + 0.04, s1 - 0.04, Dp - 1.3, Dp - 0.75, z + 1.62, z + 2.55)
    for k, pc in enumerate(pillows):
        sc = 0.6 if k % 2 == 0 else Ls - 1.7
        f.box(M(pc), sc, sc + 1.0, Dp - 1.5, Dp - 1.05, z + 1.65, z + 2.55)
    for (s0, s1, t0, t1) in ((0.05, 0.25, 0.05, 0.25), (Ls - 0.25, Ls - 0.05, 0.05, 0.25), (0.05, 0.25, Dp - 0.25, Dp - 0.05), (Ls - 0.25, Ls - 0.05, Dp - 0.25, Dp - 0.05)):
        f.box(M('brass'), s0, s1, t0, t1, z, z + 0.3)


def armchair(M, rect, face, z, col='velvet_olive'):
    cu, cv = _c(rect)
    def rb(m, a0, b0, z0, a1, b1, z1): D.rbox(M(m), cu, cv, face, a0, b0, z + z0, a1, b1, z + z1)
    for (a, b) in ((-0.95, -0.9), (0.95, -0.9), (-0.95, 0.95), (0.95, 0.95)): rb('brass', a - 0.05, b - 0.05, 0, a + 0.05, b + 0.05, 0.35)
    rb(col, -1.1, -1.0, 0.35, 1.1, 1.1, 1.2)
    rb(col, -0.88, -0.75, 1.2, 0.88, 1.05, 1.58)
    rb(col, -1.1, -1.1, 1.2, 1.1, -0.65, 2.85)
    for s in (-1, 1): rb(col, s * 0.88 if s > 0 else -1.1, -0.65, 1.2, 1.1 if s > 0 else -0.88, 1.1, 1.95)


def coffee_rect(M, r, z, h=1.4):
    M('marble').box(r[0], r[1], z + h, r[2], r[3], z + h + 0.14)
    M('brass').box(r[0] + 0.05, r[1] + 0.05, z + h - 0.05, r[2] - 0.05, r[3] - 0.05, z + h)
    for (a, b) in ((r[0] + 0.18, r[1] + 0.18), (r[2] - 0.28, r[1] + 0.18), (r[0] + 0.18, r[3] - 0.28), (r[2] - 0.28, r[3] - 0.28)):
        M('brass').box(a, b, z, a + 0.1, b + 0.1, z + h - 0.05)
    cu, cv = _c(r)
    M('ceramic').cyl(cu, cv, z + h + 0.14, z + h + 0.52, 0.16, n=10, r2=0.1); M('leafs2').sph(cu, cv, z + h + 0.78, 0.26, seg=7, rings=4)


def fire_table(M, r, z):
    a, b, c, d = r; h = 1.45
    M('basalt').box(a, b, z, c, d, z + h)
    M('brass').box(a - 0.04, b - 0.04, z + h, c + 0.04, d + 0.04, z + h + 0.1)
    M('basalt').box(a + 0.35, b + 0.35, z + h + 0.1, c - 0.35, d - 0.35, z + h + 0.28)
    M('emit_warm').box(a + 0.7, b + 0.7, z + h + 0.28, c - 0.7, d - 0.7, z + h + 0.62)


def table_rect(M, r, z, h=2.35):
    a, b, c, d = r
    M('walnut').box(a, b, z + h, c, d, z + h + 0.15)
    M('brass').box(a + 0.05, b + 0.05, z + h - 0.05, c - 0.05, d - 0.05, z + h)
    if (c - a) >= (d - b):
        for u in (a + 0.9, c - 1.0): M('steel').box(u, b + 0.25, z, u + 0.1, d - 0.25, z + h - 0.05)
    else:
        for v in (b + 0.9, d - 1.0): M('steel').box(a + 0.25, v, z, c - 0.25, v + 0.1, z + h - 0.05)


def banquette(M, r, z, back_side):
    ax, sd = {'N': ('u', -1), 'S': ('u', 1), 'E': ('v', 1), 'W': ('v', -1)}[back_side]
    f = Fr(r, ax, sd); Ls, Dp = f.Ls, f.Dp
    f.box(M('walnut'), 0.0, Ls, 0.0, Dp, z, z + 1.3)
    n = max(1, round(Ls / 2.4)); w = Ls / n
    for k in range(n):
        s0, s1 = k * w + 0.03, (k + 1) * w - 0.03
        col = 'leather' if k % 2 == 0 else 'velvet_rust'
        f.box(M(col), s0, s1, 0.0, Dp - 0.5, z + 1.3, z + 1.65)
        f.box(M(col), s0, s1, Dp - 0.5, Dp, z + 1.3, z + 3.1)
    f.box(M('brass'), 0.0, Ls, Dp - 0.5, Dp, z + 3.1, z + 3.16)


def bar(M, r, z, side, h=3.4):
    a, b, c, d = r
    M('basalt').box(a, b, z, c, d, z + h)
    ta, tb, tc, td = a - 0.08, b - 0.08, c + 0.08, d + 0.08
    o = 0.32
    if side == 'S': td = d + o
    elif side == 'N': tb = b - o
    elif side == 'E': tc = c + o
    else: ta = a - o
    M('marble').box(ta, tb, z + h, tc, td, z + h + 0.15)
    if side in 'NS':
        v0, v1 = (d, d + 0.07) if side == 'S' else (b - 0.07, b)
        for k in range(int((c - a) / 0.4)): M('walnut').box(a + 0.08 + k * 0.4, v0, z, a + 0.28 + k * 0.4, v1, z + h)
        fv = d + 0.16 if side == 'S' else b - 0.24
        M('brass').box(a, fv, z + 0.4, c, fv + 0.08, z + 0.5)
    else:
        u0, u1 = (c, c + 0.07) if side == 'E' else (a - 0.07, a)
        for k in range(int((d - b) / 0.4)): M('walnut').box(u0, b + 0.08 + k * 0.4, z, u1, b + 0.28 + k * 0.4, z + h)


def backbar(M, r, z):
    b = r
    M('walnut').box(b[0], b[1], z, b[2], b[3], z + 3.2); M('marble').box(b[0] - 0.05, b[1] - 0.1, z + 3.2, b[2] + 0.05, b[3], z + 3.3)
    M('walnut').box(b[0], b[3] - 0.15, z + 3.3, b[2], b[3], z + 7.4)
    M('emit_led').box(b[0] + 0.3, b[3] - 0.18, z + 3.5, b[2] - 0.3, b[3] - 0.15, z + 7.1)
    n = int((b[2] - b[0] - 1.0) / 0.9)
    for sz in (4.4, 5.6, 6.8):
        M('brass').box(b[0] + 0.2, b[1] + 0.2, z + sz, b[2] - 0.2, b[3] - 0.15, z + sz + 0.06)
        for k in range(n):
            M('bottle' if k % 3 else 'ceramic').cyl(b[0] + 0.7 + k * 0.9, b[1] + 0.5, z + sz + 0.06, z + sz + 0.66 + 0.1 * (k % 3), 0.12, n=8, r2=0.1)


def daybed(M, r, pillow, z, canopy=True):
    a, b, c, d = r
    M('walnut').box(a, b, z + 0.45, c, d, z + 1.0)
    for (u, v) in ((a + 0.1, b + 0.1), (c - 0.2, b + 0.1), (a + 0.1, d - 0.2), (c - 0.2, d - 0.2)): M('brass').box(u, v, z, u + 0.1, v + 0.1, z + 0.45)
    M('boucle').box(a + 0.05, b + 0.05, z + 1.0, c - 0.05, d - 0.05, z + 1.55)
    if pillow:
        pa, pb, pc, pd = pillow; w = (pc - pa) / 2
        M('velvet_rust').box(pa + 0.1, pb + 0.08, z + 1.55, pa + w - 0.05, pd + 0.1, z + 2.35); M('mustard').box(pa + w + 0.05, pb + 0.08, z + 1.55, pc - 0.1, pd + 0.1, z + 2.35)
    if canopy:
        for (u, v) in ((a - 0.05, b - 0.05), (c - 0.05, b - 0.05), (a - 0.05, d - 0.05), (c - 0.05, d - 0.05)): M('bronze').box(u, v, z, u + 0.14, v + 0.14, z + 7.4)
        M('bronze').box(a - 0.1, b - 0.1, z + 7.3, c + 0.1, d + 0.1, z + 7.45)
        M('fabric').box(a - 0.6, b - 0.6, z + 7.45, c + 0.6, d + 0.6, z + 7.55)


def floor_lamp(M, u, v, z):
    M('brass').cyl(u, v, z, z + 5.4, 0.04, n=6); M('brass').cyl(u, v, z, z + 0.06, 0.4, n=12); M('emit_warm').cyl(u, v, z + 5.0, z + 5.7, 0.45, n=14, r2=0.35)


# ------------------------------------------------------------------------------------------------ the glass cabin
def cabin(M, u, z, idx):
    gl = next(p[1] for p in u['parts'] if p[0] == 'GL'); dr = next(p for p in u['parts'] if p[0] == 'DR')
    a, b, c, d = gl; side, cc, w = dr[1], dr[2], dr[3]; zt = z + CAB_H; gt = 0.07; mt = 0.17
    M('rug').box(a + 0.1, b + 0.1, z, c - 0.1, d - 0.1, z + 0.06)
    M('white').box(a - 0.2, b - 0.2, zt, c + 0.2, d + 0.2, zt + 0.3); M('bronze').box(a - 0.22, b - 0.22, zt + 0.3, c + 0.22, d + 0.22, zt + 0.4)
    faces = {'N': ('u', b, a, c), 'S': ('u', d, a, c), 'W': ('v', a, b, d), 'E': ('v', c, b, d)}

    def bx(m, ax, fixed, p0, p1, z0, z1, t=gt, off=0.0):
        if ax == 'u': M(m).box(p0, fixed + off - t / 2, z0, p1, fixed + off + t / 2, z1)
        else: M(m).box(fixed + off - t / 2, p0, z0, fixed + off + t / 2, p1, z1)

    for nm, (ax, fixed, lo, hi) in faces.items():
        outward = {'N': -1, 'S': 1, 'W': -1, 'E': 1}[nm]
        pts = [lo, hi]; solid = [(lo, hi)]
        if nm == side:
            o0, o1 = cc - w / 2, cc + w / 2; solid = [(lo, o0), (o1, hi)]
        for (s0, s1) in solid:
            n = max(1, math.ceil((s1 - s0) / 3.3)); step = (s1 - s0) / n
            for k in range(n):
                p0, p1 = s0 + k * step, s0 + (k + 1) * step
                bx('glass', ax, fixed, p0 + mt / 2, p1 - mt / 2, z + 0.3, zt - 0.3)
                bx('bronze', ax, fixed, p0 + mt / 2, p1 - mt / 2, z + 3.4, z + 3.5, t=0.1)
                bx('bronze', ax, fixed, p0, p1, z, z + 0.3, t=mt)
            for k in range(n + 1): bx('bronze', ax, fixed, s0 + k * step - mt / 2, s0 + k * step + mt / 2, z, zt, t=mt)
        bx('bronze', ax, fixed, lo - mt / 2, hi + mt / 2, zt - 0.3, zt, t=mt)
        if nm == side:
            o0, o1 = cc - w / 2, cc + w / 2
            bx('glass', ax, fixed, o0, o1, z + 7.45, zt - 0.3); bx('bronze', ax, fixed, o0, o1, z + 7.3, z + 7.45, t=mt)
            p0 = o0 - 0.2; p1 = o0 + 1.85; off = outward * 0.16
            bx('glass', ax, fixed, p0 + 0.08, p1 - 0.08, z + 0.35, z + 7.2, t=gt, off=off)
            for (q0, q1) in ((p0, p0 + 0.08), (p1 - 0.08, p1)): bx('bronze', ax, fixed, q0, q1, z + 0.25, z + 7.25, t=0.1, off=off)
            bx('bronze', ax, fixed, p0, p1, z + 0.25, z + 0.38, t=0.1, off=off); bx('bronze', ax, fixed, p0, p1, z + 7.12, z + 7.25, t=0.1, off=off)
            hx = p1 - 0.3
            if ax == 'u': M('brass').cyl(hx, fixed + off + outward * 0.1, z + 2.6, z + 4.6, 0.04, n=6)
            else: M('brass').cyl(fixed + off + outward * 0.1, hx, z + 2.6, z + 4.6, 0.04, n=6)
            bx('steel', ax, fixed, o0 - 0.25, o1 + 0.25, z + 7.25, z + 7.32, t=0.1, off=off)
    # interior
    tg = [('R', p[2]) for p in u['parts'] if p[0] == 'R' and p[1] == 'table'] + [('C', (p[2][0], p[2][1], p[2][2])) for p in u['parts'] if p[0] == 'C' and p[1] == 'table']
    for p in u['parts']:
        if p[0] == 'R' and p[1] == 'table':
            r = p[2]; table_rect(M, r, z + 0.06, 2.35); cu, cv = _c(r); ln = max(r[2] - r[0], r[3] - r[1])
            for k in range(2 if ln > 6 else 1):
                off = (-0.55 if k == 0 else 0.55) * ln / 2 if ln > 6 else 0.0
                uu, vv = (cu, cv + off) if (r[3] - r[1]) > (r[2] - r[0]) else (cu + off, cv)
                tabletop_dressing(M, uu, vv, z + 0.06)
            M('steel').cyl(cu, cv, z + 0.06 + 2.5, z + 0.06 + 2.58, 0.28, n=14)
            # linear pendant
            if (r[3] - r[1]) > (r[2] - r[0]):
                ux0, ux1, vv0, vv1 = cu - 0.12, cu + 0.12, cv - ln * 0.32, cv + ln * 0.32
            else:
                ux0, ux1, vv0, vv1 = cu - ln * 0.32, cu + ln * 0.32, cv - 0.12, cv + 0.12
            for (qu, qv) in ((ux0 + 0.1, vv0 + 0.1), (ux1 - 0.1, vv1 - 0.1)): M('steel').cyl(qu, qv, z + 6.7, zt, 0.012, n=5)
            M('brass').box(ux0, vv0, z + 6.55, ux1, vv1, z + 6.7); M('emit_warm').box(ux0 + 0.03, vv0 + 0.03, z + 6.51, ux1 - 0.03, vv1 - 0.03, z + 6.55)
        elif p[0] == 'C' and p[1] == 'table':
            uu, vv, rr = p[2]; round_table(M, uu, vv, z + 0.06, rr, 'walnut'); tabletop_dressing(M, uu, vv, z + 0.06)
            pendant(M, uu, vv, z + 6.3, zt - (z + 6.3), r=0.65, ztop=zt)
    ci = 0
    for p in u['parts']:
        if p[0] == 'CH':
            pt = p[1]; best = None
            for (k, r) in tg:
                q = _near(pt, r) if k == 'R' else (r[0], r[1])
                dd = (q[0] - pt[0]) ** 2 + (q[1] - pt[1]) ** 2
                if best is None or dd < best[0]: best = (dd, q)
            f = _dir(pt, best[1]) if best else (0, 1)
            chair(M, pt[0], pt[1], z + 0.06, f, 'leather' if ci % 2 == 0 else 'velvet_teal', arms=False); ci += 1
    # wall screen on the blank end of the cabin is not drawn: the cabin is glass on all four faces


# ------------------------------------------------------------------------------------------------ generic units
def generic(M, u, z, ceil, umbrella=None, idx=0):
    parts = u['parts']; name = u['name']; high = (u['kind'] == 'high')
    tg = [('R', p[2]) for p in parts if p[0] == 'R' and p[1] in ('table', 'coffee', 'fire')] + [('C', p[2]) for p in parts if p[0] == 'C' and p[1] in ('table', 'high', 'coffee')]
    backs = [p[2] for p in parts if p[0] == 'R' and p[1] == 'sofaback']; pillows = [p[2] for p in parts if p[0] == 'R' and p[1] == 'pillow']
    stool_pts = [p[1] for p in parts if p[0] == 'ST']
    ci = 0
    for p in parts:
        t = p[0]
        if t == 'R':
            st, r = p[1], p[2]
            if st == 'table':
                table_rect(M, r, z, 3.4 if high else 2.35); cu, cv = _c(r); ln = max(r[2] - r[0], r[3] - r[1])
                base = 3.4 if high else 2.35
                for k in range(3 if ln > 8 else 1):
                    off = (k - 1) * 3.0 if ln > 8 else 0.0
                    uu, vv = (cu + off, cv) if (r[2] - r[0]) >= (r[3] - r[1]) else (cu, cv + off)
                    tabletop_dressing(M, uu, vv, z, h=base + 0.15)
                if ceil:
                    npd = 3 if ln > 8 else (2 if ln > 5.5 else 1)
                    for k in range(npd):
                        off = (k - (npd - 1) / 2) * 3.0 if npd > 1 else 0.0
                        uu, vv = (cu + off, cv) if (r[2] - r[0]) >= (r[3] - r[1]) else (cu, cv + off)
                        pendant(M, uu, vv, z + 6.0, ceil - (z + 6.0), r=0.5, ztop=ceil)
            elif st == 'coffee': coffee_rect(M, r, z)
            elif st == 'fire': fire_table(M, r, z)
            elif st == 'sofa':
                bk = next((b for b in backs if _inside(b, r)), None)
                if bk: sofa(M, r, bk, z, col='boucle', pillows=(('velvet_rust', 'mustard') if idx % 2 == 0 else ('velvet_olive', 'mustard')))
            elif st == 'arm':
                ct = _c(r); best = None
                for (k, q) in tg:
                    if k == 'R' and p is not None:
                        nq = _near(ct, q)
                    elif k == 'C': nq = (q[0], q[1])
                    else: continue
                    dd = (nq[0] - ct[0]) ** 2 + (nq[1] - ct[1]) ** 2
                    if dd > 0.01 and (best is None or dd < best[0]): best = (dd, nq)
                f = _dir(ct, best[1]) if best else (0, 1)
                armchair(M, r, f, z, 'velvet_olive' if idx % 2 == 0 else 'velvet_teal')
            elif st == 'banq': banquette(M, r, z, BACK[name])
            elif st == 'counter':
                if (min(r[2] - r[0], r[3] - r[1]) < 1.0): backbar(M, r, z)
                else:
                    best = None; cc = _c(r)
                    for sp in stool_pts:
                        dd = (sp[0] - cc[0]) ** 2 + (sp[1] - cc[1]) ** 2
                        if best is None or dd < best[0]: best = (dd, sp)
                    sd = {(1, 0): 'E', (-1, 0): 'W', (0, 1): 'S', (0, -1): 'N'}[_dir(cc, best[1])] if best else 'S'
                    bar(M, r, z, sd)
            elif st == 'daybed': daybed(M, r, pillows[0] if pillows else None, z)
        elif t == 'C':
            st, (uu, vv, rr) = p[1], p[2]
            if st == 'table':
                round_table(M, uu, vv, z, rr, 'marble' if idx % 2 == 0 else 'walnut'); tabletop_dressing(M, uu, vv, z)
                if umbrella: umbrella(uu, vv, z, 3.6)
            elif st == 'high':
                round_table(M, uu, vv, z, rr, 'marble', h=3.4); tabletop_dressing(M, uu, vv, z, h=3.4 + 0.12)
            elif st == 'coffee': round_table(M, uu, vv, z, rr, 'marble', h=1.45)
        elif t == 'CH':
            pt = p[1]; best = None
            for (k, q) in tg:
                nq = _near(pt, q) if k == 'R' else (q[0], q[1])
                dd = (nq[0] - pt[0]) ** 2 + (nq[1] - pt[1]) ** 2
                if best is None or dd < best[0]: best = (dd, nq)
            f = _dir(pt, best[1]) if best else (0, 1)
            chair(M, pt[0], pt[1], z, f, SEAT_COLS[(ci + idx) % 6], arms=(u['level'] == 'D' and name == 'DC' and False)); ci += 1
        elif t == 'ST':
            chair(M, p[1][0], p[1][1], z, (0, 1), SEAT_COLS[(ci + idx) % 3], stool=True); ci += 1


# ------------------------------------------------------------------------------------------------ the three levels
def cafe2(M, G, ZR, ZC):
    z = ZR + 0.1; ceil = ZC - 0.6
    D.cafe(M, G, ZR, ZC, [], new=True)                    # window bar, service counter, back bar, art (the old tables and west banquette are skipped)
    idx = 0
    for u in L.UNITS:
        if u['level'] != '4': continue
        if u['name'] == 'BAR': continue                   # window bar is drawn by decor.cafe
        if u['kind'] == 'cabin': cabin(M, u, z, idx)
        else: generic(M, u, z, ceil, None, idx)
        idx += 1
    M('rug').box(15.3, 40.5, z, 22.4, 50.6, z + 0.05); M('rug').box(15.2, 52.2, z, 22.4, 57.8, z + 0.05)
    floor_lamp(M, 15.6, 45.4, z)
    for (uu, vv) in ((1.8, 33.4), (14.7, 59.0), (21.5, 62.0)): planter(M, uu, vv, 1.3, 2.0, True, z)


def terrace2(M, G, ZR, umbrella):
    z = ZR + 0.08
    M('rug_b').box(4.8, 4.0, z, 17.5, 18.0, z + 0.04)
    idx = 0
    for u in L.UNITS:
        if u['level'] != 'T': continue
        generic(M, u, z, None, umbrella, idx); idx += 1
    for (uu, vv) in ((16.5, 2.4), (33.0, 3.2), (3.4, 27.0)): planter(M, uu, vv, 1.4, 2.0, True, z)


def deck2(M, G, zd):
    z = zd + 0.14
    M('rug_b').box(6.0, 34.0, z, 17.0, 40.0, z + 0.04)
    idx = 0
    for u in L.UNITS:
        if u['level'] != 'D': continue
        generic(M, u, z, None, None, idx); idx += 1
    for pg in G.PERGOLAS:
        for edge in (pg[1], pg[3]):
            n = int((pg[2] - pg[0]) / 1.3)
            for k in range(n + 1):
                uu = pg[0] + k * (pg[2] - pg[0]) / n
                M('emit_warm').sph(uu, edge + (0.3 if edge == pg[1] else -0.3), zd + 9.7, 0.11, seg=6, rings=4)
        for k in range(3):
            uu = pg[0] + (k + 1) * (pg[2] - pg[0]) / 4
            pendant(M, uu, (pg[1] + pg[3]) / 2, zd + 7.4, 2.4, r=0.5, ztop=zd + 10.0)
    for (uu, vv) in ((3.0, 53.0), (20.6, 53.0), (38.5, 57.5), (38.5, 70.0)): planter(M, uu, vv, 1.4, 2.0, True, z)
