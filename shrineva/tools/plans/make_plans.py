"""Draws the SHRINEVA plan sheets (ground, typical floor, fourth floor and upper deck as structure) as vector SVG from the architect's CAD geometry (see geom_fp.py).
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
    P.text(32.7, 36.95, 'LIFT', 17, INK, 'middle', 800, 1.2)
    P.text(30.1, 58.55, 'STAIRS', 17, INK, 'middle', 800, 1.2)
    P.text(30.1, 43.8, 'LIFT LOBBY', 12.6, GREYTXT, 'middle', 800, .6)

def draw_columns(P, g):
    for u0, v0, u1, v1 in g['cols']:
        P.rect(u0, v0, u1, v1, INK)

def road(P, label='STADIUM–LAMHI ROAD  ·  24 m WIDE MAIN ROAD', y0=6):
    y1 = y0 + 48; w = 11.6 * len(label) + 30; cx = P.W / 2 - 14
    P.add('<rect x="0" y="%s" width="%s" height="%s" fill="#2c2d25"/>' % (y0, f1(P.W), y1 - y0))
    P.add('<line x1="0" y1="%s" x2="%s" y2="%s" stroke="#d9cfae" stroke-width="2.4" stroke-dasharray="22 14"/>' % (y0 + 24, f1(P.W), y0 + 24))
    P.add('<rect x="%s" y="%s" width="%s" height="%s" fill="#2c2d25"/>' % (f1(cx - w / 2), y0 + 8, f1(w), 32))
    P.add('<text x="%s" y="%s" text-anchor="middle" fill="#fbf7ec" style="%s;font-size:18px;font-weight:800;letter-spacing:.7px">%s</text>' % (f1(cx), y0 + 30.5, FS, label))
    P.add('<rect x="%s" y="%s" width="42" height="32" fill="#2c2d25"/><text x="%s" y="%s" fill="#f3efe4" text-anchor="end" style="%s;font-size:17px;font-weight:800;letter-spacing:.6px">N ↑</text>' % (f1(P.W - 48), y0 + 8, f1(P.W - 10), y0 + 30, FS))

EXIT = '#137a4b'
def sign(P, U, V, t='FIRE EXIT', w=11.6, h=3.0):
    """green exit sign: a door, an arrow, the words"""
    x, y, W_, H_ = P.X(U), P.Y(V), w * S, h * S; k = H_ / 30.
    P.add('<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s"/>' % (f1(x - W_ / 2), f1(y - H_ / 2), f1(W_), f1(H_), f1(5 * k), EXIT))
    P.add('<g transform="translate(%s %s) scale(%s)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12-10V10M12-10H22V10M3 0H14M10-4.5L14.6 0 10 4.5" /></g>' % (f1(x - W_ / 2 + 2 * k), f1(y), f1(k)))
    P.add('<text x="%s" y="%s" text-anchor="middle" dominant-baseline="central" fill="#fff" style="%s;font-size:%spx;font-weight:800;letter-spacing:%spx">%s</text>' % (f1(x + 13 * k), f1(y), FS, f1(15.5 * k), f1(.8 * k), t))
def back_exit(P, u0=34.9, u1=38.5, v=94.5, inner=89.5, floor=CREAM, strip=TAN):
    """the fire exit in the back wall, at its east end: opening, door leaf with its swing, the way to it, the sign (SH-02; owner: east side, at the edge of the south wall)"""
    w = .37
    P.rect(u0, inner - .06, u1, inner + w + .06, strip); P.rect(u0, v - w - .10, u1, v + .10, '#dff0e4')
    for u in (u0, u1): P.line(u, v - w - .1, u, v + .1, EXIT, 4.2)
    r = u1 - u0; P.add('<path d="M%s %s L%s %s A%s %s 0 0 0 %s %s z" fill="%s" fill-opacity=".16"/>' % (f1(P.X(u0)), f1(P.Y(v)), f1(P.X(u0)), f1(P.Y(v + r)), f1(r * S), f1(r * S), f1(P.X(u1)), f1(P.Y(v)), EXIT))
    P.add('<path d="M%s %s A%s %s 0 0 0 %s %s" fill="none" stroke="%s" stroke-width="1.8" stroke-dasharray="5 4"/>' % (f1(P.X(u0)), f1(P.Y(v + r)), f1(r * S), f1(r * S), f1(P.X(u1)), f1(P.Y(v)), EXIT)); P.line(u0, v, u0, v + r, EXIT, 4.4)
    m = (u0 + u1) / 2; P.line(20.0, 78.0, m - 1.2, 78.0, EXIT, 2.8, '7 5'); P.path('M%s %s Q%s %s %s %s' % tuple(f1(q) for q in (P.X(m - 1.2), P.Y(78.0), P.X(m), P.Y(78.0), P.X(m), P.Y(79.2))), EXIT, 2.8, dash='7 5'); P.arrow(m, 79.2, m, 93.4, EXIT, 2.8, 12, '7 5')
    sign(P, 27.4, 97.1)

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
    # the whole plot is one ground area (owner, 28 Dec 2026: show the complete 5,600 sq ft); a dashed line marks the outer columns
    P.poly(plot, CREAM, INK, 4.5)
    P.rect(1.0, 5.0, 36.5, 89.5, 'none', '#b3a785', 1.5, '8 6')
    P.text(12.4, 21.2, 'GROUND AREA', 17, '#6f5a2a', 'middle', 800, 2.2); P.text(12.4, 24.6, 'About 5,600 sq ft', 24, INK, 'middle', 800, .2); P.text(12.4, 27.6, 'the complete plot', 15.5, GREYTXT, 'middle', 600, .3)
    P.text(12.4, 68.6, 'PARKING', 17, '#6f5a2a', 'middle', 800, 2.2); P.text(12.4, 71.6, 'for 12+ cars', 17.5, INK, 'middle', 700, .2)
    draw_columns(P, g); draw_core(P, g, 'g')
    # open frontage, arrows from the road
    for u in (3.0, 20.8, 38.5): P.arrow(u, -10.0, u, -6.0, '#5d6552', 2.2, 8)
    P.text(20.8, -3.6, 'OPEN FRONTAGE · ABOUT 50 FT', 15.5, '#5d5a4c', 'middle', 800, 1.2)
    # entries to the lift lobby (west and east, open on both sides at lobby level)
    P.arrow(13.0, 43.8, 23.3, 43.8, GREEN, 2.4, 9); P.text(13.2, 41.6, 'ENTRY', 14, GREEN, 'start', 800, 1.0)
    P.arrow(42.0, 43.8, 36.9, 43.8, GREEN, 2.4, 9); P.line(42.0, 43.8, 44.6, 43.8, GREEN, 2.4, '5 4'); P.text(37.0, 41.4, 'ENTRY', 14, GREEN, 'start', 800, 1.0)
    # fire exit (rear, east side)
    sign(P, 28.4, 84.6); P.line(20.0, 88.0, 33.6, 88.0, EXIT, 2.8, '7 5'); P.arrow(33.6, 88.0, 40.9, 88.0, EXIT, 2.8, 12, '7 5'); P.arrow(41.0, 88.6, 41.0, 98.0, EXIT, 2.8, 12, '7 5')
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
    P.text(20.2, 2.6, 'GLASS FRONT', 15.5, '#3f6f68', 'middle', 700, 3.2, font=FM); P.text(20.2, -5.2, 'MAIN ROAD SIDE', 15.5, '#5d5a4c', 'middle', 800, 1.4)
    P.text(14.0, 92.2, 'PROJECTION', 14, '#8a6d33', 'middle', 700, 2.6, font=FM); P.text(12.4, 21.2, 'OPEN FLOOR', 17, '#6f5a2a', 'middle', 800, 2.2); P.text(12.4, 24.6, 'About 3,500 sq ft', 24, INK, 'middle', 800, .2); P.text(12.4, 27.6, 'gross, each floor', 15.5, GREYTXT, 'middle', 600, .3)
    draw_columns(P, g); draw_core(P, g, 't')
    back_exit(P)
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

TOP = 33.5                                                                            # third column row: the covered part of the fourth floor starts here
def north(P):
    nx, ny = P.W - 30, P.Y(2.0)
    P.add('<text x="%s" y="%s" text-anchor="middle" fill="%s" style="%s;font-size:17px;font-weight:800">N</text>' % (f1(nx), f1(ny - 27), INK, FS))
    P.add('<circle cx="%s" cy="%s" r="20" fill="#fff" stroke="%s" stroke-width="1.6"/><path d="M%s %s l7 23 -7 -5 -7 5z" fill="%s"/>' % (f1(nx), f1(ny), INK, f1(nx), f1(ny - 13), INK))
def upper_dims(P):
    X = -6.5
    P.dim_v(X, 0, TOP, '33′-6″', side=-1, size=18.5, bold=True); P.dim_v(X, TOP, 94.5, '61′-0″', side=-1, size=18.5, bold=True)
    for vv in (0, TOP, 94.5): P.line(0, vv, X - 0.9, vv, EXT, 0.8, '1.5 2.6')
    VR = 101.6; P.dim_h(VR, 0, 40.5, '40′-6″', side=-1, size=18.5, bold=True, off=1.45)
    for uu in (0, 40.5): P.line(uu, 94.5, uu, VR + 0.8, EXT, 0.8, '1.5 2.6')
    P.text(20.2, -5.2, 'MAIN ROAD SIDE', 15.5, '#5d5a4c', 'middle', 800, 1.4)
def skypat(P, k): P.add('<defs><pattern id="sky%s" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#b9ad8c"/></pattern></defs>' % k); return 'url(#sky%s)' % k
COVER = [(0, TOP), (36.5, TOP), (36.5, 60.47), (40.5, 60.47), (40.5, 94.5), (0, 94.5)]

def plan_structure():
    """fourth floor as structure: open at the road side, covered behind; the column grid, the slab edge and the core repeat from the floors below"""
    g = load('first'); P = Plan('str', LM=112, RM=66, TM=16); north(P); P.poly(g['plot'], PLOT_T, INK, 4.5); sk = skypat(P, '4')
    P.poly(SLAB, '#f3ead2', WALL, 2.0); P.rect(0, 0, 40.5, TOP, sk); P.poly(COVER, '#e8e0cd', WALL, 2.0); P.poly(SLAB, 'none', WALL, 2.0); P.line(0, TOP, 36.5, TOP, WALL, 3.6)
    for u0, v0, u1, v1 in g['cols']:                                                # solid where the structure goes on, outline where the columns end below the open part
        up = v1 > TOP - 1.2; P.rect(u0, v0, u1, v1, INK if up else 'none', INK if up else '#a79c80', 1.4, None if up else '3 2.4')
    draw_core(P, g, 's'); back_exit(P, inner=94.5, strip='none')
    P.text(20.2, 14.6, 'OPEN TO THE SKY', 17, '#6f5a2a', 'middle', 800, 2.2); P.text(20.2, 17.6, 'road side of the floor', 16, GREYTXT, 'middle', 600, .3)
    P.text(12.0, 67.6, 'COVERED', 17, '#6f5a2a', 'middle', 800, 2.2); P.text(12.0, 70.6, 'with the upper deck above', 16, GREYTXT, 'middle', 600, .3)
    upper_dims(P); return P.svg()

def plan_deck():
    """upper deck as structure: the roof slab over the covered part of the fourth floor, with the stair head; the open part of the fourth floor lies below"""
    g = load('first'); P = Plan('deck', LM=112, RM=66, TM=16); north(P); P.poly(g['plot'], PLOT_T, INK, 4.5); sk = skypat(P, 'd')
    P.poly([(0, 0), (40.5, 0), (40.5, TOP), (0, TOP)], '#f1f2ea', '#9a9d8e', 1.6, '8 6'); P.poly(COVER, '#f3ead2', WALL, 2.0); P.poly(COVER, sk)
    q = .6; inn = [(q, TOP + q), (36.5 - q, TOP + q), (36.5 - q, 60.47 + q), (40.5 - q, 60.47 + q), (40.5 - q, 94.5 - q), (q, 94.5 - q)]; P.poly(COVER, 'none', INK, 3.4); P.poly(inn, 'none', WALL, 1.3)          # parapet
    P.rect(24.5, 45.0, 36.0, 60.4, CORE, INK, 3.0); [P.line(24.9 + (0 if k < 9 else 6.0), 50.2 + 1.0 * (k % 9), 29.6 + (0 if k < 9 else 6.0), 50.2 + 1.0 * (k % 9), '#b3ad9f', .9) for k in range(18)]; P.rect(28.2, 44.75, 31.6, 45.25, '#dff0e4', EXIT, 1.6)
    P.arrow(33.1, 50.6, 33.1, 56.2, INK, 1.3, 6); P.arrow(27.1, 56.2, 27.1, 50.6, INK, 1.3, 6); P.text(30.2, 47.6, 'STAIR HEAD', 13.4, INK, 'middle', 800, .5)
    P.text(20.2, 14.6, 'FOURTH FLOOR BELOW', 15.5, '#74776a', 'middle', 800, 1.8); P.text(20.2, 17.6, 'open part, road side', 16, '#74776a', 'middle', 600, .3)
    P.text(20.2, 75.0, 'UPPER DECK', 19, '#6f5a2a', 'middle', 800, 2.4); P.text(20.2, 78.2, 'open to the sky', 16, GREYTXT, 'middle', 600, .3)
    upper_dims(P); return P.svg()

if __name__ == '__main__':
    open('plan_ground.svg', 'w').write(plan_ground())
    open('plan_typical.svg', 'w').write(plan_typical())
    open('plan_structure.svg', 'w').write(plan_structure())
    open('plan_deck.svg', 'w').write(plan_deck())
    print('ok')
