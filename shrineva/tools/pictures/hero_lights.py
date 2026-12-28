"""The first screen of the home page: python3 tools/pictures/hero_lights.py <folder with the renders>
Writes the evening pictures (wide for computers, tall for phones) and, for the opening, one picture per shape with the dark pieces that lie over the lit
building until its lights go on: ground level, Floors 1, 2, 3, the name, then the brick and the metal corner. hero-lights.ts tells the page where each piece lies.
The pieces come from a second render of the same evening with SHRINEVA's lights off; which piece a point belongs to comes from its place in the 3D model."""
import sys, os, json
import numpy as np, cv2
from PIL import Image
R = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..'); OUT = os.path.join(ROOT, 'src/assets/images/hero/'); TS = os.path.join(ROOT, 'src/app/components/home-hero/hero-lights.ts')
DELAY = {'g': .28, 'f1': .56, 'f2': .84, 'f3': 1.12, 'name': 1.42, 'skin': 1.86}
def parts(pos, w, h):
    """one mask per piece, from the point's place in the building (feet: U from the west wall, V from the front, Z height)"""
    P = pos / .3048; ok = np.isfinite(P[..., 0]); U, V, Z = P[..., 0], -P[..., 1], P[..., 2]; B = ok & (U > -2) & (U < 42.5) & (V > -8.6) & (V < 95) & (Z > 9.2)
    tower = B & (U > 30.6) & (V < -4.4) & (Z < 41.5); metal = B & (U < 3.6) & (V < 5) & (Z < 45.2); skin = tower | metal; name = B & ((Z >= 44.2) | ((U > 30.6) & (V < -4.4) & (Z >= 41.5)))
    r = {'f1': B & (Z < 20.6) & ~skin, 'f2': B & (Z >= 20.6) & (Z < 32.1) & ~skin, 'f3': B & (Z >= 32.1) & (Z < 44.2) & ~skin & ~name, 'name': name, 'skin': skin}; r['g'] = ~B
    return {k: cv2.resize(v.astype(np.uint8) * 255, (w, h), interpolation=cv2.INTER_LINEAR) > 127 for k, v in r.items()}
