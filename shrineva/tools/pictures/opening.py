"""The opening of the home page (the building goes up in front of the visitor): python3 tools/pictures/opening.py <stages> <evening> <positions>
  stages     wide_0..4.png and tall_0..4.png with their .npy positions: the empty plot, then ground level and Floors 1 to 3 as concrete frame, one camera
  evening    N_*_eve.png (the finished building, lights on) and O_*_eve.png (the same evening, lights off)
  positions  pos_wide9_800x450.npy, pos_hero_480x600.npy: where each point of the finished building lies in the model
Writes, for computers (wide) and phones (tall), six pictures and three small maps to src/assets/images/opening/. The maps tell the player (src/opening.js) when each point of the picture changes:
  map1  red, green, blue = ground level, Floor 1, Floor 2 arrive        map2  Floor 3 arrives, the outside is closed, the lights go on
  lines red = the gold outline of the building, green = when it is drawn
White in a map = nothing of the building changes there; it follows softly at the end of the step."""
import sys, os, numpy as np, cv2
from PIL import Image
ST, EV, PO = sys.argv[1:4]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); OUT = os.path.join(ROOT, 'src/assets/images/opening/'); os.makedirs(OUT, exist_ok=True)
Z = [0, 9.5, 21, 32.5, 44, 55]; ss = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
KIND = {'wide': dict(W=1600, H=900, m=(720, 405), N='N_wide9_eve', O='O_wide9_eve', P='pos_wide9_800x450', q=(66, 72), cam=dict(p=(-44, -80, 5.4), t=(4.4, -4.1, 5.4), lens=25.9, sx=-.17, sy=.205 * .75)),
        'tall': dict(W=864, H=1080, m=(432, 540), N='N_hero_eve', O='O_hero_eve', P='pos_hero_480x600', q=(64, 70), cam=dict(p=(-29, -64, 5.2), t=(16.5, 0, 5.2), lens=27.5, sx=0., sy=.285))}
def big(P, W, H): return np.dstack([cv2.resize(P[..., i], (W, H), interpolation=cv2.INTER_NEAREST) for i in range(3)])
def arrive(P, k):
    """columns grow, then the slab runs from the back to the front"""
    u, v, z = P[..., 0], P[..., 1], P[..., 2]; a, b = Z[k - 1], Z[k]; new = np.isfinite(z) & (u > -1) & (u < 41.5) & (v > -5.6) & (v < 90.5) & (z > a + .02) & (z < b + .3)
    t = np.full(z.shape, np.nan, np.float32); col = new & (z < b - 1.55); t[col] = .02 + .50 * (z[col] - a) / (b - 1.55 - a); sl = new & ~col; t[sl] = .50 + .36 * np.clip(1 - (v[sl] + 5) / 94.5, 0, 1); return t
def outside(P):
    u, v, z = P[..., 0], P[..., 1], P[..., 2]; B = np.isfinite(z) & (u > -2) & (u < 42.5) & (v > -8.6) & (v < 95); tower = B & (u > 30.6) & (v < -4.4); metal = B & (u < 3.6) & (v < 5) & (z > 9) & (z < 45.3); sign = B & (z >= 43.) & (v < -4.9) & (u > 3.6) & ~tower; front = B & (v < -4.3) & ~tower & ~metal & ~sign; rest = B & ~tower & ~metal & ~sign & ~front; street = np.isfinite(z) & ~B & (v > -20) & (v < 100) & (u > -8) & (u < 50)
    T = np.full(z.shape, np.nan, np.float32); T[rest] = .02 + .46 * z[rest] / 60; T[tower] = .20 + .40 * z[tower] / 54; T[front] = .34 + .34 * z[front] / 45; T[metal] = .56 + .22 * z[metal] / 45; T[sign] = .80 + .10 * np.clip(1 - (u[sign] - 7) / 24, 0, 1); T[street] = .10 + .5 * np.clip((u[street] + 8) / 58, 0, 1); return T
