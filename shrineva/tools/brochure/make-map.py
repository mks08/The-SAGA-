"""Location map for the brochure and the plan set, drawn as vectors (sharp at any zoom): python3 tools/brochure/make-map.py  -> tools/brochure/location-map.svg
Not to scale. Roads and landmarks sit where they are in the illustrated map of the first brochure (checked against the satellite picture); north is at the top.
Road names as given by the owner (28 Dec 2026): Chandmari–Bhojuveer Road, Stadium–Lamhi Road. Distances: src/app/config/property.config.ts."""
import math, os, random
W, H = 1500, 940
R = random.Random(11); o = []; A = o.append
INK, PAPER, BRASS, BRICK, GOLD = '#14110e', '#f0eadd', '#8a6420', '#9c4a30', '#e8cf96'
n = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')
P = lambda pts: 'M' + ' L'.join(n(x) + ' ' + n(y) for x, y in pts)
def smooth(pts, k=.5):
    """soft curve through the points"""
    d = 'M%s %s' % (n(pts[0][0]), n(pts[0][1]))
    for i in range(len(pts) - 1):
        p0, p1, p2, p3 = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]
        c1 = (p1[0] + (p2[0] - p0[0]) * k / 3, p1[1] + (p2[1] - p0[1]) * k / 3); c2 = (p2[0] - (p3[0] - p1[0]) * k / 3, p2[1] - (p3[1] - p1[1]) * k / 3)
        d += ' C%s %s %s %s %s %s' % tuple(n(v) for v in (*c1, *c2, *p2))
    return d
def yat(pts, x):
    for (a, b), (c, d) in zip(pts, pts[1:]):
        if a <= x <= c: return b + (d - b) * (x - a) / (c - a)
RING = [(-20, 262), (110, 256), (205, 242), (320, 216), (470, 186), (650, 158), (830, 122), (1010, 92), (1180, 84), (1360, 84), (1520, 100)]
MAIN = [(203, 772), (262, 758), (330, 727), (400, 712), (560, 708), (760, 686), (930, 664), (1130, 640), (1280, 622), (1370, 616), (1520, 622)]
WEST = [(214, -20), (208, 300), (201, 640), (194, 1020)]
def road(d, w, c, edge, ew=5): A(f'<path d="{d}" fill="none" stroke="{edge}" stroke-width="{w + ew}" stroke-linecap="butt"/>'); A(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}"/>')
def dash(d, c='#fff', w=2.4, da='13 11', op=.85): A(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-dasharray="{da}" opacity="{op}"/>')
A(f'<rect width="{W}" height="{H}" fill="{PAPER}"/>')
# quiet parcels of the city
for _ in range(46):
    x, y, w, h = R.uniform(0, W), R.uniform(0, H), R.uniform(90, 260), R.uniform(70, 170); A(f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" fill="{R.choice(("#ece5d6", "#f4efe4", "#e9e2d2"))}" opacity=".75"/>')
# lanes
LANES = [[(360, 214), (356, 480), (352, 722)], [(452, 710), (452, 566), (470, 552), (915, 552), (944, 624), (936, 664)], [(1116, 330), (1124, 640)], [(1430, 330), (1432, 618)], [(1432, 596), (1520, 598)]] + [[(x, yat(MAIN, x)), (x - 3, y)] for x, y in ((590, 905), (692, 905), (784, 905), (878, 905), (1396, 905), (1440, 880))]
for q in LANES: road(P(q), 13, '#fbf8f1', '#d4cab5', 3)
# houses
def block(x, y, w, h, t, top, side, shade=True, r=0):
    """a building seen from above and slightly from the south"""
    if shade: A(f'<path d="M{n(x + w)} {n(y - t + 6)} l{n(t * .9)} {n(t * .7)} v{n(h)} l{n(-t * .9)} {n(t * .3)}z" fill="#3d3524" opacity=".13"/>')
    A(f'<rect x="{n(x)}" y="{n(y + h - t)}" width="{n(w)}" height="{n(t)}" fill="{side}"/><rect x="{n(x)}" y="{n(y - t)}" width="{n(w)}" height="{n(h)}" fill="{top}"/>')
def seg(p, a, b): t = max(0, min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2))); return math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1]))
near = lambda p, L: min(seg(p, a, b) for a, b in zip(L, L[1:]))
KEEP = [(1330, 100, 1500, 215), (420, 330, 960, 690), (940, 250, 1175, 660), (1180, 230, 1500, 640), (1010, 640, 1500, 940), (250, 760, 560, 960), (0, 0, 175, 1000), (560, 0, 1300, 150), (1330, 0, 1500, 190), (980, 560, 1300, 960)]
free = lambda x, y, m: not any(a - m < x < c + m and b - m < y < d + m for a, b, c, d in KEEP)
hs = []
for _ in range(900):
    x, y = R.uniform(240, W - 30), R.uniform(20, H - 60)
    if near((x, y), RING) < 58 or near((x, y), MAIN) < 56 or near((x, y), WEST) < 50 or min(near((x, y), q) for q in LANES) < 30 or not free(x, y, 14) or any(abs(x - a) < 58 and abs(y - b) < 52 for a, b in hs): continue
    hs.append((x, y))
