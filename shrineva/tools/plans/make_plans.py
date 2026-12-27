"""Draws the SHRINEVA plan sheets (ground, typical floor, structure of the fourth floor) as vector SVG from the architect's CAD geometry (see geom_fp.py).
North (the 24 m road) at the top.  Only the architect's dimension values are printed, plus the plot width and length (sums of
the architect's own figures).  1 foot = 10 SVG units."""
import math, sys
from geom_fp import load

S = 10.0
INK = '#1c1914'; WALL = '#6f6a5e'; TAN = '#e5ce9c'; CREAM = '#f6efdd'; PLOT_G = '#dbd2b3'; PLOT_T = '#eae8dc'; GLASS = '#dbe6e0'
GREEN = '#2f6b4f'; DIM = '#4d4a42'; GREYTXT = '#6b675d'; BRASS = '#a07a2e'; CORE = '#fcfbf6'; EXT = '#8a857a'
FS = "font-family:'Manrope',sans-serif"; FM = "font-family:'DM Mono',monospace"

def f1(x): return ('%.1f' % x).rstrip('0').rstrip('.')

class Plan:
    def __init__(s, kind, LM, RM, TM=62, BM=40):
        s.kind = kind; s.LM = LM; s.RM = RM; s.TM = TM; s.BM = BM
        s.W = LM + 49.55 * S + RM
        s.H = TM + (104.88 + 11.17) * S + BM + 30
        s.o = []
    def X(s, U): return s.LM + S * (U + 4.0)
    def Y(s, V): return s.TM + S * (V + 11.17)
    def add(s, x): s.o.append(x)
    # ---- primitives (U, V in feet) ----
    def poly(s, pts, fill='none', stroke='none', sw=1, dash=None, extra=''):
        d = ' '.join('%s,%s' % (f1(s.X(u)), f1(s.Y(v))) for u, v in pts)
        s.add('<polygon points="%s" fill="%s" stroke="%s" stroke-width="%s"%s %s/>' % (d, fill, stroke, sw, (' stroke-dasharray="%s"' % dash) if dash else '', extra))
    def rect(s, u0, v0, u1, v1, fill='none', stroke='none', sw=1, dash=None, extra=''):
        s.poly([(u0, v0), (u1, v0), (u1, v1), (u0, v1)], fill, stroke, sw, dash, extra)
    def line(s, u0, v0, u1, v1, stroke=INK, sw=1, dash=None, cap='butt', extra=''):
        s.add('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="%s"%s stroke-linecap="%s" %s/>' % (f1(s.X(u0)), f1(s.Y(v0)), f1(s.X(u1)), f1(s.Y(v1)), stroke, sw, (' stroke-dasharray="%s"' % dash) if dash else '', cap, extra))
    def path(s, d, stroke, sw=1, fill='none', dash=None):
        s.add('<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round" stroke-linecap="round"%s/>' % (d, fill, stroke, sw, (' stroke-dasharray="%s"' % dash) if dash else ''))
    def text(s, U, V, t, size=14, fill=INK, anchor='middle', weight=700, track=0, rot=0, font=FS, base='central', extra=''):
        x, y = s.X(U), s.Y(V)
        tr = ' transform="rotate(%s %s %s)"' % (rot, f1(x), f1(y)) if rot else ''
        s.add('<text x="%s" y="%s" text-anchor="%s" dominant-baseline="%s" fill="%s" style="%s;font-size:%spx;font-weight:%s;letter-spacing:%spx"%s %s>%s</text>' % (f1(x), f1(y), anchor, base, fill, font, size, weight, track, tr, extra, t))
    def arrow(s, u0, v0, u1, v1, c=GREEN, sw=2.4, head=9, dash=None):
        s.line(u0, v0, u1, v1, c, sw, dash)
        x0, y0, x1, y1 = s.X(u0), s.Y(v0), s.X(u1), s.Y(v1)
        a = math.atan2(y1 - y0, x1 - x0); hl = head; hw = head * 0.55
        p = [(x1, y1), (x1 - hl * math.cos(a) + hw * math.sin(a), y1 - hl * math.sin(a) - hw * math.cos(a)), (x1 - hl * math.cos(a) - hw * math.sin(a), y1 - hl * math.sin(a) + hw * math.cos(a))]
        s.add('<polygon points="%s" fill="%s"/>' % (' '.join('%s,%s' % (f1(px), f1(py)) for px, py in p), c))
    # ---- dimensions ----
    def tick(s, U, V):
        x, y = s.X(U), s.Y(V)
        s.add('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="1.5"/>' % (f1(x - 4.5), f1(y + 4.5), f1(x + 4.5), f1(y - 4.5), DIM))
    def dim_v(s, U, V0, V1, label, side=-1, size=16, ext=None, bold=False, tx=None):
        s.line(U, V0, U, V1, DIM, 1.1)
        s.tick(U, V0); s.tick(U, V1)
        if ext:
            for (vv, ufrom) in ext: s.line(ufrom, vv, U + 0.9 * (-1 if ufrom > U else 1) * 0 + (-0.8 if ufrom > U else 0.8), vv, EXT, 0.8, '1.5 2.6')
        s.text(U + side * 1.05 if tx is None else tx, (V0 + V1) / 2, label, size, DIM, 'middle', 700 if bold else 600, 0.2, rot=-90)
    def dim_h(s, V, U0, U1, label, side=1, size=16, ext=None, off=None, bold=False):
        s.line(U0, V, U1, V, DIM, 1.1)
        s.tick(U0, V); s.tick(U1, V)
        if ext:
            for (uu, vfrom) in ext: s.line(uu, vfrom, uu, V + (0.8 if vfrom < V else -0.8), EXT, 0.8, '1.5 2.6')
        s.text((U0 + U1) / 2, V + side * (off if off is not None else 1.25), label, size, DIM, 'middle', 700 if bold else 600, 0.2)
    def svg(s):
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %s %s" width="%s" height="%s" class="plan">%s</svg>' % (f1(s.W), f1(s.H), f1(s.W), f1(s.H), ''.join(s.o))

