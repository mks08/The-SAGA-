"""Furniture and fit-out for the 'I' (finished interiors) variant.  Everything is built from axis-aligned boxes/cylinders/spheres via scene.M.
Facing is one of four axis vectors (fu, fv) in plan (u east, v south)."""
import math, random
R = random.Random(5)
SEAT_COLS = ['velvet_rust', 'velvet_olive', 'boucle', 'leather', 'velvet_teal', 'mustard']

def rbox(M, cu, cv, f, a0, b0, z0, a1, b1, z1):
    """box in a chair frame: a = lateral, b = forward (towards where the sitter faces)"""
    fu, fv = f; lu, lv = -fv, fu
    p0 = (cu + a0 * lu + b0 * fu, cv + a0 * lv + b0 * fv); p1 = (cu + a1 * lu + b1 * fu, cv + a1 * lv + b1 * fv)
    M.box(p0[0], p0[1], z0, p1[0], p1[1], z1)

def chair(Mf, u, v, z, f, col, arms=False, stool=False):
    M = Mf
    if stool:
        M(col).cyl(u, v, z + 2.15, z + 2.4, 0.55, n=18)
        M('steel').cyl(u, v, z, z + 2.15, 0.07, n=8); M('steel').cyl(u, v, z + 0.9, z + 0.96, 0.5, n=14); M('steel').cyl(u, v, z, z + 0.08, 0.5, n=14)
        return
    for (a, b) in ((-0.58, -0.58), (0.58, -0.58), (-0.58, 0.58), (0.58, 0.58)):
        rbox(M('walnut'), u, v, f, a - 0.045, b - 0.045, z, a + 0.045, b + 0.045, z + 1.5)
    rbox(M('walnut'), u, v, f, -0.66, -0.66, z + 1.42, 0.66, 0.66, z + 1.52)                    # seat frame
    rbox(M(col), u, v, f, -0.62, -0.62, z + 1.52, 0.62, 0.62, z + 1.78)                          # seat cushion
    rbox(M(col), u, v, f, -0.6, -0.78, z + 1.8, 0.6, -0.64, z + 2.35)                            # back, lower
    rbox(M(col), u, v, f, -0.56, -0.86, z + 2.3, 0.56, -0.74, z + 2.9)                           # back, upper (slightly reclined)
    rbox(M('walnut'), u, v, f, -0.5, -0.6, z + 1.52, -0.44, -0.5, z + 2.3); rbox(M('walnut'), u, v, f, 0.44, -0.6, z + 1.52, 0.5, -0.5, z + 2.3)
    if arms:
        for s in (-1, 1): rbox(M('walnut'), u, v, f, s * 0.66 - 0.04, -0.6, z + 1.8, s * 0.66 + 0.04, 0.5, z + 2.05)

def pendant(M, u, v, z, drop, r=0.5, ztop=None):
    """brass cone shade with a warm glowing underside; cord up to the ceiling"""
    ztop = z + drop if ztop is None else ztop
    M('steel').cyl(u, v, z + 0.5, ztop, 0.012, n=5)
    M('brass').cyl(u, v, z, z + 0.55, r, n=18, r2=0.14)
    M('emit_warm').cyl(u, v, z - 0.02, z, r * 0.92, n=18)

def planter(M, u, v, w=1.3, h=2.0, tall=True, z=0.0):
    M('planter').box(u - w / 2, v - w / 2, z, u + w / 2, v + w / 2, z + h)
    M('brass').box(u - w / 2 - 0.02, v - w / 2 - 0.02, z + h - 0.06, u + w / 2 + 0.02, v + w / 2 + 0.02, z + h)
    for k in range(5):
        a = R.random() * 6.28; d = R.random() * w * 0.25
        M('leafs' if k % 2 else 'leafs2').sph(u + d * math.cos(a), v + d * math.sin(a), z + h + 0.7 + k * (0.55 if tall else 0.2), 0.75 - 0.05 * k, seg=14, rings=9)
    if tall:
        M('trunk').cyl(u, v, z + h, z + h + 1.6, 0.07, n=6)

def round_table(M, u, v, z, r, kind='marble', h=2.35):
    M(kind).cyl(u, v, z + h, z + h + 0.12, r, n=28)
    M('brass').cyl(u, v, z + h - 0.03, z + h, r + 0.03, n=28)
    M('steel').cyl(u, v, z, z + h, 0.11, n=10); M('steel').cyl(u, v, z, z + 0.07, 0.6 if r < 1.3 else 0.8, n=20)

