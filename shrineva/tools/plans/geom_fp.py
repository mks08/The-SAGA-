"""Geometry of the SHRINEVA ground (stilt) and first-floor plans, read from the architect's CAD PDFs (27.04.26) and put
into the building frame used on the sheets: north (road) at the top.  U = feet from the WEST slab edge, V = feet from the
FRONT (north) slab edge, going south.  The CAD drawings have the road at the bottom and the lift core on the left, so they
are turned 180 degrees:  U = 36.49 - u_cad,  V = 89.5 - v_cad   (u_cad, v_cad = feet from the west-line column face / first column row of the CAD sheet)."""
import os
import pymupdf
# The architect's two drawings are not part of the repository: put them into tools/plans/cad/ or name their folder in SHRINEVA_CAD.
CAD = os.environ.get('SHRINEVA_CAD') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cad')
FILES = {'ground': os.path.join(CAD, 'ground_floor_plan.pdf'), 'first': os.path.join(CAD, 'first_floor_plan.pdf')}
SPT = 466.2 / 84.5          # PDF points per foot: first column row top (169.0) to last column row bottom (635.2) is 84'-6"
PX0, PY0 = 197.6, 169.0
def to_uv(x, y):
    return 36.49 - (x - PX0) / SPT, 89.5 - (y - PY0) / SPT

def col(c): return None if c is None else tuple(round(v, 2) for v in c)

def load(kind):
    page = pymupdf.open(FILES[kind])[0]
    out = {'cols': [], 'blue': [], 'orange': [], 'door': [], 'tread': [], 'grey': [], 'plot': None}
    for d in page.get_drawings():
        c = col(d['color'])
        if c == (1.0, 0.0, 0.0):
            r = d['rect']; a = to_uv(r.x0, r.y0); b = to_uv(r.x1, r.y1)
            out['cols'].append((min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1])))
            continue
        if c == (1.0, 0.0, 1.0) and len(d['items']) == 5 and d['items'][0][0] == 'l':
            out['plot'] = [to_uv(it[1].x, it[1].y) for it in d['items']][1:] # skip the start point on the west edge
            continue
        key = {(0.0, 0.0, 1.0): 'blue', (1.0, 0.5, 0.0): 'orange', (0.87, 0.65, 0.0): 'door', (0.62, 0.5, 1.0): 'tread', (0.6, 0.6, 0.6): 'grey'}.get(c)
        if key is None: continue
        segs = []
        for it in d['items']:
            k = it[0]
            if k == 'l': segs.append(('L', [to_uv(it[1].x, it[1].y), to_uv(it[2].x, it[2].y)]))
            elif k == 'c': segs.append(('C', [to_uv(p.x, p.y) for p in it[1:5]]))
            elif k == 'qu':
                q = it[1]; segs.append(('P', [to_uv(p.x, p.y) for p in (q.ul, q.ur, q.lr, q.ll)]))
            elif k == 're':
                r = it[1]; segs.append(('P', [to_uv(r.x0, r.y0), to_uv(r.x1, r.y0), to_uv(r.x1, r.y1), to_uv(r.x0, r.y1)]))
        if segs: out[key].append(segs)
    return out

if __name__ == '__main__':
    for k in ('ground', 'first'):
        g = load(k)
        print(k, 'cols', len(g['cols']), 'plot', [(round(u, 2), round(v, 2)) for u, v in g['plot']])
        for cc in sorted(g['cols'], key=lambda r: (round(r[1]), r[0])): print('   col U %.2f-%.2f V %.2f-%.2f' % (cc[0], cc[2], cc[1], cc[3]))
