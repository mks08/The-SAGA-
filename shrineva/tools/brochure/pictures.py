"""Pictures for the brochure and the plan set, each cut to its frame.
   python3 tools/brochure/pictures.py screen   -> img/screen/*.jpg   about 190 dots per inch, so the PDF stays small enough to forward
   python3 tools/brochure/pictures.py press    -> img/press/*.png    300 dots per inch, for paper
The large renders are kept outside the repository (RENDERS, first match wins); without them the pictures in src/ and the website's are used.
Everything see-through (the fade under the cover picture, the logo's soft edge) is worked into the pictures: some PDF viewers draw it in pink."""
import os, sys, subprocess
import numpy as np, cv2
from PIL import Image
from free import free
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.abspath(os.path.join(here, '..', '..')); web = os.path.join(root, 'src/assets/images'); MODE = sys.argv[1] if len(sys.argv) > 1 else 'screen'; PRESS = MODE == 'press'
out = os.path.join(here, 'img', MODE); os.makedirs(out, exist_ok=True); DPI = 300 if PRESS else 190; D = DPI / 25.4; EXT = '.png' if PRESS else '.jpg'
RENDERS = os.environ.get('RENDERS', '/home/claude/br/nl/fin:/home/claude/v4/wk/fin').split(':'); low = []
def find(*names):
    for n in names:
        for d in RENDERS + [os.path.join(here, 'src'), here, os.path.join(web, 'renders'), os.path.join(web, 'photos')]:
            for e in ('.png', '.jpg', '.webp'):
                p = os.path.join(d, n + e)
                if os.path.exists(p): return p
    raise SystemExit('missing ' + str(names))
def save(im, name, q=88): im.save(os.path.join(out, name + EXT), compress_level=3) if PRESS else im.save(os.path.join(out, name + EXT), 'JPEG', quality=q, subsampling=0, optimize=True, progressive=False)
def sharpen(im, a=35): return Image.fromarray(cv2.addWeighted(np.asarray(im), 1 + a / 100, cv2.GaussianBlur(np.asarray(im), (0, 0), .8), -a / 100, 0))
def fit(name, w, h, src, pos=(.5, .5)):
    """w and h in millimetres; pos says which part stays when the shapes differ; h = 0 keeps the shape of the picture"""
    im = Image.open(src).convert('RGB'); W, H = im.size; h = h or w * H / W; k = min(W / w, H / h); cw, ch = w * k, h * k; x, y = max(0, (W - cw) * pos[0]), max(0, (H - ch) * pos[1]); cw, ch = min(cw, W - x), min(ch, H - y)
    save(sharpen(im.resize((round(w * D), round(h * D)), Image.LANCZOS, box=(x, y, x + cw, y + ch))), name); dpi = k * 25.4; low.append((name, round(dpi))) if dpi < (230 if PRESS else 150) else None
def cover(name, w, h, t, n):
    """picture over the full width, t mm of its sky cut off; the fade over its last n mm and the dark ground of the text are part of the picture"""
    im = Image.open(find('N_hero_eve', 'cover-source')).convert('RGB'); W, H = im.size; k = W / w; tw, th = round(w * D), round(h * D); a = np.asarray(sharpen(im.crop((0, round(t * k), W, H)).resize((tw, round((H / k - t) * D)), Image.LANCZOS))).astype(np.float32); ah = len(a); g = np.array([15, 17, 25], np.float32); c = np.empty((th, tw, 3), np.float32); c[:] = g; c[:ah] = a
    m = round(n * D); f = np.linspace(0, 1, m, dtype=np.float32)[:, None, None]; f = f * f * (3 - 2 * f); c[ah - m:ah] = c[ah - m:ah] * (1 - f) + g * f
    c = np.clip(c + np.random.default_rng(3).normal(0, 1.1 if PRESS else .7, (th, tw, 1)), 0, 255); save(Image.fromarray((c + .5).astype(np.uint8)), name, 90); low.append((name, round(k * 25.4))) if k * 25.4 < (230 if PRESS else 150) else None