def seg_path(P, segs):
    d = []
    for kind, pts in segs:
        q = [(P.X(u), P.Y(v)) for u, v in pts]
        if kind == 'L': d.append('M%s,%s L%s,%s' % (f1(q[0][0]), f1(q[0][1]), f1(q[1][0]), f1(q[1][1])))
        elif kind == 'C': d.append('M%s,%s C%s,%s %s,%s %s,%s' % tuple(f1(c) for p in q for c in p))
        elif kind == 'P': d.append('M' + ' L'.join('%s,%s' % (f1(a), f1(b)) for a, b in q) + ' Z')
    return ' '.join(d)

SLAB = [(0, 0), (40.5, 0), (40.5, 34.22), (36.5, 34.22), (36.5, 60.47), (40.5, 60.47), (40.5, 94.5), (0, 94.5)]

def draw_core(P, g, kind):
    # white core room (stair + lobby + lift + services), then the architect's wall lines, stair treads, door swings
    P.rect(23.75, 33.48, 36.49, 61.21, CORE)
    P.rect(24.12, 34.22, 28.86, 40.4, '#e6e0cf')                       # space for services (hatched)
    P.add('<defs><pattern id="hat%s" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#b6af9c" stroke-width="1.2"/></pattern></defs>' % kind)
    P.rect(24.12, 34.22, 28.86, 40.4, 'url(#hat%s)' % kind)
    for segs in g['tread']: P.path(seg_path(P, segs), '#b3ad9f', 0.9)
    for segs in g['grey']: P.path(seg_path(P, segs), '#9d998d', 0.9)
    for segs in g['orange']: P.path(seg_path(P, segs), BRASS, 1.3)
    for segs in g['door']: P.path(seg_path(P, segs), BRASS, 1.2)
    for segs in g['blue']: P.path(seg_path(P, segs), WALL, 2.3)
    # flight arrows: up the east flight (south), back down the west flight (north)
    P.arrow(33.1, 49.0, 33.1, 54.6, INK, 1.3, 6)
    P.arrow(27.1, 54.6, 27.1, 49.0, INK, 1.3, 6)
    P.text(32.7, 36.95, 'LIFT', 15, INK, 'middle', 800, 1.4)
    P.text(30.1, 58.55, 'STAIR', 15, INK, 'middle', 800, 1.4)
    P.text(30.1, 43.8, 'LIFT LOBBY', 10.5, GREYTXT, 'middle', 700, 1.0)