def square_table(M, u, v, z, w, d, h=2.35):
    M('walnut').box(u - w / 2, v - d / 2, z + h, u + w / 2, v + d / 2, z + h + 0.14)
    M('brass').box(u - w / 2 + 0.05, v - d / 2 + 0.05, z + h - 0.05, u + w / 2 - 0.05, v + d / 2 - 0.05, z + h)
    for du in (-1, 1):
        for dv in (-1, 1):
            M('steel').box(u + du * (w / 2 - 0.22) - 0.05, v + dv * (d / 2 - 0.22) - 0.05, z, u + du * (w / 2 - 0.22) + 0.05, v + dv * (d / 2 - 0.22) + 0.05, z + h)

def tabletop_dressing(M, u, v, z, h=2.35 + 0.14):
    M('ceramic').cyl(u, v, z + h, z + h + 0.55, 0.11, n=10, r2=0.07)
    M('leafs2').sph(u, v, z + h + 0.75, 0.2, seg=7, rings=4)
    M('ceramic').cyl(u + 0.45, v + 0.2, z + h, z + h + 0.22, 0.09, n=10)
    M('emit_warm').cyl(u + 0.45, v + 0.2, z + h + 0.22, z + h + 0.3, 0.035, n=6)

def cafe_table(M, kind, u, v, z, idx, ceiling):
    """dispatch for COVERED/TERRACE tables of the geometry list"""
    col = SEAT_COLS[idx % len(SEAT_COLS)]; col2 = SEAT_COLS[(idx + 2) % len(SEAT_COLS)]
    N, S, E, W = (0, -1), (0, 1), (1, 0), (-1, 0)
    if kind == 'T4':
        if idx % 2 == 0:
            round_table(M, u, v, z, 1.6, 'marble' if idx % 4 == 0 else 'walnut')
            for (du, dv, f) in ((-1.2, 0, E), (1.2, 0, W), (0, -1.2, S), (0, 1.2, N)): chair(M, u + du * 1.0, v + dv * 1.0, z, f, col if (du or dv) and (du > 0 or dv > 0) else col2)
        else:
            square_table(M, u, v, z, 3.0, 3.0)
            for (du, dv, f) in ((-0.8, -1.55, S), (0.8, -1.55, S), (-0.8, 1.55, N), (0.8, 1.55, N)): chair(M, u + du, v + dv, z, f, col if dv < 0 else col2)
        tabletop_dressing(M, u, v, z)
        if ceiling: pendant(M, u, v, z + 6.1, ceiling - (z + 6.1), r=0.55, ztop=ceiling)
    elif kind == 'T2':
        round_table(M, u, v, z, 1.05, 'marble')
        chair(M, u - 1.55, v, z, E, col); chair(M, u + 1.55, v, z, W, col2)
        tabletop_dressing(M, u, v, z)
        if ceiling: pendant(M, u, v, z + 6.2, ceiling - (z + 6.2), r=0.4, ztop=ceiling)
    elif kind == 'LONG':
        w, d = 10.0, 3.0
        M('walnut').box(u - w / 2, v - d / 2, z + 2.3, u + w / 2, v + d / 2, z + 2.55)
        M('steel').box(u - w / 2 + 0.9, v - d / 2 + 0.2, z, u - w / 2 + 1.0, v + d / 2 - 0.2, z + 2.3); M('steel').box(u + w / 2 - 1.0, v - d / 2 + 0.2, z, u + w / 2 - 0.9, v + d / 2 - 0.2, z + 2.3)
        for i in range(5):
            chair(M, u - 4 + 2 * i, v - d / 2 - 0.85, z, S, SEAT_COLS[(i + idx) % 6]); chair(M, u - 4 + 2 * i, v + d / 2 + 0.85, z, N, SEAT_COLS[(i + idx + 3) % 6])
        for k in range(4):
            tabletop_dressing(M, u - 3.6 + k * 2.4, v + (0.2 if k % 2 else -0.2), z, h=2.55)
        M('walnut').box(u - 1.2, v - 0.55, z + 2.55, u + 1.2, v + 0.55, z + 2.65)
        if ceiling:
            for k in range(3): pendant(M, u - 3.2 + k * 3.2, v, z + 6.0, ceiling - (z + 6.0), r=0.5, ztop=ceiling)

