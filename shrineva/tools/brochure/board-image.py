"""the picture of the site board: the building in the evening, running out into the dark ground of the text: python3 board-image.py source.png"""
import sys, os
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size
for n, w, h, d, top in (('a3', 297, 181, 250, .06), ('2x3', 609.6, 424, 130, .03)):
    k = W / w; ch = h * k; y = min(H * top, H - ch); a = np.asarray(im.resize((round(w * d / 25.4), round(h * d / 25.4)), Image.LANCZOS, box=(0, y, W, y + ch))).astype(np.float32); m = round(a.shape[0] * .12); t = np.linspace(0, 1, m, dtype=np.float32)[:, None, None] ** 1.3; g = np.array([20, 17, 15], np.float32); a[-m:] = a[-m:] * (1 - t) + g * t
    Image.fromarray((a + .5).astype(np.uint8)).save(os.path.join(here, f'press/img/board-{n}.png')); print(n, a.shape, 'source', round(k * 25.4), 'dpi')