for x, y in sorted(hs[:64], key=lambda q: q[1]): block(x - 15, y - 12, R.uniform(24, 36), R.uniform(20, 30), R.uniform(7, 11), R.choice(('#dcd5c6', '#d6cebd', '#e2dccf')), '#bfb6a2')
# main roads
road(smooth(WEST), 32, '#6d6a62', '#58554e'); dash(smooth(WEST)); road(smooth(RING), 42, '#e6b651', '#c08f2d', 6); dash(smooth(RING), '#fff8e6', 2.8, '16 12'); road(smooth(MAIN), 36, '#2b2723', '#8a6420', 7); dash(smooth(MAIN), '#e8cf96', 2.6, '15 12')
A('<circle cx="203" cy="771" r="17" fill="#2b2723"/>')
# trees
def tree(x, y, r): A(f'<circle cx="{n(x + r * .28)}" cy="{n(y + r * .34)}" r="{n(r)}" fill="#3d3524" opacity=".14"/><circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{R.choice(("#7f9a62", "#8aa56c", "#748f58"))}"/><circle cx="{n(x - r * .28)}" cy="{n(y - r * .3)}" r="{n(r * .46)}" fill="#a9c08a" opacity=".75"/>')
T = []
for L, off, st in ((RING, 34, 58), (MAIN, 32, 50), (WEST, 30, 54)):
    for (a, b), (c, d) in zip(L, L[1:]):
        l = math.hypot(c - a, d - b); k = max(1, round(l / st))
        for i in range(k):
            for s in (-1, 1):
                if R.random() < .34: continue
                t = (i + R.random() * .7) / k; nx, ny = -(d - b) / l, (c - a) / l; T.append((a + (c - a) * t + s * nx * (off + R.uniform(0, 7)), b + (d - b) * t + s * ny * (off + R.uniform(0, 7)), R.uniform(7.5, 11.5)))
for q in (LANES[0],):
    for i in range(30): t = R.random(); T.append((358 + R.choice((-17, 17)), 260 + t * 420, R.uniform(7, 11)))
for x, y, rx, ry, k in ((830, 610, 92, 34, 64), (1236, 520, 26, 60, 10), (1040, 616, 92, 12, 16), (640, 676, 170, 9, 20), (1376, 596, 60, 8, 12), (300, 330, 40, 60, 12), (560, 262, 90, 40, 10), (760, 300, 60, 30, 6), (1010, 210, 70, 30, 10), (1290, 180, 60, 26, 8), (640, 850, 40, 40, 6), (830, 820, 30, 60, 6), (90, 520, 60, 200, 16), (70, 880, 50, 70, 8), (60, 120, 50, 60, 6)):
    for _ in range(k): a = R.uniform(0, 6.283); q = math.sqrt(R.random()); T.append((x + rx * q * math.cos(a), y + ry * q * math.sin(a), R.uniform(7.5, 12)))
SH = (1188, 690)
bad = lambda x, y: near((x, y), MAIN) < 27 or near((x, y), RING) < 31 or near((x, y), WEST) < 24 or (1070 < x < 1500 and 640 < y < 960) or (abs(x - SH[0]) < 74 and 640 < y < 800) or (300 < x < 400 and 745 < y < 860) or (0 < x < 190 and 250 < y < 430) or (x < 182 and y > 835) or (x > 1345 and 108 < y < 205)
for x, y, r in sorted(T, key=lambda q: q[1]):
    if not bad(x, y): tree(x, y, r)
