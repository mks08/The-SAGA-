"""How the press file looks on coated paper, and the four plates apart: python3 press-proof.py file.pdf outdir [dpi]  (pages as sRGB PNG, cut to the trim)"""
import sys, os, subprocess, glob, tempfile
import numpy as np
from PIL import Image, ImageCms
Image.MAX_IMAGE_PIXELS = None
src, out = sys.argv[1], sys.argv[2]; dpi = int(sys.argv[3]) if len(sys.argv) > 3 else 150; os.makedirs(out, exist_ok=True); t = tempfile.mkdtemp()
subprocess.run(['gs', '-q', '-dNOPAUSE', '-dBATCH', '-dSAFER', '-sDEVICE=tiff32nc', f'-r{dpi}', '-dTextAlphaBits=4', '-dGraphicsAlphaBits=4', f'-sOutputFile={t}/%d.tif', src], check=True)
P = ImageCms.getOpenProfile('/usr/share/texlive/texmf-dist/tex/generic/colorprofiles/FOGRA39L_coated.icc'); S = ImageCms.createProfile('sRGB'); T = ImageCms.buildTransform(P, S, 'CMYK', 'RGB', renderingIntent=1, flags=ImageCms.Flags.BLACKPOINTCOMPENSATION)
import pikepdf; d = pikepdf.open(src)
for i, p in enumerate(d.pages):
    im = Image.open(f'{t}/{i + 1}.tif'); b = [float(v) for v in p.TrimBox]; H = float(p.MediaBox[3]); k = dpi / 72; box = tuple(round(v * k) for v in (b[0], H - b[3], b[2], H - b[1])); a = np.asarray(im); print(i + 1, im.size, im.mode, 'most ink', round(float(a.astype(int).sum(2).max()) / 2.55), '%')
    ImageCms.applyTransform(im.crop(box), T).save(f'{out}/p{i + 1}.png'); im.save(f'{out}/cmyk{i + 1}.tif', compression='tiff_lzw')
