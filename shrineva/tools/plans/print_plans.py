"""Plans for the printed brochure, drawn for paper (python3 print_plans.py, needs SHRINEVA_CAD as make_plans.py does)
  floor-spread.svg   Floors 1 to 3 lying on its side over the two middle pages, 1 unit = 0.1 ft; at 0.3048 mm per unit it is 1 : 100
  ground-page.svg    the ground level, upright; at 0.17417 mm per unit it is 1 : 175
On a phone a visitor zooms in; on paper nobody can. So the lettering is large and only the sizes people ask about are left. The geometry and every
figure are those of make_plans.py."""
import os, re
import make_plans as M
from geom_fp import load
from make_plans import Plan, SLAB, S, INK, WALL, TAN, CREAM, PLOT_T, GLASS, DIM, EXT, GREYTXT, BRASS, GREEN, EXIT, CORE, f1, draw_core, draw_columns, back_exit, road, sign
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'brochure', 'plans-print'); os.makedirs(OUT, exist_ok=True)
TX = '#6f5a2a'

class Mute(Plan):
    """the drawing without its lettering"""
    def text(s, *a, **k): pass

class Lying:
    """places things on the lying sheet: north (the road) on the left, east at the top"""
    def __init__(s, LM, TM, W, H): s.LM, s.TM, s.W, s.H, s.o = LM, TM, W, H, []
    def at(s, U, V): return s.LM + S * (V + 11.17), s.TM + S * (45.55 - U)
    def text(s, U, V, t, size, fill=INK, anchor='middle', weight=700, track=0, rot=0):
        x, y = s.at(U, V); tr = ' transform="rotate(%s %s %s)"' % (rot, f1(x), f1(y)) if rot else ''
        s.o.append('<text x="%s" y="%s" text-anchor="%s" dominant-baseline="central" fill="%s" style="%s;font-size:%spx;font-weight:%s;letter-spacing:%spx"%s>%s</text>' % (f1(x), f1(y), anchor, fill, M.FS, size, weight, track, tr, t))
    def line(s, a, b, stroke=DIM, sw=1.1, dash=None): (x0, y0), (x1, y1) = s.at(*a), s.at(*b); s.o.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="%s"%s/>' % (f1(x0), f1(y0), f1(x1), f1(y1), stroke, sw, ' stroke-dasharray="%s"' % dash if dash else ''))
    def dim(s, a, b, label, size=15, side=1, off=1.6, bold=True, tx=None):
        """a size line from a to b; the figure stands above it (along the length) or beside it (across)"""
        s.line(a, b, DIM, 1.2)
        for q in (a, b): x, y = s.at(*q); s.o.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="1.6"/>' % (f1(x - 4), f1(y + 4), f1(x + 4), f1(y - 4), DIM))
        U, V = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; along = abs(a[1] - b[1]) > abs(a[0] - b[0])
        s.text(U + side * off if along else U, V if along else V + side * off, label, size, DIM, 'middle', 800 if bold else 700, .2, 0 if along else -90)