def paper(name, w, h, src): save(free(src, w / h, round(w * D), pad=.02), name, 93)
B = 3 if PRESS else 0; S = lambda n: os.path.join(here, 'src', n + '.png')
cover('cover', 210 + 2 * B, 297 + 2 * B, 4, 50)
fit('front-day', *((119, 114) if PRESS else (119, 98)), find('N_w_front_day', 'shrineva-front-day'), (.47, .5))
fit('entrance-evening', 88, 50 if PRESS else 45, find('N_w_walkl_eve', 'W_w_walkl_eve', 'entrance-evening'), (.5, .62)); fit('open-floor-front', 88, 50 if PRESS else 45, find('W_w_floor2_day', 'open-floor-front'), (.5, .6))
paper('level-all', 88, 104, S('level-all')); paper('open-floor-iso', 100, 97, S('level-1')); fit('open-floor-long', 76, 97, find('W_w_floor_day', 'open-floor-long', 'open-floor'), (.58, .5))
fit('lift-lobby', 210 + 2 * B, (90 if PRESS else 106) + B, find('H_w_hall_eve', 'W_w_hall_eve', 'lift-lobby'), (.5, .5))
for n, s, p in (('east-walk', 'W_w_east_eve', .5), ('stairs', 'W_w_stair_day', .45), ('parking', 'W_w_park_day', .5)): fit(n, 57.33, 60, find(s, n), (p, .5))
if PRESS:
    fit('parking-p', 55, 33, find('W_w_park_day', 'parking')); paper('open-4p', 55, 47, S('level-4')); paper('open-allp', 55, 50, S('level-all'))
else:
    cover('cover-plans', 210, 297, 30, 42)
    paper('open-g', 62, 43, S('level-g')); paper('open-1', 62, 43, S('level-1')); paper('open-4', 62, 66, S('level-4')); paper('open-all', 62, 66, S('level-all'))
    fit('parking-s', 62, 47, find('W_w_park_day', 'parking')); fit('open-floor-s', 62, 47, find('W_w_floor2_day', 'open-floor-front'), (.5, .6))
    fit('site-front', 99, 103, os.path.join(web, 'photos/shrineva-varanasi-site-front.webp'), (.47, .3)); [fit('site-' + n, w, 0, os.path.join(web, f'photos/shrineva-varanasi-site-{n}.webp')) for n, w in (('floor-to-back', 75), ('floor-to-road', 75), ('towards-apollo', 87), ('towards-nift', 87))]
# the SG mark on the colour of the page
m = Image.open(f'{web}/logo-mark.webp').convert('RGBA'); p = Image.new('RGBA', m.size, (242, 238, 227, 255)); p.alpha_composite(m); p.convert('RGB').save(os.path.join(out, 'mark.png'))
# the ground of the map as one picture; its names are drawn on top as vectors
j = os.path.join(out, 'map-base' + EXT); base = os.path.join(here, 'location-map-base.svg')
if not os.path.exists(j) or os.path.getmtime(j) < os.path.getmtime(base):
    js = "const {chromium}=require('/opt/npm-tools/node_modules/playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:926},deviceScaleFactor:+process.argv[3]});await p.setContent('<style>*{margin:0}svg{display:block;width:1500px;height:926px}</style>'+require('fs').readFileSync(process.argv[1],'utf8'));await p.screenshot({path:process.argv[2]});await b.close();})()"
    subprocess.run(['node', '-e', js, base, '/tmp/map-base.png', '2.36' if PRESS else '1.5'], check=True); save(Image.open('/tmp/map-base.png').convert('RGB'), 'map-base', 93)
print(MODE, len(os.listdir(out)), 'pictures at', DPI, 'dpi; smaller than wished:', low or 'none')
