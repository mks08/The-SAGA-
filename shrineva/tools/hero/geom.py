"""Shared geometry for the SHRINEVA 4th-floor study  (scheme A2: cast from the REAR up to the lift/stair core,
front stays an open terrace).  All lengths in FEET.  Local frame: u = east from the west slab edge,
v = south from the front slab edge (grid 1).  z = up from stilt floor level (FFL +0'-0").
Sources: architect's stilt & typical plans (Floor_plan_.pdf, 9 pt/ft) read from the PDF vectors."""
F = 0.3048  # ft -> m

Z_L1, Z_L2, Z_L3, Z_ROOF = 9.5, 21.0, 32.5, 44.0     # top-of-slab levels; Z_ROOF = floor of the new 4th floor
FF = 11.0                                            # new floor-to-floor (ft) -> 3.35 m
Z_DECK = Z_ROOF + FF                                 # 55.0 : top of the new roof slab = executive deck
GUARD = 3.5

W = 40.5; L = 89.5
GRIDS_V = [0.0, 14.125, 28.5, 43.75, 55.25, 71.0, 84.5]
RECESS_U0, RECESS_V0, RECESS_V1 = 36.5, 28.75, 55.0
CORE = dict(u0=23.75, u1=36.5, v0=28.0, v1=55.75)
LIFT = dict(u0=29.6, u1=35.8, v0=28.75, v1=34.2)
SERV = dict(u0=24.5, u1=28.9, v0=28.75, v1=34.2)
LOBBY = dict(u0=23.75, u1=36.5, v0=34.9, v1=39.9)
STAIR = dict(u0=24.5, u1=35.75, v0=39.9, v1=55.0)
FRONT_GLASS = 5.0
PLOT = dict(u0=-4.0, u1=45.46, v0=-15.667, v1=99.875)
COLS_U = dict(A=2.0, B=24.0, C=36.0)

# ---- scheme A2 : cast zone = from the lift/stair core's front face (grid 3) to the rear -----------
CAST_V0 = CORE['v0']        # 28.0  front face of the cast block = front face of the core
def enclosure_poly():
    return [(0, CAST_V0), (RECESS_U0, CAST_V0), (RECESS_U0, RECESS_V1), (W, RECESS_V1), (W, L), (0, L)]
def poly_area(p):
    a = 0
    for i in range(len(p)):
        x1, y1 = p[i]; x2, y2 = p[(i + 1) % len(p)]
        a += x1 * y2 - x2 * y1
    return abs(a) / 2
ENC_AREA = poly_area(enclosure_poly())
FRONT_TERRACE_POLY = [(0, -5.0), (W, -5.0), (W, CAST_V0), (0, CAST_V0)]    # open, existing roof slab, front
FRONT_TERRACE_AREA = poly_area(FRONT_TERRACE_POLY)

# ---- covered café programme (4th floor, level 44'-0") ---------------------------------------------
KITCHEN = (0.75, 70.5, 15.0, 88.75)       # u0,v0,u1,v1  kitchen at the rear, under the tanks
WC = (15.0, 76.5, 24.0, 88.75)
STAFF = (24.0, 76.5, 39.75, 88.75)
VEST = (17.0, 34.9, 23.75, 40.0)          # arrival vestibule from the lift lobby's west door
COUNTER = (3.0, 64.5, 14.0, 66.5)
BACKBAR = (3.0, 67.0, 14.0, 68.0)
WINDOW_BAR = dict(u0=3.0, u1=16.0, v=29.2, stools=6)     # bar against the front glass (view over the open terrace to the road)
COVERED_TABLES = (
    [("T4", 5.0, 38.5, 4), ("T4", 11.5, 38.5, 4), ("T4", 5.0, 45.5, 4), ("T4", 11.5, 45.5, 4)] +
    [("T2", 4.5, 52.0, 2), ("T2", 9.5, 52.0, 2), ("T2", 14.5, 52.0, 2), ("SOFA", 20.5, 52.8, 6)] +
    [("LONG", 12.0, 58.5, 10)] +
    [("T4", 24.0, 60.0, 4), ("T4", 31.0, 60.0, 4), ("T4", 24.0, 66.5, 4), ("T4", 31.0, 66.5, 4), ("T4", 37.0, 63.5, 4)] +
    [("T4", 26.0, 72.0, 4), ("T4", 33.0, 72.0, 4)]
)
# open front terrace (level 44'-0")  - road-facing, between the crown parapet and the cast block
TERRACE_TABLES = [("T4", u, v, 4) for v in (6.0, 14.0, 22.0) for u in (8.0, 17.0, 26.0, 35.0) if (u, v) not in ((35.0, 6.0), (35.0, 14.0), (35.0, 22.0))]   # east column left clear for the temporary stair
# executive deck (level 55'-0") on the roof of the cast block
PERGOLA_A = (1.5, 30.5, 22.5, 54.5)       # lounge beside the core, looks over the front terrace to the road
PERGOLA_B = (2.0, 57.0, 39.0, 71.5)       # second lounge, middle of the block
PERGOLAS = [PERGOLA_A, PERGOLA_B]
DECK_TABLES = (
    [("SOFA", 7.0, 35.0, 4), ("SOFA", 16.5, 35.0, 4), ("EXEC", 11.5, 46.0, 8)] +
    [("EXEC", 12.5, 62.5, 8), ("EXEC", 28.0, 62.5, 8)] +
    [("SOFA", 9.0, 68.5, 4)]
)
# tanks / plant at the very back of the deck, behind a jali screen
SCREEN_V = 74.0
TANKS = [(5.2, 82.0, 6.5, 5.5), (12.8, 82.0, 6.5, 5.5), (20.4, 82.0, 6.5, 5.5), (27.6, 82.0, 4.8, 5.0)]   # (u, v, dia, height) 3 x 5,000 L + 1 x 2,000 L, indicative
CONDENSERS = [(33.0, 82.0), (36.2, 82.0), (33.0, 86.0)]
MUMTY_TOP = Z_DECK + 7.5; LIFT_HOOD_TOP = Z_DECK + 5.0     # superseded: the core now ends flush with the deck slab (owner's decision, 13 Dec 2026)

