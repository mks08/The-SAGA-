"""Renders for the walkthrough and the picture for shared links: python3 tools/pictures/renders.py <folder with the renders>
A changed picture gets a new name: browsers keep pictures for a year."""
import os, sys
from PIL import Image
R = sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); I = os.path.join(ROOT, 'src/assets/images/')
for src, name in (('N_w_front_eve', 'front-lights'), ('N_w_walkl_eve', 'entrance-lights')):
    im = Image.open(f'{R}/{src}.png').convert('RGB'); w, h = im.size
    if abs(w / h - 1.6) > .01: d = round(h - w / 1.6); im = im.crop((0, d, w, h))
    for s, x, q in ((1600, '', 82), (1000, '-md', 80), (640, '-sm', 78)): im.resize((s, round(s / 1.6)), Image.LANCZOS).save(f'{I}renders/{name}{x}.webp', 'WEBP', quality=q, method=6)
    print(name, [os.path.getsize(f'{I}renders/{name}{x}.webp') // 1024 for x in ('', '-md', '-sm')], 'KB')