def lights(P, w):
    """ground level, Floors 1, 2, 3, the name, then the brick and the metal corner"""
    u, v, z = P[..., 0], P[..., 1], P[..., 2]; B = np.isfinite(z) & (u > -2) & (u < 42.5) & (v > -8.6) & (v < 95) & (z > 9.2); sk = (B & (u > 30.6) & (v < -4.4) & (z < 41.5)) | (B & (u < 3.6) & (v < 5) & (z < 45.2)); nm = B & ((z >= 44.2) | ((u > 30.6) & (v < -4.4) & (z >= 41.5)))
    near = cv2.dilate(nm.astype(np.uint8), np.ones((w // 18 | 1,) * 2)) > 0; nm = nm | (near & ~np.isfinite(z)); G = [~B & ~nm, B & (z < 20.6) & ~sk, B & (z >= 20.6) & (z < 32.1) & ~sk, B & (z >= 32.1) & (z < 44.2) & ~sk & ~nm, nm, sk]
    G = [cv2.GaussianBlur(g.astype(np.float32), (0, 0), 1.0) for g in G]; q = sum(G); return sum(g * t for g, t in zip(G, (.02, .16, .30, .44, .60, .74))) / np.maximum(q, 1e-3)
def code(T): return np.where(np.isfinite(T), np.clip(np.nan_to_num(T), 0, 1) * 240, 255).round().astype(np.uint8)
E = [[(0, -5, 0), (0, -5, 45)], [(0, 89.5, 0), (0, 89.5, 58.5)], [(31.5, -6, 0), (31.5, -6, 53.6), (40.5, -6, 53.6), (40.5, -6, 0)], [(31.5, -6, 53.6), (31.5, -4, 53.6)], [(7.6, -6.3, 43.1), (7.6, -6.3, 50.2), (12.2, -6.3, 50.2), (12.2, -6.3, 51.4), (26.8, -6.3, 51.4), (26.8, -6.3, 50.2), (31.5, -6.3, 50.2)]] + [[(31.5, -5, h), (0, -5, h), (0, 89.5, h)] for h in Z[1:5]] + [[(0, 28, 44), (0, 28, 58.5), (0, 89.5, 58.5)], [(0, 28, 58.5), (24.5, 28, 58.5)]] + [[(a, -5, 9.5), (a, -5, 44)] for a in (3.7, 12.7, 21.6)] + [[(0, b, 9.5), (0, b, 44)] for b in (14, 28.5, 43.7, 55.2, 71)] + [[(0, -5, 0), (0, 89.5, 0)], [(0, -5, 0), (40.5, -5, 0)]]
def lines(W, H, C):
    p, t = np.array(C['p'], float), np.array(C['t'], float); w = lambda q: np.stack([q[..., 0], -q[..., 1], q[..., 2]], -1); f = w(t) - w(p); f /= np.linalg.norm(f); r = np.cross(f, (0, 0, 1)); r /= np.linalg.norm(r); up = np.cross(r, f); M = max(W, H); k = C['lens'] / 36 * M
    def proj(X): c = w(np.asarray(X, float)) - w(p); d = c @ f; return np.stack([W / 2 + k * (c @ r) / d - C['sx'] * M, H / 2 - k * (c @ up) / d + C['sy'] * M], -1)
    g, tm = np.zeros((H, W), np.uint8), np.full((H, W), 255, np.uint8); inv = np.interp(np.linspace(0, 1, 101), ss(np.linspace(0, 1, 501)), np.linspace(0, 1, 501))
    for i, l in enumerate(E):
        q = proj(l); n = np.hypot(*(q[1:] - q[:-1]).T); s = np.concatenate([[0], np.cumsum(n)]); L_ = s[-1]; m = max(2, int(L_ / 7)); pts = np.stack([np.interp(np.linspace(0, L_, m + 1), s, q[:, j]) for j in (0, 1)], -1)
        for j in range(m):
            when = (np.interp((j + 1) / m, np.linspace(0, 1, 101), inv) + i / len(E) * .5) / 1.5; a, b = (tuple(int(x * 16) for x in pts[j + h]) for h in (0, 1)); cv2.line(g, a, b, 255, 1, cv2.LINE_AA, 4); one = np.full((H, W), 255, np.uint8); cv2.line(one, a, b, int(when * 240), max(7, W // 90), cv2.LINE_8, 4); tm = np.minimum(tm, one)
    g = g.astype(np.float32) / 255; v = np.clip(g * .95 + cv2.GaussianBlur(g, (0, 0), 3.0 * W / 1100) * .9, 0, 1); v = np.where(v < .03, 0, v); return np.dstack([(v * 255 / 8).round() * 8, tm, np.zeros_like(tm)]).clip(0, 255).astype(np.uint8)
def put(a, name, **kw): f = OUT + name; Image.fromarray(a).save(f, 'WEBP', method=6, **kw); return os.path.getsize(f)
for K, D in KIND.items():
    W, H = D['W'], D['H']; mw, mh = D['m']; n = 0; rd = lambda f: np.asarray(Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS))
    for i in range(5): n += put(rd(f'{ST}/{K}_{i}.png'), f'shrineva-build-{K}-{i}.webp', quality=D['q'][0])
    n += put(rd(f'{EV}/{D["O"]}.png'), f'shrineva-build-{K}-5.webp', quality=D['q'][1])
    A = [cv2.resize(code(arrive(big(np.load(f'{ST}/{K}_{i}.npy'), W, H), i)), (mw, mh), interpolation=cv2.INTER_NEAREST) for i in range(1, 5)]; P = np.load(f'{PO}/{D["P"]}.npy') / .3048; P[..., 1] *= -1; P = big(P, mw, mh)
    q = lambda x: np.where(x == 255, 255, (x // 4) * 4).astype(np.uint8); o = put(np.dstack([q(x) for x in A[:3]]), f'shrineva-build-{K}-map1.webp', lossless=True, quality=100), put(np.dstack([q(A[3]), q(code(outside(P))), q(code(lights(P, mw)))]), f'shrineva-build-{K}-map2.webp', lossless=True, quality=100), put(lines(W, H, D['cam']), f'shrineva-build-{K}-lines.webp', lossless=True, quality=100)
    print(K, 'pictures', n // 1024, 'KB; maps', [x // 1024 for x in o], 'KB')