def geometry(P): return ''.join(P.o)
def floor_spread():
    g = load('first'); W, H = 1290., 610.; L = Lying(LM=68., TM=62., W=W, H=H); P = Mute('sp', LM=0, RM=0, TM=0)
    P.poly(g['plot'], PLOT_T, INK, 3.4); P.poly(SLAB, CREAM, WALL, 2.0); P.rect(0, 0, 40.5, 5.0, GLASS, '#8fb4ac', 1.4); P.rect(0, 89.5, 40.5, 94.5, TAN); P.rect(36.5, 5.0, 40.5, 34.22, TAN); P.rect(36.5, 60.47, 40.5, 89.5, TAN)
    w = .37; P.rect(0, 5.0, w, 89.5, '#a39d90'); P.rect(0, 89.5, 40.5, 89.5 + w, '#a39d90'); P.rect(0, 94.5 - w, 40.5, 94.5, '#a39d90'); P.line(40.5 - w / 2, 60.47, 40.5 - w / 2, 94.5, '#a39d90', w * S); P.line(40.5 - w / 2, 0, 40.5 - w / 2, 34.22, '#a39d90', w * S)
    P.line(36.5, 34.22, 40.5, 34.22, WALL, 2.0); P.line(36.5, 60.47, 40.5, 60.47, WALL, 2.0); P.line(36.5, 34.22, 36.5, 60.47, WALL, 2.0); P.poly(SLAB, 'none', WALL, 2.0); draw_columns(P, g); draw_core(P, g, 'sp')
    keep = M.sign; M.sign = lambda *a, **k: None; back_exit(P); M.sign = keep
    # upright drawing -> lying: x' = y + e, y' = -x + f
    body = '<g transform="matrix(0 -1 1 0 %s %s)">%s</g>' % (f1(L.LM), f1(L.TM + 49.55 * S), geometry(P))
    # lettering
    L.text(17.5, 21.0, 'OPEN FLOOR', 15, TX, weight=800, track=2.2); L.text(13.6, 21.0, 'About 3,500 sq ft', 27, INK, weight=800); L.text(9.9, 21.0, 'gross, about 3,100 sq ft carpet', 14, '#4d4a42', weight=600)
    L.text(32.6, 37.35, 'LIFT', 13, INK, weight=800, track=.8); L.text(30.2, 43.7, 'LIFT LOBBY', 12.5, '#4d4a42', weight=800, track=.6, rot=-90); L.text(30.1, 58.4, 'STAIRS', 13.5, INK, weight=800, track=1., rot=-90)
    L.text(20.2, 2.5, 'GLASS FRONT', 13.5, '#3f6f68', weight=800, track=2.4, rot=-90); L.text(20.2, 92.0, 'PROJECTION', 11.5, '#7a5a20', weight=800, track=2., rot=-90)
    L.text(22.4, -5.6, 'MAIN', 14, '#4d4a42', weight=800, track=1.4); L.text(20.3, -5.6, 'ROAD', 14, '#4d4a42', weight=800, track=1.4); L.text(18.2, -5.6, 'SIDE', 14, '#4d4a42', weight=800, track=1.4)
    # the exit sign, upright
    x, y = L.at(28.6, 99.75); L.o.append('<rect x="%s" y="%s" width="84" height="25" rx="4" fill="%s"/><g transform="translate(%s %s) scale(.8)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12-10V10M12-10H22V10M3 0H14M10-4.5L14.6 0 10 4.5"/></g><text x="%s" y="%s" text-anchor="middle" dominant-baseline="central" fill="#fff" style="%s;font-size:11.6px;font-weight:800;letter-spacing:.3px">FIRE EXIT</text>' % (f1(x - 42), f1(y - 12.5), EXIT, f1(x - 41), f1(y), f1(x + 9.6), f1(y), M.FS))
    # the sizes people ask about
    for V in (0, 94.5): L.line((0, V), (-7.0, V), EXT, .8, '1.5 2.6')
    L.dim((-6.4, 0), (-6.4, 94.5), '', 17); L.text(-8.1, 24.0, '94′-6″', 17, DIM, weight=800, track=.2)      # off the fold
    for U in (0, 40.5): L.line((U, 94.5), (U, 107.6), EXT, .8, '1.5 2.6')
    L.dim((0, 107.0), (40.5, 107.0), '40′-6″', 17, side=1, off=1.6)
    L.dim((.37, 57.2), (23.75, 57.2), '', 15); L.text(12.2, 55.4, '23′-4½″ clear', 14, DIM, 'middle', 800, .2, -90)
    # north, and a scale that stays right however the page is printed
    x, y = 28., L.TM + 150.; L.o.append('<circle cx="%s" cy="%s" r="17" fill="#ffffff" stroke="%s" stroke-width="1.6"/><path d="M%s %s l20 -6 -4.4 6 4.4 6z" fill="%s"/><text x="%s" y="%s" text-anchor="middle" fill="%s" style="%s;font-size:14px;font-weight:800">N</text>' % (f1(x), f1(y), INK, f1(x - 11), f1(y), INK, f1(x), f1(y - 24), INK, M.FS))
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %s %s" width="%s" height="%s" class="plan">%s%s</svg>' % (f1(W), f1(H), f1(W), f1(H), body, ''.join(L.o))

