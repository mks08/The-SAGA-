"""The scroll flow of the home page: python3 tools/pictures/flow.py <folder with F0..F4.png and orb_00..19.png>
  F0..F4     the building cut into its levels, seen from above, each on nothing (ground level, Floors 1 to 3, fourth floor and roof): one frame, so they lie exactly over each other
  orb_*      the turn from the street view of the first screen to that view (computers)
Writes src/assets/images/flow/."""
import sys, os, glob, numpy as np
from PIL import Image
S = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src/assets/images/flow/'); os.makedirs(OUT, exist_ok=True); t = 0
def put(im, n, q, a): f = OUT + n; im.save(f, 'WEBP', quality=q, alpha_quality=a, method=6); return os.path.getsize(f)
def clean(a):
    """no colour under what cannot be seen: smaller files"""
    a[a[..., 3] < 3] = 0; return a
s0 = s1 = 0
for i in range(5):
    im = Image.fromarray(clean(np.asarray(Image.open(f'{S}/F{i}.png').convert('RGBA')).copy())); s0 += put(im.resize((1000, 1087), Image.LANCZOS), f'shrineva-floor-{i}-1000.webp', 74, 70); s1 += put(im.resize((720, 783), Image.LANCZOS), f'shrineva-floor-{i}-720.webp', 72, 65)
F = sorted(glob.glob(f'{S}/orb_*.png')); n = len(F)
for i, f in enumerate(F):
    a = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32).copy(); h, w = a.shape[:2]; l = a[..., :3].max(-1); a[..., 3] = np.where((l < 26) & (a[..., 3] < 190), 0, a[..., 3])           # without the shadow on the ground: the floors that follow have none
    if i < n * .34: q = np.clip(np.arange(w) / (w * .10), 0, 1); a[..., 3] *= (q * q * (3 - 2 * q))[None]       # the street goes on beyond the frame on the left
    t += put(Image.fromarray(clean(a.astype(np.uint8))).resize((720, 720), Image.LANCZOS), f'shrineva-turn-{i:02d}.webp', 58 if 0 < i < n - 1 else 72, 45)
print('floors', s0 // 1024, 'KB for computers,', s1 // 1024, 'KB for phones; the turn', t // 1024, 'KB in', n, 'pictures')
