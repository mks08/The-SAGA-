"""SHRINEVA revised layout (13 Dec 2026): glass meeting cabins + mixed seating on the fourth floor, the open terrace and the executive deck.
All lengths in FEET in the shared frame of geom.py (u east, v south).  Every unit is a list of drawable parts so that the plan sheets and the
3D scene use the same data.  Parts:
   ('R', style, (u0, v0, u1, v1))   rectangle           ('C', style, (u, v, r))   circle
   ('CH', (u, v))                   chair (1.3 ft)      ('ST', (u, v))            stool (dia 1.2 ft)
   ('GL', (u0, v0, u1, v1))         glass cabin walls   ('DR', side, c, w)        sliding door on a cabin face (c = centre along the face)
"""
import math
import geom as G

CH = 1.3        # chair side
UNITS = []


def U(level, name, seats, parts, label=None, lab_xy=None, kind=''):
    UNITS.append(dict(level=level, name=name, seats=seats, parts=parts, label=label, lab_xy=lab_xy, kind=kind))


def bbox(parts):
    xs0, ys0, xs1, ys1 = [], [], [], []
    for p in parts:
        t = p[0]
        if t in ('R', 'GL'): a, b, c, d = p[-1]
        elif t == 'C': u, v, r = p[-1]; a, b, c, d = u - r, v - r, u + r, v + r
        elif t == 'CH': u, v = p[-1]; a, b, c, d = u - CH / 2, v - CH / 2, u + CH / 2, v + CH / 2
        elif t == 'ST': u, v = p[-1]; a, b, c, d = u - 0.6, v - 0.6, u + 0.6, v + 0.6
        else: continue
        xs0.append(a); ys0.append(b); xs1.append(c); ys1.append(d)
    return (min(xs0), min(ys0), max(xs1), max(ys1))


def row(n, c0, step):            # n positions starting at c0
    return [c0 + i * step for i in range(n)]


# ================================================================================================ FOURTH FLOOR (covered, level 44'-0")
# ---- glass meeting cabins (flat glass boxes, steel mullions, sliding glass door) ---------------------------------------------
def cabin_long_v(cid, rect, seats, door, label):
    """table runs north-south; side chairs on the east and west; end chairs north and south"""
    u0, v0, u1, v1 = rect; uc = (u0 + u1) / 2 + 0.3; vc = (v0 + v1) / 2
    n_side = (seats - 2) // 2
    tl = 2.5 * n_side + 0.6 if n_side == 3 else 5.5
    t = (uc - 1.75, vc - tl / 2, uc + 1.75, vc + tl / 2)
    parts = [('GL', rect), ('R', 'table', t), ('DR', door, (v0 + v1) / 2 if door in 'EW' else (u0 + u1) / 2, 3.25)]
    sp = tl / n_side if n_side else 0
    for i in range(n_side):
        vv = t[1] + sp * (i + 0.5)
        parts += [('CH', (t[0] - 1.15, vv)), ('CH', (t[2] + 1.15, vv))]
    parts += [('CH', (uc, t[1] - 1.1)), ('CH', (uc, t[3] + 1.1))]
    U('4', cid, seats, parts, label, ((u0 + u1) / 2, v0 + 0.9), 'cabin')


cabin_long_v('C1', (0.9, 36.0, 11.9, 49.0), 8, 'E', 'GLASS CABIN 1 · 8 SEATS')
cabin_long_v('C2', (0.9, 49.8, 11.4, 60.2), 6, 'E', 'GLASS CABIN 2 · 6 SEATS')
# cabin 3: round table, five seats, door on the west face
c3 = (31.0, 63.5, 40.0, 72.0); c3c = (35.5, 67.8)
U('4', 'C3', 5, [('GL', c3), ('C', 'table', (c3c[0], c3c[1], 1.75)), ('DR', 'W', 67.8, 3.25)] +
  [('CH', (c3c[0] + 3.0 * math.cos(math.radians(-90 + 72 * k)), c3c[1] + 3.0 * math.sin(math.radians(-90 + 72 * k)))) for k in range(5)],
  'GLASS CABIN 3 · 5 SEATS', ((c3[0] + c3[2]) / 2, c3[3] + 0.9), 'cabin')

# ---- window bar on the front glass --------------------------------------------------------------------------------------------
wb = G.WINDOW_BAR
U('4', 'BAR', wb['stools'], [('R', 'counter', (wb['u0'], wb['v'], wb['u1'], wb['v'] + 1.4))] +
  [('ST', (wb['u0'] + 1.2 + i * (wb['u1'] - wb['u0'] - 2.4) / (wb['stools'] - 1), wb['v'] + 2.6)) for i in range(wb['stools'])],
  'WINDOW BAR · 6', (9.5, 34.0), 'bar')