def draw_columns(P, g):
    for u0, v0, u1, v1 in g['cols']:
        P.rect(u0, v0, u1, v1, INK)

def road(P, label='24 m wide road', y0=6):
    x0, x1 = 0, P.W
    y1 = y0 + 48
    P.add('<rect x="%s" y="%s" width="%s" height="%s" fill="#2c2d25"/>' % (x0, y0, f1(x1 - x0), y1 - y0))
    P.add('<line x1="0" y1="%s" x2="%s" y2="%s" stroke="#d9cfae" stroke-width="2.4" stroke-dasharray="22 14"/>' % (y0 + 24, f1(P.W), y0 + 24))
    P.add('<text x="%s" y="%s" fill="#f3efe4" text-anchor="end" style="%s;font-size:15px;font-weight:800;letter-spacing:.6px">N ↑</text>' % (f1(P.W - 12), y0 + 40, FS))
    P.add('<text x="%s" y="%s" fill="#f3efe4" style="%s;font-size:14px;font-weight:700;letter-spacing:.3px">%s</text>' % (f1(P.LM + 8), y0 + 40, FS, label))

def landmark(P, cx, name, dist, note):
    top = 6
    P.add('<text x="%s" y="%s" text-anchor="middle" fill="%s" style="%s;font-size:17px;font-weight:800;letter-spacing:.4px">%s</text>' % (f1(cx), top + 14, INK, FS, name))
    P.add('<rect x="%s" y="%s" width="132" height="52" rx="3" fill="#e9dfc6" stroke="#b9a878" stroke-width="1.3"/>' % (f1(cx - 66), top + 26))
    for i in range(4):
        for j in range(2):
            P.add('<rect x="%s" y="%s" width="18" height="12" rx="1" fill="#fffaf0" stroke="#b9a878" stroke-width=".9"/>' % (f1(cx - 53 + i * 29), top + 34 + j * 21))
    P.add('<text x="%s" y="%s" text-anchor="middle" fill="%s" style="%s;font-size:18px;font-weight:800">%s</text>' % (f1(cx), top + 101, INK, FS, dist))
    P.add('<text x="%s" y="%s" text-anchor="middle" fill="%s" style="%s;font-size:13.5px;font-weight:600">%s</text>' % (f1(cx), top + 119, GREYTXT, FS, note))