# Core (lift + stair) stops at the café roof slab. Above it the executive deck is reached by a TEMPORARY steel stair
# on the terrace, rising along the front face of the core: straight, two flights + a 5 ft landing, 19 risers.
TSTAIR = dict(u0=31.5, u1=36.5, risers=19, lower=9, tread=10.0 / 12.0, landing=5.0, vtop=CAST_V0 - 0.2)
def tstair_geometry():
    T = TSTAIR; n, n1, t, Ld, vtop = T['risers'], T['lower'], T['tread'], T['landing'], T['vtop']
    r = FF / n
    vL1 = vtop - (n - n1 - 1) * t; vL0 = vL1 - Ld; vb = vL0 - (n1 - 1) * t
    return dict(r=r, vL0=vL0, vL1=vL1, vb=vb, length=vtop - vb)

# (the front steel stair from the road was removed at the owner's request; see TSTAIR above for the deck stair)
TERRACE_DOOR = (17.0, 22.25)      # u-range of the glazed double door from the café onto the terrace, in the front glass at v = CAST_V0

def seats(tables): return sum(t[3] for t in tables)
def seat_counts():
    return dict(covered=seats(COVERED_TABLES) + WINDOW_BAR['stools'], terrace=seats(TERRACE_TABLES), deck=seats(DECK_TABLES))

if __name__ == "__main__":
    print("cast enclosure area sq ft %.1f sq m %.1f" % (ENC_AREA, ENC_AREA * 0.092903))
    print("front open terrace sq ft %.1f sq m %.1f" % (FRONT_TERRACE_AREA, FRONT_TERRACE_AREA * 0.092903))
    c = seat_counts(); print(c, "total", sum(c.values()))
    print("roof slab %.1f ft = %.2f m ; deck %.1f ft = %.2f m" % (Z_ROOF, Z_ROOF * F, Z_DECK, Z_DECK * F))

# ---- meeting huts (option, 13 Dec 2026): free-standing gabled timber-and-glass cabins inside the covered café ----------------
HUT_EAVE = 7.0           # top of the hut wall above the café floor
HUT_PITCH = 20.0         # roof pitch, degrees
HUT_WALL = 0.4           # external wall thickness (acoustic timber stud + cladding)
HUTS = [
    dict(id='H1', seats=8, u0=0.9, u1=13.9, v0=36.5, v1=48.5, door='E', ridge='u'),     # west wall, front: 13'-0" x 12'-0"
    dict(id='H2', seats=6, u0=0.9, u1=12.4, v0=49.5, v1=60.0, door='E', ridge='u'),     # west wall, behind it: 11'-6" x 10'-6"
    dict(id='H3', seats=5, u0=30.0, u1=40.0, v0=59.5, v1=69.5, door='S', ridge='v'),    # east side, door to the rear aisle: 10'-0" x 10'-0"
]
def hut_ridge(h):
    span = (h['v1'] - h['v0']) if h['ridge'] == 'u' else (h['u1'] - h['u0'])
    import math as _m
    return HUT_EAVE + span / 2 * _m.tan(_m.radians(HUT_PITCH))
# café tables re-packed around the huts (everything in the west block, the long table and the east-middle tables give way)
COVERED_TABLES_H = (
    [("SOFA", 20.5, 52.8, 6)] +
    [("T4", 18.0, 62.5, 4), ("T4", 18.0, 69.0, 4), ("T4", 24.5, 60.0, 4), ("T4", 24.5, 66.5, 4)]
)
def seat_counts_huts():
    return dict(cafe=seats(COVERED_TABLES_H) + WINDOW_BAR['stools'], huts=sum(h['seats'] for h in HUTS), terrace=seats(TERRACE_TABLES), deck=seats(DECK_TABLES))