# ---- living-room lounge along the core's west wall ------------------------------------------------------------------------------
U('4', 'LA', 6, [('R', 'sofa', (20.7, 41.0, 23.7, 50.0)), ('R', 'sofaback', (23.0, 41.0, 23.7, 50.0)), ('R', 'coffee', (18.3, 43.0, 20.3, 48.0)),
                 ('R', 'arm', (15.6, 41.2, 18.0, 43.6)), ('R', 'arm', (15.6, 47.4, 18.0, 49.8))], 'LIVING-ROOM LOUNGE', (19.3, 51.0), 'lounge')
U('4', 'LB', 3, [('R', 'sofa', (20.7, 52.0, 23.7, 57.5)), ('R', 'sofaback', (23.0, 52.0, 23.7, 57.5)), ('C', 'coffee', (18.9, 54.7, 1.0)), ('R', 'arm', (15.5, 53.5, 17.8, 56.0))], None, None, 'lounge')

# ---- banquette against the stair block, booth on the east wall ----------------------------------------------------------------
U('4', 'BQ', 8, [('R', 'banq', (25.5, 55.75, 33.0, 57.65)), ('R', 'table', (25.8, 58.0, 28.9, 60.4)), ('R', 'table', (29.6, 58.0, 32.7, 60.4)),
                 ('CH', (26.8, 61.3)), ('CH', (28.1, 61.3)), ('CH', (30.6, 61.3)), ('CH', (31.9, 61.3))], 'BANQUETTE · 8', (27.4, 63.3), 'banq')
U('4', 'BK', 5, [('R', 'banq', (38.5, 57.0, 40.4, 62.8)), ('R', 'table', (36.0, 57.8, 38.3, 62.0)), ('CH', (34.9, 58.9)), ('CH', (34.9, 60.9))], 'BOOTH · 5', (36.4, 56.2), 'banq')

# ---- communal high table (standing-height, stools both sides) -----------------------------------------------------------------
U('4', 'HT', 10, [('R', 'table', (17.0, 66.8, 26.0, 69.8))] + [('ST', (u, 65.8)) for u in row(5, 17.9, 2.0)] + [('ST', (u, 70.8)) for u in row(5, 17.9, 2.0)],
  'COMMUNAL HIGH TABLE · 10', (21.5, 73.2), 'high')

# ================================================================================================ OPEN TERRACE (level 44'-0", open to sky)
U('T', 'TCNT', 10, [('R', 'counter', (5.0, -3.7, 29.0, -2.3))] + [('ST', (u, -1.1)) for u in row(10, 6.2, 2.4)], 'ROAD-VIEW COUNTER · 10', (17.0, 0.8), 'bar')
U('T', 'TLG', 8, [('R', 'fire', (9.0, 9.0, 13.0, 13.0)), ('R', 'sofa', (7.5, 4.5, 14.5, 7.5)), ('R', 'sofaback', (7.5, 4.5, 14.5, 5.2)),
                  ('R', 'sofa', (7.5, 14.5, 14.5, 17.5)), ('R', 'sofaback', (7.5, 16.8, 14.5, 17.5)),
                  ('R', 'arm', (3.5, 10.0, 6.0, 12.5)), ('R', 'arm', (16.0, 10.0, 18.5, 12.5))], 'GARDEN LOUNGE · 8', (11.0, 19.3), 'lounge')
for k, (bu, bv) in enumerate(((21.2, 5.0), (21.2, 13.0))):
    U('T', f'TB{k + 1}', 2, [('C', 'high', (bu, bv, 1.1)), ('ST', (bu - 1.9, bv)), ('ST', (bu + 1.9, bv))], 'BISTRO · 2' if k == 0 else None, (bu, bv - 3.4), 'high')
for k, vv in enumerate((8.5, 15.5, 22.5)):
    uu = 27.0
    U('T', f'TD{k + 1}', 4, [('C', 'table', (uu, vv, 1.5))] + [('CH', (uu + 2.3 * math.cos(math.radians(a)), vv + 2.3 * math.sin(math.radians(a)))) for a in (0, 90, 180, 270)],
      'TERRACE DINING · 12' if k == 1 else None, (uu, vv - 3.9) if k == 1 else None, 'table')
U('T', 'TDB', 3, [('R', 'daybed', (3.2, 19.5, 6.4, 26.5)), ('R', 'pillow', (3.2, 19.5, 6.4, 20.4))], 'DAYBED · 3', (4.8, 18.4), 'daybed')

