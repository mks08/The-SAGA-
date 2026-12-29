"""The site photographs for the website and the brochure, from the owner's own files: python3 tools/pictures/photos.py <folder with IMG_*.jpeg>
Only light, haze, colour, level and upright lines and the crop are changed. Nothing is added, removed or painted over: they show the building as it stands.
The front is cropped above the wall: the permit board on it carries a name and a phone number, and the men at work were not asked. A changed picture gets a new name."""
import os, re, sys
import numpy as np, cv2
from PIL import Image, ImageOps, ImageCms
import io
U = sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); OUT = os.path.join(ROOT, 'src/assets/images/photos/'); F = {}
for f in os.listdir(U):
    m = re.search(r'IMG_(\d+)\.jpe?g$', f)
    if m: F.setdefault(int(m.group(1)), os.path.join(U, f))
# name: (photo, crop x0 y0 x1 y1 in parts of the picture, turn in degrees, haze taken out, light, shadows, warmth, colour)
SET = {
    'front': (4311, (.0877, .0, .9317, .75), 0., .55, 1.10, .26, -.03, 1.10),
    'floor-to-road': (4150, (.0, .06, 1., .95), 0., 0, 1.15, .32, -.07, 1.06),
    'floor-to-back': (4169, (.0, .0, 1., 1.), .3, 0, 1.15, .32, -.08, 1.06),
    'main-road': (4303, (.0, .10, .79, .80), -1.0, .45, 1.10, .24, -.04, 1.08),
    'towards-apollo': (4208, (.0, .135, 1., 1.), .0, .28, 1.12, .32, -.03, 1.10),
    'towards-nift': (4231, (.30, .14, 1., .84), .0, .12, 1.14, .34, -.03, 1.10),
}
UPRIGHT = {4311: (((790, 734), (752, 1311)), ((1734, 612), (1795, 1275)))}        # two edges of the building that are upright in truth
def upright(a, left, right, k=.8):
    """the photograph was taken looking up: most of the lean of the walls is taken out"""
    h, w = a.shape[:2]; X = lambda e, y: e[0][0] + (y - e[0][1]) * (e[1][0] - e[0][0]) / (e[1][1] - e[0][1]); m = h * .45; l, r = X(left, m), X(right, m)
    s = np.float32([[X(left, 0), 0], [X(right, 0), 0], [X(right, h), h], [X(left, h), h]]); d = s + (np.float32([[l, 0], [r, 0], [r, h], [l, h]]) - s) * k
    return cv2.warpPerspective(a, cv2.getPerspectiveTransform(s, d), (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
def clear(a, s):
    """takes out some of the winter haze (dark channel with an edge-true map); returns floats, so that the sky keeps its soft steps"""
    x = a.astype(np.float32) / 255; n = np.ones((25, 25)); dc = cv2.erode(x.min(2), n); A = np.array([np.percentile(x[..., c][dc >= np.percentile(dc, 99.7)], 60) for c in range(3)], np.float32); t = 1 - s * cv2.erode((x / A).min(2), n)
    g = cv2.cvtColor(a, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255; b = lambda i: cv2.blur(i, (90, 90)); mg, mt = b(g), b(t); k = (b(g * t) - mg * mt) / (b(g * g) - mg * mg + 1e-3); t = np.clip(b(k) * g + b(mt - k * mg), .45, 1)
    return np.clip((x - A) / t[..., None] + A, 0, 1) * 255
def srgb(im):
    p = im.info.get('icc_profile')
    return ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(p)), ImageCms.createProfile('sRGB'), outputMode='RGB') if p else im.convert('RGB')
def grade(a, light, shadow, warm, col):
    x = (a.astype(np.float32) / 255) ** 2.2; x *= light; x[..., 0] *= 1 + warm; x[..., 2] *= 1 - warm * .9                    # exposure and white balance in linear light
    L = (.2126 * x[..., 0] + .7152 * x[..., 1] + .0722 * x[..., 2]); s = np.clip(L, 1e-4, None) ** .45
    b = cv2.resize(cv2.GaussianBlur(cv2.resize(s, None, fx=.125, fy=.125, interpolation=cv2.INTER_AREA), (0, 0), 14), (s.shape[1], s.shape[0]), interpolation=cv2.INTER_LINEAR)       # a very wide mask lifts the shade without rims
    t = s * (1 + shadow * np.clip(1 - b / .62, 0, 1) ** 1.2); t = np.where(t > .82, .82 + (1 - np.exp(-(t - .82) / .18)) * .18, t); t = t + .055 * np.sin((np.clip(t, 0, 1) - .5) * 2 * np.pi) * .55   # soft shoulder, gentle contrast
    g = (np.clip(t, 1e-4, 1) ** (1 / .45)) / np.clip(L, 1e-4, None); y = np.clip(x * g[..., None], 0, None); Y = (.2126 * y[..., 0] + .7152 * y[..., 1] + .0722 * y[..., 2])[..., None]; y = Y + (y - Y) * col
    return np.clip(np.clip(y, 0, 1) ** (1 / 2.2) * 255 + .5, 0, 255).astype(np.uint8)
def main():
    for n in os.listdir(OUT): os.remove(OUT + n)
    for n, (k, c, turn, haze, *g) in SET.items():
        n = 'shrineva-varanasi-site-' + n
        im = srgb(ImageOps.exif_transpose(Image.open(F[k]))); a = np.asarray(im)
        if turn: h, w = a.shape[:2]; z = 1 + abs(np.radians(turn)) * max(w / h, h / w); a = cv2.warpAffine(a, cv2.getRotationMatrix2D((w / 2, h / 2), turn, z), (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        if k in UPRIGHT: a = upright(a, *UPRIGHT[k])
        a = cv2.fastNlMeansDenoisingColored(a, None, 2, 4, 5, 13) if k in (4231, 4208) else a
        if haze: a = clear(a, haze)
        h, w = a.shape[:2]; a = a[round(c[1] * h):round(c[3] * h), round(c[0] * w):round(c[2] * w)]; h, w = a.shape[:2]; r = 1.5
        if w / h > r: d = round((w - h * r) / 2); a = a[:, d:w - d]
        elif w / h < r: d = round((h - w / r) / 2); a = a[d:h - d]
        o = Image.fromarray(grade(a, *g))
        for w, s, q in ((1500, '', 74), (1000, '-md', 74), (640, '-sm', 72)):
            i = np.asarray(o.resize((w, round(w / r)), Image.LANCZOS)); i = cv2.addWeighted(i, 1.14, cv2.GaussianBlur(i, (0, 0), .9), -.14, 0); Image.fromarray(i).save(f'{OUT}{n}{s}.webp', 'WEBP', quality=q, method=6)
        print(n, a.shape, os.path.getsize(f'{OUT}{n}.webp') // 1024, 'KB')
if __name__ == '__main__': main()