def ground_page():
    g = load('ground'); P = Plan('gp', LM=108, RM=64, TM=84); road(P, 'STADIUM–LAMHI ROAD  ·  24 m WIDE', y0=8); P.poly(g['plot'], CREAM, INK, 4.5); P.rect(1.0, 5.0, 36.5, 89.5, 'none', '#b3a785', 1.5, '8 6')
    P.text(18.7, 17.6, 'GROUND AREA', 19, TX, 'middle', 800, 2.); P.text(18.7, 21.5, 'About 5,600 sq ft', 29, INK, 'middle', 800, .1); P.text(18.7, 25.0, 'the complete plot', 19, '#4d4a42', 'middle', 600, .2); P.text(12.4, 68.2, 'PARKING', 19, TX, 'middle', 800, 2.); P.text(12.4, 71.6, 'for 12+ cars', 22, INK, 'middle', 700, .1)
    draw_columns(P, g); keep = P.text; P.text = lambda *a, **k: None; draw_core(P, g, 'gp'); P.text = keep; P.text(32.7, 36.95, 'LIFT', 18, INK, 'middle', 800, 1.); P.text(30.1, 58.55, 'STAIRS', 18.5, INK, 'middle', 800, 1.); P.text(30.1, 43.8, 'LIFT LOBBY', 15.6, '#4d4a42', 'middle', 800, .2)
    for u in (3.0, 20.8, 38.5): P.arrow(u, -10.0, u, -6.4, '#5d6552', 2.2, 8)
    P.text(20.8, -3.6, 'OPEN FRONT · ABOUT 50 FT', 18.5, '#4d4a42', 'middle', 800, .8)
    P.arrow(13.0, 43.8, 23.3, 43.8, GREEN, 2.6, 10); P.text(12.9, 41.2, 'ENTRY', 17.5, GREEN, 'start', 800, .8); P.arrow(43.6, 43.8, 36.9, 43.8, GREEN, 2.6, 10); P.text(37.1, 41.2, 'ENTRY', 17.5, GREEN, 'start', 800, .4)
    sign(P, 27.4, 84.4, w=13.2, h=3.5); P.line(20.0, 88.0, 33.6, 88.0, EXIT, 2.8, '7 5'); P.arrow(33.6, 88.0, 40.9, 88.0, EXIT, 2.8, 12, '7 5'); P.arrow(41.0, 88.6, 41.0, 98.0, EXIT, 2.8, 12, '7 5')
    X = -6.6; Z_ = 21
    for a, b, t in ((-10.65, 5.0, '15′-8″'), (5.0, 89.5, '84′-6″'), (89.5, 104.88, '15′-4½″')): P.dim_v(X, a, b, t, side=-1, size=Z_, bold=True)
    for v, u in ((-10.65, -4.0), (5.0, 1.0), (89.5, 1.0), (104.88, -4.0)): P.line(u, v, X - .9, v, EXT, .8, '1.5 2.6')
    VR = 101.0; P.dim_h(VR, -4.0, 1.0, '5′', side=-1, size=Z_, off=1.5, bold=True); P.dim_h(VR, 1.0, 36.5, '35′-6″', side=-1, size=Z_, off=1.5, bold=True); P.dim_h(VR, 36.5, 45.44, '8′-11½″', side=-1, size=Z_, off=1.5, bold=True)
    for u in (1.0, 36.5): P.line(u, 89.5, u, VR + .8, EXT, .8, '1.5 2.6')
    VW = 108.4; P.dim_h(VW, -4.0, 45.44, 'PLOT 49′-5½″ × 115′-6½″', side=1, size=Z_, off=1.7, bold=True)
    for u in (-4.0, 45.44): P.line(u, 104.5, u, VW + .8, EXT, .8, '1.5 2.6')
    return P.svg()

if __name__ == '__main__':
    from outline import outline
    for n, s in (('floor-spread', floor_spread()), ('ground-page', ground_page())):
        open('/tmp/planx/' + n + '.svg', 'w').write(s) if os.path.isdir('/tmp/planx') else None
        s = re.sub(r' (?=/?>)', '', outline(s)); open(os.path.join(OUT, n + '.svg'), 'w').write(s); print(n, len(s) // 1024, 'KB', re.search(r'viewBox="[^"]+"', s).group(0))