def lounge(M, u, v, z, idx=0, indoor=True, ceiling=None):
    """compact lounge: boucle sofa along the back, two armchairs facing it, marble coffee table, rug, floor lamp"""
    M('rug').box(u - 3.4, v - 3.0, z, u + 3.4, v + 3.4, z + 0.05)
    M('rug_b').box(u - 3.0, v - 2.6, z + 0.05, u + 3.0, v + 3.0, z + 0.07)
    sx0, sx1, sv0, sv1 = u - 2.5, u + 2.5, v + 1.4, v + 3.2
    M('boucle').box(sx0, sv0, z + 0.3, sx1, sv1, z + 1.35)
    M('boucle').box(sx0, sv1 - 0.55, z + 1.35, sx1, sv1, z + 2.7)
    M('boucle').box(sx0 - 0.4, sv0, z + 0.3, sx0, sv1, z + 1.9); M('boucle').box(sx1, sv0, z + 0.3, sx1 + 0.4, sv1, z + 1.9)
    w3 = (sx1 - sx0 - 0.4) / 3
    for k in range(3): M('boucle').box(sx0 + 0.2 + k * w3, sv0 + 0.05, z + 1.35, sx0 + 0.2 + (k + 1) * w3 - 0.05, sv1 - 0.55, z + 1.62)
    for (c, uu) in (('velvet_rust', sx0 + 0.7), ('mustard', sx1 - 0.7), ('velvet_olive', u + 0.1)):
        M(c).box(uu - 0.5, sv1 - 1.15, z + 1.62, uu + 0.5, sv1 - 0.55, z + 2.45)
    M('steel').box(sx0, sv0, z, sx0 + 0.1, sv0 + 0.1, z + 0.3); M('steel').box(sx1 - 0.1, sv1 - 0.1, z, sx1, sv1, z + 0.3)
    for s in (-1, 1):
        chair(M, u + s * 1.5, v - 1.5, z, (0, 1), 'velvet_olive' if idx % 2 == 0 else 'velvet_teal', arms=True)
    round_table(M, u, v + 0.1, z, 1.0, 'marble', h=1.45)
    M('ceramic').cyl(u - 0.2, v + 0.1, z + 1.57, z + 1.85, 0.2, n=10, r2=0.13); M('leafs2').sph(u - 0.2, v + 0.1, z + 2.1, 0.28, seg=7, rings=4)
    M('emit_warm').cyl(u + 0.4, v - 0.15, z + 1.57, z + 1.67, 0.08, n=8)
    lu = u - 3.4 if indoor else u + 3.4
    M('brass').cyl(lu, v + 2.4, z, z + 5.4, 0.04, n=6); M('brass').cyl(lu, v + 2.4, z, z + 0.06, 0.4, n=12); M('emit_warm').cyl(lu, v + 2.4, z + 5.0, z + 5.7, 0.45, n=14, r2=0.35)
    if not indoor: planter(M, u + 3.5 if lu < u else u - 3.5, v + 2.4, 1.1, 1.5, True, z)

def exec_table(M, u, v, z, idx=0, ceiling=None):
    w, d = 7.0, 3.5
    M('walnut').box(u - w / 2, v - d / 2, z + 2.3, u + w / 2, v + d / 2, z + 2.5)
    M('brass').box(u - w / 2 + 0.05, v - d / 2 + 0.05, z + 2.25, u + w / 2 - 0.05, v + d / 2 - 0.05, z + 2.3)
    for du in (-1, 1): M('steel').box(u + du * (w / 2 - 0.5) - 0.07, v - d / 2 + 0.3, z, u + du * (w / 2 - 0.5) + 0.07, v + d / 2 - 0.3, z + 2.3)
    for i in range(4):
        chair(M, u - 2.2 + 1.45 * i, v - d / 2 - 0.9, z, (0, 1), SEAT_COLS[(i + idx) % 3 + 3] if False else 'leather', arms=False)
        chair(M, u - 2.2 + 1.45 * i, v + d / 2 + 0.9, z, (0, -1), 'leather', arms=False)
    chair(M, u - w / 2 - 0.95, v, z, (1, 0), 'leather', arms=True); chair(M, u + w / 2 + 0.95, v, z, (-1, 0), 'leather', arms=True)
    for k in range(3):
        M('ceramic').cyl(u - 2.0 + 2.0 * k, v, z + 2.5, z + 2.9, 0.11, n=10, r2=0.07); M('leafs2').sph(u - 2.0 + 2.0 * k, v, z + 3.1, 0.22, seg=7, rings=4)
        M('brass').cyl(u - 1.4 + 2.0 * k, v + 0.4, z + 2.5, z + 2.9, 0.09, n=8); M('emit_warm').cyl(u - 1.4 + 2.0 * k, v + 0.4, z + 2.9, z + 3.0, 0.04, n=6)

