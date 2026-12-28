"""The site photographs for the website and the brochure, from the owner's own files: python3 tools/pictures/photos.py <folder with IMG_*.jpeg>
Only light, colour, a level horizon and the crop are changed. Nothing is added, removed or painted over: they show the building as it stands."""
import os, re, sys
import numpy as np, cv2
from PIL import Image, ImageOps, ImageCms
import io
U = sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); OUT = os.path.join(ROOT, 'src/assets/images/photos/'); F = {}
for f in os.listdir(U):
    m = re.search(r'IMG_(\d+)\.jpe?g$', f)
    if m: F.setdefault(int(m.group(1)), os.path.join(U, f))
# name: (photo, crop x0 y0 x1 y1 in parts of the picture, turn in degrees, light, shadows, warmth, colour)
SET = {
    'shrineva-site-front': (4311, (.0, .0, 1., 1.), 0., 1.06, .20, -.05, 1.05),
    'shrineva-site-floor-to-road': (4150, (.0, .06, 1., .95), 0., 1.10, .22, -.05, 1.04),
    'shrineva-site-floor-to-back': (4169, (.0, .0, 1., 1.), .3, 1.10, .24, -.05, 1.04),
    'shrineva-site-main-road': (4303, (.0, .10, .79, .80), -1.0, 1.05, .16, -.04, 1.05),
    'shrineva-site-towards-apollo': (4208, (.0, .135, 1., 1.), .0, 1.10, .26, -.02, 1.08),
    'shrineva-site-towards-nift': (4231, (.30, .14, 1., .84), .0, 1.12, .28, -.03, 1.08),
}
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
    for n, (k, c, turn, *g) in SET.items():
        im = srgb(ImageOps.exif_transpose(Image.open(F[k]))); a = np.asarray(im)
        if turn: h, w = a.shape[:2]; z = 1 + abs(np.radians(turn)) * max(w / h, h / w); a = cv2.warpAffine(a, cv2.getRotationMatrix2D((w / 2, h / 2), turn, z), (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        h, w = a.shape[:2]; a = a[round(c[1] * h):round(c[3] * h), round(c[0] * w):round(c[2] * w)]; h, w = a.shape[:2]; r = 4 / 3 if k == 4311 else 1.5
        if w / h > r: d = round((w - h * r) / 2); a = a[:, d:w - d]
        elif w / h < r: d = round((h - w / r) / 2); a = a[d:h - d]
        a = cv2.fastNlMeansDenoisingColored(a, None, 2, 4, 5, 13) if k in (4231, 4208) else a; a = grade(a, *g); o = Image.fromarray(a)
        for w, s, q in ((1500, '', 82), (720, '-sm', 78)):
            i = np.asarray(o.resize((w, round(w / r)), Image.LANCZOS)); i = cv2.addWeighted(i, 1.22, cv2.GaussianBlur(i, (0, 0), .9), -.22, 0); Image.fromarray(i).save(f'{OUT}{n}{s}.webp', 'WEBP', quality=q, method=6)
        print(n, a.shape, os.path.getsize(f'{OUT}{n}.webp') // 1024, 'KB')
if __name__ == '__main__': main()