# landmarks
block(470, 600, 70, 76, 16, '#efdfb6', '#cdb47c'); block(536, 580, 104, 100, 22, '#f3e4bd', '#cdb47c'); block(636, 566, 74, 116, 30, '#f7eacb', '#cdb47c'); block(730, 640, 48, 34, 10, '#efdfb6', '#cdb47c'); block(862, 584, 84, 54, 14, '#e4dccb', '#c3b89f')
A('<path d="M1060 486 a76 62 0 0 1 0 124 z" fill="#a9b39a"/>' + ''.join(f'<path d="M1060 {548 - 62 * k:.1f} a{76 * k:.1f} {62 * k:.1f} 0 0 1 0 {124 * k:.1f}" fill="none" stroke="#e6eadc" stroke-width="4"/>' for k in (.82, .6, .38)))
block(966, 500, 98, 116, 22, '#cdd5bf', '#9aa588'); block(1040, 582, 70, 44, 14, '#cdd5bf', '#9aa588'); block(1078, 380, 58, 84, 16, '#ddd4c3', '#bfb49c')
block(1318, 452, 64, 142, 40, '#4f9fb2', '#2c6f82'); [A(f'<path d="M1318 {y} h64" stroke="#d6edf2" stroke-width="2.4" opacity=".7"/>') for y in (566, 574, 582, 590)]; A('<path d="M1350 424 v34 M1333 441 h34" stroke="#fff" stroke-width="9"/>')
block(318, 766, 58, 44, 13, '#d9e6df', '#9fb8ac')
# SHRINEVA: the plot, the building in its brick and glass, seen with its front to the road
x, y = SH
block(x - 25, y - 8, 50, 74, 20, '#b4573a', '#7f3722'); A(f'<rect x="{x - 25}" y="{y - 28}" width="50" height="9" fill="{GOLD}"/><rect x="{x - 14}" y="{y + 4}" width="28" height="22" fill="#d9cdb8"/>')
BASE = len(o)          # up to here the ground of the map; from here on names, cards and signs
# road names
A('<defs>' + ''.join(f'<path id="{i}" d="{d}"/>' for i, d in (('pr', smooth([(a, b + 9) for a, b in RING])), ('pm', smooth([(a, b + 8) for a, b in MAIN])), ('pw', smooth([(a + 8.5, b) for a, b in WEST][::-1])))) + '</defs>')
F = "font-family=\"'Manrope',sans-serif\""
def onpath(i, off, t, s, c, w=800, ls=.6, halo=None): A(f'<text {F} font-size="{s}" font-weight="{w}" fill="{c}" letter-spacing="{ls}"' + (f' stroke="{halo}" stroke-width="7" stroke-linejoin="round" paint-order="stroke"' if halo else '') + f'><textPath href="#{i}" startOffset="{off}" text-anchor="middle">{t}</textPath></text>')
def gap(L, x0, x1, c, w): A(f'<path d="{smooth([(q, yat(L, q)) for q in [x0 + (x1 - x0) * k / 6 for k in range(7)]])}" fill="none" stroke="{c}" stroke-width="{w}"/>')
gap(RING, 470, 1096, '#e6b651', 10); onpath('pr', 806, 'Varanasi Ring Road (NH 135B)  ·  ≈ 1 km by road', 27, INK, 800, .3)
gap(MAIN, 392, 936, '#2b2723', 10); onpath('pm', 478, 'STADIUM–LAMHI ROAD  ·  24 m wide main road', 24, '#fff7e8', 800, .9)
A('<path d="M207 338 L201.5 722" stroke="#6d6a62" stroke-width="10"/><path d="M211.5 196 L213.5 12" stroke="#6d6a62" stroke-width="10"/>'); onpath('pw', 490, 'CHANDMARI–BHOJUVEER ROAD', 22, '#fff7e8', 800, .9); onpath('pw', 916, 'SINDHORA ROAD', 18, '#fff7e8', 800, .8)
for q, r in ((92, 257), (1240, 84)): A(f'<rect x="{q - 36}" y="{r - 15}" width="72" height="30" rx="7" fill="#fff8e6" stroke="{INK}" stroke-width="2.6"/><text {F} x="{q}" y="{r + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="{INK}">135B</text>')
# names and distances
IC = {'trade': '<path d="M-13 9h26M-11 5h22M-12-5L0-12 12-5zM-8-4v8M0-4v8M8-4v8" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>', 'edu': '<path d="M0-10L15-3 0 4-15-3zM-9 0v7c4 5 14 5 18 0V0" fill="#fff"/>', 'med': '<path d="M-4-12h8v8h8v8H4v8h-8V4h-8v-8h8z" fill="#fff"/>'}
def place(cx, cy, ic, name, sub, dist, tx, ty, w):
    """card with icon, name and distance, and a line to the building"""
    h = 104 if sub else 78; A(f'<path d="M{cx} {cy + h / 2 - 4} L{tx} {ty}" stroke="{INK}" stroke-width="2.4"/><circle cx="{tx}" cy="{ty}" r="6.5" fill="#fff" stroke="{INK}" stroke-width="2.6"/>')
    A(f'<rect x="{cx - w / 2 + 3}" y="{cy - h / 2 + 5}" width="{w}" height="{h}" rx="13" fill="#3d3524" opacity=".15"/><rect x="{cx - w / 2}" y="{cy - h / 2}" width="{w}" height="{h}" rx="13" fill="#fffdf8" stroke="#d6cbb4" stroke-width="1.6"/>'); x0 = cx - w / 2 + 38
    A(f'<g transform="translate({n(x0)} {cy})"><circle r="24" fill="{BRICK}"/>{IC[ic]}</g>'); t = x0 + 36; y0 = cy - (24 if sub else 7)
    A(f'<text {F} x="{n(t)}" y="{y0}" font-size="26" font-weight="800" fill="{INK}">{name}</text>' + (f'<text {F} x="{n(t)}" y="{y0 + 27}" font-size="20" font-weight="600" fill="#5b5347">{sub}</text>' if sub else '') + f'<text {F} x="{n(t)}" y="{y0 + (57 if sub else 30)}" font-size="25" font-weight="800" fill="{BRICK}">{dist}</text>')