# ---------------------------------------------------------------- the café floor
def cafe(M, G, ZR, ZC, tables, new=False):
    z = ZR + 0.1; ceil = ZC - 0.6
    for i, (k, u, v, s) in enumerate(([] if new else tables)):
        if k == 'SOFA': lounge(M, u, v, z, i, True, ceil)
        else: cafe_table(M, k, u, v, z, i, ceil)
    # --- window bar on the front glass (view over the terrace to the road)
    wb = G.WINDOW_BAR; u0, u1, vb = wb['u0'], wb['u1'], wb['v']
    M('basalt').box(u0, vb, z, u1, vb + 1.4, z + 3.0)
    for k in range(int((u1 - u0) / 0.45)):
        M('walnut').box(u0 + 0.1 + k * 0.45, vb + 1.4, z, u0 + 0.28 + k * 0.45, vb + 1.46, z + 3.0)      # fluted front
    M('marble').box(u0 - 0.1, vb - 0.1, z + 3.0, u1 + 0.1, vb + 1.6, z + 3.15)
    M('brass').box(u0, vb + 1.52, z + 0.4, u1, vb + 1.6, z + 0.5)                                            # foot rail
    for k in range(wb['stools']):
        u = u0 + 1.2 + k * (u1 - u0 - 2.4) / (wb['stools'] - 1)
        chair(M, u, vb + 2.55, z, (0, -1), SEAT_COLS[k % 3], stool=True)
    for k in range(3): pendant(M, u0 + 2.4 + k * 4.2, vb + 0.7, z + 5.6, ceil - (z + 5.6), r=0.42, ztop=ceil)
    # --- service counter (customers on the north side, v < 64.5) + back bar
    c = G.COUNTER; b = G.BACKBAR
    M('basalt').box(c[0], c[1], z, c[2], c[3], z + 3.4)
    for k in range(int((c[2] - c[0]) / 0.4)):
        M('walnut').box(c[0] + 0.08 + k * 0.4, c[1] - 0.06, z, c[0] + 0.28 + k * 0.4, c[1], z + 3.4)       # fluted front, customer side
    M('marble').box(c[0] - 0.1, c[1] - 0.25, z + 3.4, c[2] + 0.1, c[3] + 0.05, z + 3.55)
    M('brass').box(c[0], c[1] - 0.27, z + 0.2, c[2], c[1] - 0.2, z + 0.28)
    for i in range(4):
        chair(M, c[0] + 1.6 + i * 3.1, c[1] - 1.2, z, (0, 1), SEAT_COLS[i % 3 + 0], stool=True)
    for i in range(4): pendant(M, c[0] + 1.4 + i * 3.2, 65.5, z + 5.4, ceil - (z + 5.4), r=0.4, ztop=ceil)
    # espresso machine, grinders, pastry case, cups
    M('steel').box(c[0] + 4.2, c[1] + 0.5, z + 3.55, c[0] + 6.4, c[3] - 0.2, z + 4.55); M('brass').box(c[0] + 4.2, c[1] + 0.45, z + 4.55, c[0] + 6.4, c[3] - 0.15, z + 4.62)
    for k in range(2): M('steel').cyl(c[0] + 7.0 + k * 0.6, 65.6, z + 3.55, z + 4.4, 0.22, n=10, r2=0.18)
    M('glass').box(c[2] - 4.2, c[1] + 0.25, z + 3.55, c[2] - 0.4, c[3] - 0.25, z + 4.55); M('marble').box(c[2] - 4.2, c[1] + 0.25, z + 3.55, c[2] - 0.4, c[3] - 0.25, z + 3.65)
    for k in range(5):
        M('mustard' if k % 2 else 'velvet_rust').cyl(c[2] - 3.7 + k * 0.7, 65.5, z + 3.65, z + 3.95, 0.24, n=10, r2=0.2)
    for k in range(5): M('ceramic').cyl(c[0] + 0.8 + k * 0.5, 65.2, z + 3.55, z + 3.75, 0.13, n=8)
    # back bar: base cabinet, three glass-and-brass shelves with bottles, a backlit panel
    M('walnut').box(b[0], b[1], z, b[2], b[3], z + 3.2); M('marble').box(b[0] - 0.05, b[1] - 0.1, z + 3.2, b[2] + 0.05, b[3], z + 3.3)
    M('walnut').box(b[0], b[3] - 0.15, z + 3.3, b[2], b[3], z + 7.4)
    M('emit_led').box(b[0] + 0.3, b[3] - 0.18, z + 3.5, b[2] - 0.3, b[3] - 0.15, z + 7.1)
    for sz in (4.4, 5.6, 6.8):
        M('brass').box(b[0] + 0.2, b[1] + 0.2, sz, b[2] - 0.2, b[3] - 0.15, sz + 0.06)
        for k in range(14):
            M('bottle' if k % 3 else 'ceramic').cyl(b[0] + 0.7 + k * 0.9, b[1] + 0.55, sz + 0.06, sz + 0.66 + 0.1 * (k % 3), 0.12, n=8, r2=0.1)
    if not new:
        # --- west glass: banquette run + planters
        M('walnut').box(0.9, 36.2, z, 2.6, 48.3, z + 1.3)
        for k in range(5):
            M('leather').box(0.95, 36.4 + k * 2.4, z + 1.3, 2.45, 38.6 + k * 2.4, z + 1.62); M('leather').box(0.95, 36.4 + k * 2.4, z + 1.62, 1.2, 38.6 + k * 2.4, z + 3.0)
            M(SEAT_COLS[k % 3]).box(1.3, 37.0 + k * 2.4, z + 1.62, 1.9, 37.8 + k * 2.4, z + 2.3)
        for (u, v) in ((1.8, 33.4), (1.8, 50.9), (1.8, 74.2), (39.1, 58.0), (39.1, 69.4), (20.4, 44.5), (21.5, 47.0)):
            planter(M, u, v, 1.3 if v != 44.5 else 1.2, 2.0, True, z)
    # --- art + sconces on the core's stone wall (east side of the west room)
    for k, (c0, c1, col) in enumerate(((41.5, 45.0, 'velvet_rust'), (46.0, 49.0, 'velvet_olive'), (50.0, 53.5, 'mustard'))):
        M('brass').box(23.6, c0 - 0.1, z + 3.1, 23.75, c1 + 0.1, z + 6.7)
        M(col).box(23.5, c0, z + 3.2, 23.65, c1, z + 6.6)
    for v in (43.3, 47.5, 51.7):
        M('emit_warm').box(23.45, v - 0.1, z + 7.3, 23.75, v + 0.1, z + 7.9)