def plan_ground():
    g = load('ground')
    P = Plan('ground', LM=150, RM=70, TM=206)
    landmark(P, P.X(6.0), 'NIFT VARANASI', '100 metres', 'Near the plot')
    landmark(P, P.X(35.5), 'APOLLO HOSPITAL', '50 metres', 'Upcoming, opposite the plot')
    road(P, y0=146)
    plot = g['plot']
    P.poly(plot, PLOT_G, INK, 4.5)
    # ground level: only what stands on the ground, column line to column line (35'-6" x 84'-6"); the projection of the floors above is not shown here
    P.rect(1.0, 5.0, 36.5, 89.5, CREAM)
    P.text(13.5, 72.0, 'COVERED PARKING', 13.5, '#9a9382', 'middle', 700, 3.2, font=FM)
    draw_columns(P, g); draw_core(P, g, 'g')
    # open frontage, arrows from the road
    for u in (3.0, 20.8, 38.5): P.arrow(u, -10.0, u, -6.0, '#5d6552', 2.2, 8)
    P.text(20.8, -3.4, 'OPEN FRONTAGE · ABOUT 50 FT', 13.5, '#5d5a4c', 'middle', 700, 1.6)
    # entries to the lift lobby (west and east, open on both sides at lobby level)
    P.arrow(13.0, 43.8, 23.3, 43.8, GREEN, 2.4, 9); P.text(13.2, 41.4, 'ENTRY', 11.5, GREEN, 'start', 700, 1.2)
    P.arrow(42.0, 43.8, 36.9, 43.8, GREEN, 2.4, 9); P.line(42.0, 43.8, 44.6, 43.8, GREEN, 2.4, '5 4'); P.text(36.9, 41.2, 'EAST ENTRY', 11, GREEN, 'start', 700, 1.0)
    # fire exit (rear, east side)
    P.rect(24.8, 85.1, 33.6, 87.3, GREEN, extra='rx="10"'); P.text(29.2, 86.2, 'FIRE EXIT', 11.5, '#fff', 'middle', 800, 1.4)
    P.arrow(39.0, 89.7, 39.0, 96.8, GREEN, 2.4, 9)
    # ---- dimensions: the architect's values ----
    # west chain (outside the plot): north setback, six column bays, south setback
    X = -6.5
    ticks = [(-10.65), 5.0, 19.125, 33.5, 48.75, 60.25, 76.0, 89.5, 104.88]
    labs = ['15′-8″', '14′-1½″', '14′-4½″', '15′-3″', '11′-6″', '15′-9″', '13′-6″', '15′-4½″']
    for i, lab in enumerate(labs):
        P.dim_v(X, ticks[i], ticks[i + 1], lab, side=-1, size=18.5)
    for vv, ufrom in [(-10.65, -4.0), (5.0, 1.0), (19.125, 1.0), (33.5, 1.0), (48.75, 1.0), (60.25, 1.0), (76.0, 1.0), (89.5, 1.0), (104.88, -4.0)]:
        P.line(ufrom, vv, X - 0.9, vv, EXT, 0.8, '1.5 2.6')
    # 84'-6" overall (first to last column row), outside the chain
    X2 = -11.2
    P.dim_v(X2, 5.0, 89.5, '84′-6″', side=-1, size=18.5, bold=True)
    for vv in (5.0, 89.5): P.line(X + 0.0, vv, X2 - 0.9, vv, EXT, 0.8, '1.5 2.6')
    # plot length (west edge), outermost
    X3 = -15.6
    P.dim_v(X3, -10.65, 104.88, 'PLOT LENGTH  115′-6½″', side=-1, size=18.5, bold=True)
    for vv in (-10.65, 104.88): P.line(X2, vv, X3 - 0.9, vv, EXT, 0.8, '1.5 2.6')
    # east rear setback and east total
    P.dim_v(48.9, 89.5, 104.12, '14′-7½″', side=1, size=18.5)
    P.line(36.5, 89.5, 49.7, 89.5, EXT, 0.8, '1.5 2.6'); P.line(45.44, 104.12, 49.7, 104.12, EXT, 0.8, '1.5 2.6')
    # rear chain (south): west setback | column face to column face | east setback
    VR = 100.6
    P.dim_h(VR, -4.0, 1.0, '5′', side=-1, size=18.5, off=1.25)
    P.dim_h(VR, 1.0, 36.5, '35′-6″', side=-1, size=18.5, off=1.25)
    P.dim_h(VR, 36.5, 45.44, '8′-11½″', side=-1, size=18.5, off=1.25)
    for uu in (1.0, 36.5): P.line(uu, 89.5, uu, VR + 0.8, EXT, 0.8, '1.5 2.6')
    # front chain (north)
    VF = 1.4
    P.dim_h(VF, -4.0, 1.0, '5′', side=-1, size=18.5, off=1.25)
    P.dim_h(VF, 36.5, 45.55, '9′-0½″', side=-1, size=18.5, off=1.25)
    for uu in (1.0, 36.5): P.line(uu, 5.0, uu, VF - 0.8, EXT, 0.8, '1.5 2.6')
    # plot width (below the plot)
    VW = 108.6
    P.dim_h(VW, -4.0, 45.44, 'PLOT WIDTH  49′-5½″', side=1, size=18.5, off=1.5, bold=True)
    for uu in (-4.0, 45.44): P.line(uu, 104.5, uu, VW + 0.8, EXT, 0.8, '1.5 2.6')
    return P.svg()