def one(kind, lit, off, posf, aw, sizes, q):
    im = Image.open(lit).convert('RGB'); names = []
    for w in sizes: n = f'shrineva-evening-{kind}-{w}.webp'; im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(OUT + n, 'WEBP', quality=q, method=6); names.append(n)
    ah = round(aw * im.height / im.width); L = np.asarray(im.resize((aw, ah), Image.LANCZOS)).astype(np.float32); D = np.asarray(Image.open(off).convert('RGB').resize((aw, ah), Image.LANCZOS)).astype(np.float32)
    M = parts(np.load(posf), aw, ah); diff = cv2.GaussianBlur(np.abs(L - D).max(2), (0, 0), aw / 500); k = lambda n: np.ones((n | 1, n | 1), np.uint8); e = max(3, round(aw / 260)); boxes = []; cut = []
    for n in ('g', 'f1', 'f2', 'f3', 'name', 'skin'):
        m = M[n].astype(np.uint8)
        if n in ('g', 'name'):                                                # only where the light changes something; the sky stays as it is
            lim = (diff > 7).astype(np.uint8); lim = cv2.morphologyEx(cv2.dilate(lim, k(e * 3)), cv2.MORPH_CLOSE, k(e * 5)); near = cv2.dilate(M['name'].astype(np.uint8), k(round(aw / 14))) if n == 'name' else None
            m = (m & lim) if n == 'g' else ((m | (near & lim & ~cv2.erode((M['f1'] | M['f2'] | M['f3'] | M['skin']).astype(np.uint8), k(3)))) > 0).astype(np.uint8)
        a = cv2.GaussianBlur(cv2.dilate(m, k(e)).astype(np.float32), (0, 0), e / 2.6); a = np.clip(a * 1.25 - .1, 0, 1); ys, xs = np.where(a > .01); x0, x1, y0, y1 = max(0, xs.min() - 2), min(aw, xs.max() + 3), max(0, ys.min() - 2), min(ah, ys.max() + 3); boxes.append((n, x0, y0, x1 - x0, y1 - y0)); c = np.dstack([D, a * 255])[y0:y1, x0:x1]; c[..., :3] *= (c[..., 3:] > 0); cut.append(np.clip(c + .5, 0, 255).astype(np.uint8))
    # all pieces in one file, side by side in rows
    AW = max(b[3] for b in boxes); rows = []; x = y = rh = 0; place = []
    for (n, _, _, w, h) in sorted(boxes, key=lambda b: -b[4]):
        if x + w > max(AW, aw): y += rh + 4; x = rh = 0
        place.append((n, x, y)); x += w + 4; rh = max(rh, h)
    W, H = max(p[1] + next(b[3] for b in boxes if b[0] == p[0]) for p in place), y + rh; A = np.zeros((H, W, 4), np.uint8); at = {}
    for n, px, py in place: i = [b[0] for b in boxes].index(n); c = cut[i]; A[py:py + c.shape[0], px:px + c.shape[1]] = c; at[n] = (px, py)
    f = f'shrineva-evening-{kind}-lights.webp'; Image.fromarray(A).save(OUT + f, 'WEBP', quality=58, alpha_quality=60, method=6); r = []
    for n, x0, y0, w, h in boxes:
        px, py = at[n]; pc = lambda v: f'{v:.3f}'.rstrip('0').rstrip('.') + '%'; bx = px / (W - w) * 100 if W > w else 0; by = py / (H - h) * 100 if H > h else 0
        r.append({'id': n, 'delay': DELAY[n], 'css': f'left:{pc(x0 / aw * 100)};top:{pc(y0 / ah * 100)};width:{pc(w / aw * 100)};height:{pc(h / ah * 100)};background-size:{pc(W / w * 100)} {pc(H / h * 100)};background-position:{pc(bx)} {pc(by)}'})
    # check: every piece dark = the picture with the lights off
    C = L.copy()
    for (n, x0, y0, w, h), c in zip(boxes, cut): al = c[..., 3:].astype(np.float32) / 255; C[y0:y0 + h, x0:x0 + w] = C[y0:y0 + h, x0:x0 + w] * (1 - al) + c[..., :3] * al
    print(kind, 'atlas', (W, H), os.path.getsize(OUT + f) // 1024, 'KB; pictures', [(n.split('-')[-1], os.path.getsize(OUT + n) // 1024) for n in names], 'KB; all dark differs from the unlit render by', round(float(np.abs(C - D).mean()), 2)); Image.fromarray(C.astype(np.uint8)).save(f'/tmp/dark-{kind}.png'); return r
o = {'wide': one('wide', f'{R}/N_wide9_eve.png', f'{R}/O_wide9_eve.png', f'{R}/pos_wide9_800x450.npy', 1500, (1280, 1920, 2400), 80), 'tall': one('tall', f'{R}/N_hero_eve.png', f'{R}/O_hero_eve.png', f'{R}/pos_hero_480x600.npy', 860, (640, 860, 1080, 1440), 78)}
open(TS, 'w').write('''/**
 * Where the dark pieces of the opening lie over the evening picture (percent of the picture) and when each fades, in seconds after the veil starts to lift.
 * Written by tools/pictures/hero_lights.py; do not edit by hand.
 */
export interface HeroLight { id: string; delay: number; css: string; }
export const HERO_LIGHTS: { wide: HeroLight[]; tall: HeroLight[] } = ''' + json.dumps(o, indent=2).replace('"id"', 'id').replace('"delay"', 'delay').replace('"css"', 'css').replace('"wide"', 'wide').replace('"tall"', 'tall').replace('"', "'") + ';\n'); print('hero-lights.ts written')