# ---------------------------------------------------------------- the open terrace
def terrace(M, G, ZR, tables, umbrella):
    z = ZR + 0.08
    for i, (k, u, v, s) in enumerate(tables):
        cafe_table(M, k, u, v, z, i, None)
        if (int(u) // 9 + int(v) // 8) % 2 == 0: umbrella(u, v, z)
    for (u, v) in ((3.2, 1.0), (3.2, 27.0), (G.W - 4.0, 27.0)):
        planter(M, u, v, 1.4, 2.0, True, z)

# ---------------------------------------------------------------- the executive deck
def deck(M, G, zd):
    z = zd + 0.14
    for i, (k, u, v, s) in enumerate(G.DECK_TABLES):
        if k == 'SOFA': lounge(M, u, v, z, i, False)
        elif k == 'EXEC': exec_table(M, u, v, z, i)
    # string lights along both pergola frames
    for pg in G.PERGOLAS:
        for edge in (pg[1], pg[3]):
            n = int((pg[2] - pg[0]) / 1.3)
            for k in range(n + 1):
                u = pg[0] + k * (pg[2] - pg[0]) / n
                sag = 0.35 * math.sin(math.pi * ((k % 2) / 1.0) * 0.5) if False else 0.0
                M('emit_warm').sph(u, edge + (0.3 if edge == pg[1] else -0.3), zd + 9.7, 0.11, seg=6, rings=4)
        for k in range(3):
            u = pg[0] + (k + 1) * (pg[2] - pg[0]) / 4
            pendant(M, u, (pg[1] + pg[3]) / 2, zd + 7.4, 2.4, r=0.5, ztop=zd + 10.0)
    for (u, v) in ((3.0, 53.0), (20.6, 53.0), (38.5, 57.5), (38.5, 70.0), (3.0, 72.5)):
        planter(M, u, v, 1.4, 2.0, True, z)