def plan_typical():
    g = load('first')
    P = Plan('typ', LM=112, RM=66, TM=16)
    nx, ny = P.W - 30, P.Y(2.0)
    P.add('<text x="%s" y="%s" text-anchor="middle" fill="%s" style="%s;font-size:17px;font-weight:800">N</text>' % (f1(nx), f1(ny - 27), INK, FS))
    P.add('<circle cx="%s" cy="%s" r="20" fill="#fff" stroke="%s" stroke-width="1.6"/><path d="M%s %s l7 23 -7 -5 -7 5z" fill="%s"/>' % (f1(nx), f1(ny), INK, f1(nx), f1(ny - 13), INK))
    P.poly(g['plot'], PLOT_T, INK, 4.5)
    # slab
    P.poly(SLAB, CREAM, WALL, 2.0)
    P.rect(0, 0, 40.5, 5.0, GLASS, '#8fb4ac', 1.4)                                  # glass front
    P.rect(0, 89.5, 40.5, 94.5, TAN)                                                 # rear projection
    P.rect(36.5, 5.0, 40.5, 34.22, TAN); P.rect(36.5, 60.47, 40.5, 89.5, TAN)         # east 4' projection
    # walls (4½" band round the slab; glass at the front)
    w = 0.37
    P.rect(0, 5.0, w, 89.5, '#a39d90'); P.rect(0, 89.5, 40.5, 89.5 + w, '#a39d90'); P.rect(0, 94.5 - w, 40.5, 94.5, '#a39d90')
    P.rect(40.5 - w, 34.22 + 0, 40.5, 34.22 + 0, '#a39d90')
    P.line(40.5 - w / 2, 60.47, 40.5 - w / 2, 94.5, '#a39d90', w * S); P.line(40.5 - w / 2, 0, 40.5 - w / 2, 34.22, '#a39d90', w * S)
    P.line(36.5, 34.22, 40.5, 34.22, WALL, 2.0); P.line(36.5, 60.47, 40.5, 60.47, WALL, 2.0)
    P.line(36.5 + 0.0, 34.22, 36.5, 60.47, WALL, 2.0)
    P.poly(SLAB, 'none', WALL, 2.0)
    P.text(20.2, 2.55, 'GLASS FRONT', 13.5, '#3f6f68', 'middle', 700, 3.6, font=FM)
    P.text(14.0, 92.0, 'PROJECTION', 12.5, '#8a6d33', 'middle', 700, 3.0, font=FM)
    draw_columns(P, g); draw_core(P, g, 't')
    # fire exit
    P.rect(24.6, 90.8, 33.4, 93.2, '#3f6a58', extra='rx="12"'); P.text(29.0, 92.0, 'FIRE EXIT', 11.5, '#fff', 'middle', 800, 1.4)
    P.arrow(37.8, 94.8, 37.8, 98.6, GREEN, 2.4, 9)
    # ---- dimensions: the architect's values ----
    X = -6.5
    P.dim_v(X, 0, 5.0, '5′', side=-1, size=18.5); P.dim_v(X, 5.0, 89.5, '84′-6″', side=-1, size=18.5, bold=True); P.dim_v(X, 89.5, 94.5, '5′', side=-1, size=18.5)
    for vv in (0, 5.0, 89.5, 94.5): P.line(0, vv, X - 0.9, vv, EXT, 0.8, '1.5 2.6')
    X3 = -11.2
    P.dim_v(X3, -10.65, 104.88, 'PLOT LENGTH  115′-6½″', side=-1, size=18.5, bold=True)
    for vv in (-10.65, 104.88): P.line(-4.0, vv, X3 - 0.9, vv, EXT, 0.8, '1.5 2.6')
    VR = 101.6
    P.dim_h(VR, 0, 1.0, '', side=-1, size=18.5, off=1.45); P.text(-0.45, VR, '1′', 18.5, DIM, 'end', 600, 0.2)
    P.dim_h(VR, 1.0, 36.5, '35′-6″', side=-1, size=18.5, bold=True, off=1.45)
    P.dim_h(VR, 36.5, 40.5, '4′', side=-1, size=18.5, off=1.45)
    for uu in (0, 1.0, 36.5, 40.5): P.line(uu, 94.5, uu, VR + 0.8, EXT, 0.8, '1.5 2.6')
    # clear width beside the core
    P.dim_h(44.3, 0.37, 23.75, '23′-4½″', side=1, size=18.5, off=1.45, ext=[(0.37, 43.0), (23.75, 43.0)])
    VW = 108.6
    P.dim_h(VW, -4.0, 45.44, 'PLOT WIDTH  49′-5½″', side=1, size=18.5, off=1.5, bold=True)
    for uu in (-4.0, 45.44): P.line(uu, 104.5, uu, VW + 0.8, EXT, 0.8, '1.5 2.6')
    return P.svg()