# ================================================================================================ EXECUTIVE DECK (level 55'-0")
U('D', 'DL', 10, [('R', 'fire', (8.5, 35.5, 14.5, 38.0)), ('R', 'sofa', (3.0, 33.5, 6.0, 40.0)), ('R', 'sofaback', (3.0, 33.5, 3.7, 40.0)),
                  ('R', 'sofa', (17.0, 33.5, 20.0, 40.0)), ('R', 'sofaback', (19.3, 33.5, 20.0, 40.0)),
                  ('R', 'sofa', (7.0, 40.0, 16.0, 43.0)), ('R', 'sofaback', (7.0, 42.3, 16.0, 43.0))], 'SUNSET LOUNGE · 10', (11.5, 44.6), 'lounge')
U('D', 'DC', 10, [('R', 'table', (6.5, 48.0, 17.5, 51.0))] + [('CH', (u, 46.9)) for u in row(5, 8.0, 2.0)] + [('CH', (u, 52.1)) for u in row(5, 8.0, 2.0)],
  "CHEF'S TABLE · 10", (12.0, 54.3), 'table')
for k, (a, b) in enumerate(((25.5, 36.0), (25.5, 44.0), (32.0, 40.0))):
    U('D', f'DB{k + 1}', 2, [('R', 'daybed', (a, b, a + 3.4, b + 6.5)), ('R', 'pillow', (a, b + 5.6, a + 3.4, b + 6.5))], 'SKY DAYBEDS · 6' if k == 0 else None, (a + 4.5, b - 1.2) if k == 0 else None, 'daybed')
for k, (a, b) in enumerate(((9.0, 59.0), (25.0, 59.0))):
    U('D', f'DD{k + 1}', 6, [('R', 'table', (a, b, a + 6.0, b + 3.0))] + [('CH', (a + 1.9, b - 1.0)), ('CH', (a + 4.1, b - 1.0)), ('CH', (a + 1.9, b + 4.0)), ('CH', (a + 4.1, b + 4.0)),
                                                                        ('CH', (a - 1.1, b + 1.5)), ('CH', (a + 7.1, b + 1.5))], 'PERGOLA DINING · 12' if k == 0 else None, (a + 14.0, b - 2.4) if k == 0 else None, 'table')
U('D', 'DBAR', 8, [('R', 'counter', (7.0, 68.0, 27.0, 69.8)), ('R', 'counter', (7.0, 72.8, 27.0, 73.7))] + [('ST', (u, 66.9)) for u in row(8, 8.6, 2.4)], 'DECK BAR · 8', (17.0, 65.2), 'bar')

# ================================================================================================ obstacles (fixed things that furniture may not overlap)
OBST = {
    '4': [('core', (23.75, 28.0, 36.5, 55.75)), ('recess', (36.5, 28.0, 40.5, 55.0)), ('vest', G.VEST), ('counter', G.COUNTER), ('backbar', G.BACKBAR), ('kitchen', G.KITCHEN), ('wc', G.WC), ('staff', G.STAFF),
          ('queue', (3.0, 60.5, 14.0, 64.5)), ('aisle', (14.0, 72.0, 40.4, 76.4))],
    'T': [('stair', (31.5, 8.6, 36.5, 27.8)), ('door path', (16.8, 19.0, 22.5, 28.0)), ('west planter', (0.6, -3.7, 2.6, 26.8)), ('east planter', (37.9, 1.0, 39.9, 26.8))],
    'D': [('core stair head', (30.2, 28.0, 37.0, 33.0)), ('screen', (0.8, 73.9, 39.7, 89.5))],
}
# the deck bar's back-bar sits at v 72.8-73.7, just in front of the jali screen at v 74 (the 'screen' obstacle starts at 73.9)


def overlap(a, b, tol=0.02):
    return a[0] < b[2] - tol and b[0] < a[2] - tol and a[1] < b[3] - tol and b[1] < a[3] - tol


def check(verbose=True):
    bad = []
    items = [(u, bbox(u['parts'])) for u in UNITS]
    for i, (u, bb) in enumerate(items):
        for (nm, ob) in OBST[u['level']]:
            if overlap(bb, ob): bad.append((u['name'], nm))
        for (w, bw) in items[i + 1:]:
            if w['level'] == u['level'] and overlap(bb, bw): bad.append((u['name'], w['name']))
    if verbose:
        print('conflicts:', bad if bad else 'none')
    return bad


def seats(level): return sum(u['seats'] for u in UNITS if u['level'] == level)


def counts():
    c = dict(covered=seats('4'), terrace=seats('T'), deck=seats('D'))
    c['cabins'] = sum(u['seats'] for u in UNITS if u['kind'] == 'cabin'); c['cafe'] = c['covered'] - c['cabins']
    c['total'] = c['covered'] + c['terrace'] + c['deck']
    return c


if __name__ == '__main__':
    check(); print(counts())
    for u in UNITS:
        print(u['level'], u['name'], u['seats'], tuple(round(x, 1) for x in bbox(u['parts'])))
