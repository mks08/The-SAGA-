"""Makes the pictures of the building explorer and of the walkthrough from finished renders (PNG).

    python3 tools/explorer/build-explorer-image.py explorer evening.png        -> explorer/shrineva-evening-{1110,740,480}.webp (740 : 804)
    python3 tools/explorer/build-explorer-image.py stop front-day front.png    -> renders/front-day{,-md,-sm}.webp (1600, 1000 and 640 px, 16 : 10)
    python3 tools/explorer/build-explorer-image.py level f1 opened-floor-1.png -> levels/level-f1-{1200,600}.webp (1200 : 1304)

The outlines, markers and labels in src/app/config/explorer.config.ts belong to one camera. When the camera of a render changes, measure them again.
Pictures are cached for a year by the server: give a changed picture a new name."""
import os
import sys
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'assets', 'images')


def crop(im, ratio):
    w, h = im.size
    if w / h > ratio:
        n = round(h * ratio); x = (w - n) // 2; return im.crop((x, 0, x + n, h))
    n = round(w / ratio); y = (h - n) // 2; return im.crop((0, y, w, y + n))


def save(im, path, w, h, q):
    p = os.path.join(OUT, path); os.makedirs(os.path.dirname(p), exist_ok=True)
    im.resize((w, h), Image.LANCZOS).save(p, 'WEBP', quality=q, method=6); print(path, w, h, os.path.getsize(p) // 1024, 'KB')


kind = sys.argv[1]
if kind == 'explorer':
    im = crop(Image.open(sys.argv[2]).convert('RGB'), 740 / 804)
    for w, h, q in ((1110, 1206, 80), (740, 804, 78), (480, 522, 76)): save(im, f'explorer/shrineva-evening-{w}.webp', w, h, q)
elif kind == 'stop':
    im = crop(Image.open(sys.argv[3]).convert('RGB'), 1.6)
    for s, w, h, q in (('', 1600, 1000, 82), ('-md', 1000, 625, 80), ('-sm', 640, 400, 78)): save(im, f'renders/{sys.argv[2]}{s}.webp', w, h, q)
elif kind == 'level':
    im = crop(Image.open(sys.argv[3]).convert('RGB'), 1200 / 1304)
    for w, h, q in ((1200, 1304, 80), (600, 652, 78)): save(im, f'levels/level-{sys.argv[2]}-{w}.webp', w, h, q)
else:
    sys.exit(__doc__)
