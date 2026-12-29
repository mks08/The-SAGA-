"""The pages of both PDFs as pictures for the website and for picture searches: python3 tools/pictures/brochure_pages.py  (needs pdftoppm)
Three sizes of every page: 1000, 640 (-md, for the booklet of the home page) and 420 (-sm). When the pages change, give the pictures a new name here and in media.config.ts: browsers keep pictures for a year."""
import os, subprocess, glob, re
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); OUT = os.path.join(ROOT, 'src/assets/images/brochure/'); os.makedirs(OUT, exist_ok=True)
cfg = open(os.path.join(ROOT, 'src/app/config/media.config.ts')).read(); names = {int(n): f for n, f in re.findall(r"page\((\d), '([a-z-]+)'", cfg)}
def pages(pdf, tag): subprocess.run(['pdftoppm', '-r', '125', '-png', os.path.join(ROOT, 'src/assets', pdf), f'/tmp/{tag}'], check=True); return sorted(glob.glob(f'/tmp/{tag}-*.png'))
[os.remove(f) for f in glob.glob('/tmp/bpg-*.png') + glob.glob('/tmp/fpg-*.png') + glob.glob(OUT + '*.webp')]
b = pages('shrineva-brochure.pdf', 'bpg'); f = pages('shrineva-floor-plans.pdf', 'fpg'); assert len(b) == len(names) == 8, (len(b), len(names))
for i, p in enumerate(b): im = Image.open(p).convert('RGB'); n = f'{OUT}shrineva-varanasi-brochure-{i + 1}-{names[i + 1]}'; im.resize((1000, 1415), Image.LANCZOS).save(n + '.webp', quality=80, method=6); im.resize((640, 906), Image.LANCZOS).save(n + '-md.webp', quality=78, method=6); im.resize((420, 594), Image.LANCZOS).save(n + '-sm.webp', quality=76, method=6)
for p, n in ((b[0], 'shrineva-varanasi-brochure-cover'), (f[0], 'shrineva-varanasi-floor-plans-cover')): [Image.open(p).convert('RGB').resize(z, Image.LANCZOS).save(f'{OUT}{n}{e}.webp', quality=80, method=6) for z, e in (((909, 1287), ''), ((420, 595), '-sm'))]
print(len(os.listdir(OUT)), 'pictures', sum(os.path.getsize(OUT + x) for x in os.listdir(OUT)) // 1024, 'KB')
