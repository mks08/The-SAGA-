"""The outside pictures of the walkthrough: python3 tools/pictures/renders.py <folder with the renders>
Written as renders/shrineva-<id>[-md|-sm].webp (ids: TOUR_STOPS in media.config.ts). A changed picture gets a new name: browsers keep pictures for a year.
The two day renders are lifted a little (the front looks north and stands in its own shade in the morning light)."""
import os, sys
import numpy as np
from PIL import Image
R = sys.argv[1]; I = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src/assets/images/renders/')
def lift(im, g, s):
    a = np.asarray(im, np.float32) / 255; a = a ** g; l = a @ np.array([.299, .587, .114], np.float32); a = l[..., None] + (a - l[..., None]) * s; return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
for src, name, g in (('N_w_front_day', 'front-day', .86), ('N_w_gate_day', 'street-wall', .84), ('N_w_walkl_day', 'walking-entrance', .82), ('N_w_front_eve', 'front-lights', 1), ('N_w_walkl_eve', 'entrance-lights', 1)):
    im = Image.open(f'{R}/{src}.png').convert('RGB'); w, h = im.size
    if g != 1: im = lift(im, g, 1.05)
    if abs(w / h - 1.6) > .01: d = round(h - w / 1.6); im = im.crop((0, d, w, h))
    for s, x, q in ((1600, '', 80), (1000, '-md', 78), (640, '-sm', 76)): im.resize((s, round(s / 1.6)), Image.LANCZOS).save(f'{I}shrineva-{name}{x}.webp', 'WEBP', quality=q, method=6)
    print(name, [os.path.getsize(f'{I}shrineva-{name}{x}.webp') // 1024 for x in ('', '-md', '-sm')], 'KB')
