"""The first picture of the home page: python3 tools/pictures/hero.py <folder with N_wide9_eve.png and N_hero_eve.png>
Wide for computers, tall for phones and tablets. A changed picture gets a new name (NAME, and the same name in src/app/config/media.config.ts): browsers keep pictures for a year.
After a change also run tools/pictures/opening.py: the opening ends on this picture."""
import os, sys
from PIL import Image
R = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src/assets/images/hero/'); NAME = 'shrineva-chandmari-varanasi'
os.makedirs(OUT, exist_ok=True)
for kind, src, sizes, q in (('wide', 'N_wide9_eve', (1280, 1600, 1920, 2400), 80), ('tall', 'N_hero_eve', (640, 750, 860, 1080, 1440), 77)):
    im = Image.open(f'{R}/{src}.png').convert('RGB')
    for w in sizes:
        f = f'{OUT}{NAME}-{kind}-{w}.webp'; im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(f, 'WEBP', quality=q, method=6); print(f.split('/')[-1], os.path.getsize(f) // 1024, 'KB')
