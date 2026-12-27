"""Pictures for the brochure and the plan set, as JPEGs of the size they are printed at, so the PDFs stay small enough to forward.
The renders come from src/assets/images; the upright cover picture is tools/brochure/cover-source.jpg."""
import os
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(os.path.join(here, '..', '..')); imgs = os.path.join(root, 'src/assets/images'); out = os.path.join(here, 'img'); os.makedirs(out, exist_ok=True)

def jpg(src, name, w, q=82, box=None):
    im = Image.open(src).convert('RGB')
    if box: W, H = im.size; im = im.crop((round(box[0] * W), round(box[1] * H), round(box[2] * W), round(box[3] * H)))
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(out, name), 'JPEG', quality=q, optimize=True, progressive=True)

jpg(os.path.join(here, 'cover-source.jpg'), 'cover.jpg', 1440, 86)
for n, w in {'front-day': 1600, 'front-evening': 1100, 'street-wall': 1600, 'walking-entrance': 1100, 'east-walk': 1100, 'lift-lobby': 1600, 'stairs': 1100, 'parking': 1100, 'open-floor': 1600, 'west-side': 1100}.items(): jpg(f'{imgs}/renders/{n}.webp', f'{n}.jpg', w)
def paper_crop(src, name, ratio, w=1100, pad=.035):
    """The opened building without the empty paper around it, at the shape of its frame (ratio = width / height)."""
    im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(int); d = np.abs(a - a[6:26, 6:26].reshape(-1, 3).mean(0)).max(2) > 34; ys, xs = np.where(d); W, H = im.size
    x0, x1, y0, y1 = xs.min() - pad * W, xs.max() + pad * W, ys.min() - pad * H, ys.max() + pad * H; cw, ch = x1 - x0, y1 - y0
    if cw / ch < ratio: cw = ch * ratio
    else: ch = cw / ratio
    k = min(1, W / cw, H / ch); cw, ch = cw * k, ch * k; cx, cy = np.clip((x0 + x1) / 2, cw / 2, W - cw / 2), np.clip((y0 + y1) / 2, ch / 2, H - ch / 2); im = im.crop(tuple(round(v) for v in (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)))
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(out, name), 'JPEG', quality=84, optimize=True, progressive=True)
paper_crop(f'{imgs}/levels/level-all-1200.webp', 'level-all.jpg', 104 / 113)
paper_crop(f'{imgs}/levels/level-f1-1200.webp', 'level-f1.jpg', 82 / 89)
# Site photographs are used uncropped; the front view is portrait, the others landscape.
for n in ('front-day', 'ground-level', 'upper-floor-south', 'upper-floor-north', 'apollo-side', 'nift-side'): jpg(f'{imgs}/photos/{n}.webp', f'site-{n}.jpg', 1000 if n != 'front-day' else 900, 80)
# The same lockup as the website: the SG monogram beside the SHRINEVA wordmark (src/app/components/brand-logo).
for a, b in (('logo-wordmark', 'logo'), ('logo-mark', 'mark')): Image.open(f'{imgs}/{a}.webp').convert('RGBA').save(os.path.join(out, b + '.png'), 'PNG', optimize=True)
print('prepared', len(os.listdir(out)), 'pictures')