def plan_structure():
    """fourth floor and roof as structure: the column grid, the slab edge and the core repeat from the floors below"""
    g = load('first')
    P = Plan('str', LM=112, RM=66, TM=16)
    nx, ny = P.W - 30, P.Y(2.0)
    P.add('<text x="%s" y="%s" text-anchor="middle" fill="%s" style="%s;font-size:17px;font-weight:800">N</text>' % (f1(nx), f1(ny - 27), INK, FS))
    P.add('<circle cx="%s" cy="%s" r="20" fill="#fff" stroke="%s" stroke-width="1.6"/><path d="M%s %s l7 23 -7 -5 -7 5z" fill="%s"/>' % (f1(nx), f1(ny), INK, f1(nx), f1(ny - 13), INK))
    P.poly(g['plot'], PLOT_T, INK, 4.5)
    P.add('<defs><pattern id="sky" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#b9ad8c"/></pattern></defs>')
    top = 33.5                                                                        # third column row: the covered part starts here
    P.poly(SLAB, '#f3ead2', WALL, 2.0)
    P.rect(0, 0, 40.5, top, 'url(#sky)')
    P.poly([(0, top), (36.5, top), (36.5, 60.47), (40.5, 60.47), (40.5, 94.5), (0, 94.5)], '#e4ddca', WALL, 2.0)
    P.poly(SLAB, 'none', WALL, 2.0)
    P.line(0, top, 36.5, top, WALL, 3.2)
    for u0, v0, u1, v1 in g['cols']:                                                # solid where the structure goes on, outline where the columns end below the open part
        P.rect(u0, v0, u1, v1, INK if v1 > top - 1.2 else 'none', INK if v1 > top - 1.2 else '#a79c80', 1.4, None if v1 > top - 1.2 else '3 2.4')
    draw_core(P, g, 's')
    P.text(20.2, 15.5, 'OPEN TO THE SKY', 13.5, '#7d6a3b', 'middle', 700, 3.2, font=FM); P.text(20.2, 18.0, 'road side', 12.5, '#7d6a3b', 'middle', 600, .4)
    P.text(13.6, 74.0, 'COVERED STRUCTURE', 13.0, '#6b6455', 'middle', 700, 2.6, font=FM); P.text(13.6, 76.5, 'roof slab above', 12.5, '#6b6455', 'middle', 600, .4)
    X = -6.5
    P.dim_v(X, 0, 5.0, '5′', side=-1, size=18.5); P.dim_v(X, 5.0, 89.5, '84′-6″', side=-1, size=18.5, bold=True); P.dim_v(X, 89.5, 94.5, '5′', side=-1, size=18.5)
    for vv in (0, 5.0, 89.5, 94.5): P.line(0, vv, X - 0.9, vv, EXT, 0.8, '1.5 2.6')
    VR = 101.6
    P.dim_h(VR, 0, 1.0, '', side=-1, size=18.5, off=1.45); P.text(-0.45, VR, '1′', 18.5, DIM, 'end', 600, 0.2)
    P.dim_h(VR, 1.0, 36.5, '35′-6″', side=-1, size=18.5, bold=True, off=1.45); P.dim_h(VR, 36.5, 40.5, '4′', side=-1, size=18.5, off=1.45)
    for uu in (0, 1.0, 36.5, 40.5): P.line(uu, 94.5, uu, VR + 0.8, EXT, 0.8, '1.5 2.6')
    return P.svg()

if __name__ == '__main__':
    open('plan_ground.svg', 'w').write(plan_ground())
    open('plan_typical.svg', 'w').write(plan_typical())
    open('plan_structure.svg', 'w').write(plan_structure())
    print('ok')