place(610, 440, 'trade', 'Varanasi Trade Centre', 'Deendayal Hastkala Sankul', '≈ 330 m', 600, 598, 372)
place(972, 316, 'edu', 'NIFT Varanasi', '', '≈ 100 m', 1012, 520, 270)
place(1300, 300, 'med', 'Apollo Hospital', 'Upcoming, opposite the plot', '≈ 50 m', 1350, 410, 372)
place(446, 868, 'med', 'Vardhan Hospital', 'Opposite the Trade Centre', 'Nearby', 350, 786, 356)
# the pin and the name plate; the wordmark is placed by the page
A(f'<path d="M{x} {y - 34} c-30-38-42-56-42-78 a42 42 0 0 1 84 0 c0 22-12 40-42 78z" fill="{BRICK}" stroke="#fff" stroke-width="5"/><circle cx="{x}" cy="{y - 112}" r="16" fill="#fff"/>')
A(f'<rect x="968" y="786" width="520" height="126" rx="16" fill="#3d3524" opacity=".25"/><rect x="963" y="780" width="520" height="126" rx="16" fill="{INK}" stroke="{GOLD}" stroke-width="3"/><path d="M{x} 760 v20" stroke="{INK}" stroke-width="5"/><image href="__LOGO__" x="1046" y="792" width="354" height="64" preserveAspectRatio="xMidYMid meet"/><text {F} x="1223" y="888" text-anchor="middle" font-size="19.5" font-weight="700" fill="{GOLD}" letter-spacing=".5">Plot D-15, Bada Lalpur, Chandmari, Varanasi</text>')
# where the big roads lead
def lead(x, y, w, lines, arrow):
    h = 27 * len(lines) + 20; A(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="11" fill="{INK}" opacity=".94"/><path d="{arrow}" transform="translate({x + 22} {y + 25})" fill="none" stroke="{GOLD}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>')
    for i, (a, b) in enumerate(lines): A(f'<text {F} x="{x + (40 if i == 0 else 14)}" y="{y + 31 + 27 * i}" font-size="{b}" font-weight="700" fill="{GOLD if a[0] == "≈" else "#fff7e8"}">{a}</text>')
LF, RT, DN = 'M6-9L-4 0 6 9', 'M-6-9L4 0-6 9', 'M-9-5L0 5 9-5'
lead(8, 292, 172, [('Airport', 21), ('≈ 19 km', 21), ('Ganjari Stadium', 18.5), ('≈ 20 km', 21)], LF); lead(1362, 124, 130, [('Sarnath', 21), ('≈ 7 km', 21)], RT); lead(8, 852, 166, [('Cantt station', 18.5), ('≈ 9 km', 21)], DN)
A(f'<g transform="translate(60 72)"><circle r="40" fill="#fffdf8" stroke="{INK}" stroke-width="3"/><path d="M0-28 L11 12 L0 5 L-11 12z" fill="{INK}"/><text {F} y="31" text-anchor="middle" font-size="20" font-weight="800" fill="{INK}">N</text></g>')
A(f'<text {F} x="{W - 14}" y="{H - 10}" text-anchor="end" font-size="16" font-weight="600" fill="#6b6455">Not to scale. Distances are approximate.</text>')
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 14 {W} {H - 14}">{"".join(o)}</svg>'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'location-map.svg'), 'w').write(svg); print('location-map.svg', len(svg) // 1024, 'KB', len(hs), 'houses', len(T), 'trees')

# for the press the ground becomes one picture and the names stay vectors: no see-through parts in the drawn half (tools/brochure/build-press.js)
import re
see = [q for q in o[BASE:] if re.search(r'opacity="\.(15|25)"', q)]; shade = []
def solid(q):
    """shadows go to the ground, the rest is made solid"""
    for m in re.findall(r'<rect [^>]*opacity="\.(?:15|25)"/>', q): shade.append(m); q = q.replace(m, '')
    return q.replace(' opacity=".94"', '')
lab = [solid(q) for q in o[BASE:]]; assert 'opacity' not in ''.join(lab)
here = os.path.dirname(os.path.abspath(__file__)); head = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 14 {W} {H - 14}">'
open(os.path.join(here, 'location-map-base.svg'), 'w').write(head + ''.join(o[:BASE] + shade) + '</svg>'); open(os.path.join(here, 'location-map-labels.svg'), 'w').write(head + ''.join(lab) + '</svg>')
