"""Turns pages.pdf (RGB, 216 x 303 mm) into the file for the press: python3 tools/brochure/to-press.py [pages.pdf] [out.pdf] [title]
Inks: cyan, magenta, yellow, black (FOGRA39, coated paper). Text is black ink only and becomes outlines, pictures are 300 dpi with at most 300 % ink,
3 mm to cut off on every side, crop marks, Trim and Bleed boxes, output intent. Nothing see-through."""
import sys, os, io, subprocess, tempfile, zlib, datetime
import numpy as np, pikepdf
from pikepdf import Name, Array, Dictionary, Operator, Stream
from PIL import Image, ImageCms
PLAIN = '--plain' in sys.argv; sys.argv = [q for q in sys.argv if q != '--plain']       # boards: the page is the finished size, no marks
here = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, 'press/pages.pdf'); OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(here, 'press/SHRINEVA_Brochure_Print.pdf'); TITLE = sys.argv[3] if len(sys.argv) > 3 else 'SHRINEVA brochure'
ICC = '/usr/share/texlive/texmf-dist/tex/generic/colorprofiles/FOGRA39L_coated.icc'; TAC = 288
P = ImageCms.getOpenProfile(ICC); S = ImageCms.createProfile('sRGB'); FL = ImageCms.Flags.BLACKPOINTCOMPENSATION | ImageCms.Flags.HIGHRESPRECALC; T = ImageCms.buildTransform(S, P, 'RGB', 'CMYK', renderingIntent=1, flags=FL)
FIX = {  # the colours of the brochure, given by hand so that they print clean
    '000000': (0, 0, 0, 100), '14110e': (0, 0, 0, 100), '1c1914': (0, 0, 0, 100), '14110f': (45, 40, 40, 100), '2b2723': (30, 30, 30, 95), '3a3a3a': (0, 0, 0, 82), '4d4a42': (0, 0, 0, 78), '5b5347': (0, 0, 0, 76), '5d5a4c': (0, 0, 0, 74), '6b675d': (0, 0, 0, 68), '6f6a5e': (0, 0, 0, 66), '6b6455': (0, 0, 0, 68), '8a857a': (0, 0, 0, 55),
    'c9c3b6': (0, 2, 8, 26), 'f2eee3': (6, 6, 13, 0), 'f3eee3': (6, 6, 13, 0), 'e8e0d0': (10, 11, 20, 0), 'fbf8f1': (2, 2, 6, 0), 'fffdf8': (0, 0, 3, 0), 'fff7e8': (0, 3, 9, 0), 'd8d0c2': (14, 14, 23, 0), 'ffffff': (0, 0, 0, 0),
    '8a6420': (0, 40, 96, 56), '6f5a2a': (0, 24, 84, 72), '8a6d33': (0, 28, 80, 60), 'a07a2e': (0, 32, 88, 48), '8d8468': (0, 4, 36, 60), 'e8cf96': (8, 17, 48, 0), '8f4f38': (0, 64, 68, 52), '9c4a30': (0, 72, 80, 44), '137a4b': (86, 20, 85, 24), '1e6c44': (84, 26, 84, 34), 'c0392b': (12, 92, 92, 4), 'e6b651': (9, 29, 78, 0),
    # thin lines and small lettering of the plans: one or two inks, so that they stay crisp
    'b3ad9f': (0, 0, 6, 36), '9d998d': (0, 0, 6, 46), 'b6af9c': (0, 2, 10, 34), 'b3a785': (0, 6, 30, 36), '7a5a20': (0, 34, 90, 58), '3f6f68': (62, 0, 30, 55), '2f6b4f': (78, 0, 70, 50), 'a39d90': (0, 2, 10, 42)}
seen = {}
def cmyk(rgb):
    h = '%02x%02x%02x' % tuple(round(float(v) * 255) for v in rgb)
    if h not in seen:
        if h in FIX: c = FIX[h]
        else:
            r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
            if max(r, g, b) - min(r, g, b) < 22 and max(r, g, b) < 130: c = (0, 0, 0, round(100 - (.3 * r + .59 * g + .11 * b) / 2.55 * .92))
            else: c = tuple(round(v / 2.55) for v in ImageCms.applyTransform(Image.new('RGB', (1, 1), (r, g, b)), T).getpixel((0, 0)))
        seen[h] = c
    return [round(v / 100, 3) for v in seen[h]]
def recolour(s):
    out = []; ins = list(pikepdf.parse_content_stream(s)); n = 0
    for x in ins:
        o = str(x.operator)
        if o in ('rg', 'RG'): out.append(([pikepdf.Object.parse(b'%.3f' % v) for v in cmyk(x.operands)], Operator('k' if o == 'rg' else 'K'))); n += 1
        elif o in ('g', 'G'): v = float(x.operands[0]); out.append(([pikepdf.Object.parse(b'%.3f' % q) for q in (0, 0, 0, 1 - v)], Operator('k' if o == 'g' else 'K'))); n += 1
        elif o in ('cs', 'CS', 'scn', 'SCN', 'sc', 'SC', 'sh'): raise SystemExit('unexpected colour operator ' + o)
        else: out.append(x)
    return pikepdf.unparse_content_stream(out), n
def picture(o, pdf):
    w, h = int(o.Width), int(o.Height); im = pikepdf.PdfImage(o).as_pil_image().convert('RGB'); c = np.asarray(ImageCms.applyTransform(im, T)).astype(np.float32); s = c.sum(2); lim = TAC * 2.55; k = c[..., 3]
    f = np.where(s > lim, np.clip((lim - k) / np.maximum(s - k, 1), 0, 1), 1.)[..., None]; c[..., :3] *= f; c = (c + .5).astype(np.uint8); b = io.BytesIO(); Image.fromarray(c, 'CMYK').save(b, 'JPEG', quality=91, subsampling=0, optimize=True); most = float(c.sum(2).max() / 2.55)
    o.write(b.getvalue(), filter=Name.DCTDecode); o.ColorSpace = Name.DeviceCMYK; o.BitsPerComponent = 8; o.Decode = Array([1, 0, 1, 0, 1, 0, 1, 0]); [o.__delitem__(q) for q in ('/DecodeParms', '/Interpolate') if q in o]; return w, h, most, len(b.getvalue())
pdf = pikepdf.open(SRC); done = set(); ink = 0
for p in pdf.pages:
    data, n = recolour(p); p.Contents = pdf.make_stream(data)
for o in list(pdf.objects):
    if not isinstance(o, pikepdf.Stream): continue
    if o.get('/Subtype') == '/Form' or o.get('/PatternType') == 1: data, n = recolour(o); o.write(data)
    elif o.get('/Subtype') == '/Image':
        assert '/SMask' not in o, 'see-through picture'; w, h, m, b = picture(o, pdf); ink = max(ink, m); print(f'picture {w} x {h}  most ink {m:.0f} %  {b / 1e6:.1f} MB')
tmp = tempfile.mktemp('.pdf'); pdf.save(tmp); tmp2 = tempfile.mktemp('.pdf')
# text to outlines; colours and pictures stay as they are
subprocess.run(['gs', '-q', '-dNOPAUSE', '-dBATCH', '-dSAFER', '-sDEVICE=pdfwrite', '-dCompatibilityLevel=1.4', '-dNoOutputFonts', '-sColorConversionStrategy=LeaveColorUnchanged', '-dAutoRotatePages=/None', '-dDownsampleColorImages=false', '-dDownsampleGrayImages=false', '-dAutoFilterColorImages=false', '-dEncodeColorImages=true', '-sColorImageFilter=DCTEncode', '-dPassThroughJPEGImages=true', '-dDetectDuplicateImages=false', f'-sOutputFile={tmp2}', tmp], check=True)
# the sheet around each page: crop marks and a line that says which page it is
src = pikepdf.open(tmp2); out = pikepdf.new(); mm = 72 / 25.4; M = 12.; n = len(src.pages)
font = out.make_indirect(Dictionary(Type=Name.Font, Subtype=Name.Type1, BaseFont=Name.Helvetica)); allink = Array([Name.Separation, Name.All, Name.DeviceCMYK, out.make_indirect(Dictionary(FunctionType=2, Domain=Array([0, 1]), C0=Array([0, 0, 0, 0]), C1=Array([1, 1, 1, 1]), N=1))])
for i, p in enumerate(src.pages):
    if PLAIN: b = [float(v) for v in p.MediaBox]; out.pages.append(p); q = out.pages[-1]; q.TrimBox = Array(b); q.BleedBox = Array(b); continue
    b = [float(v) for v in p.MediaBox]; w, h = b[2] - b[0], b[3] - b[1]; W, H = w + 2 * M * mm, h + 2 * M * mm; bleed = 3 * mm; x = out.copy_foreign(p.as_form_xobject()); s = ['q 1 0 0 1 %.4f %.4f cm /P0 Do Q' % (M * mm - b[0], M * mm - b[1]), 'q /All CS 1 SCN .25 w']
    l, r, lo, up = M * mm + bleed, W - M * mm - bleed, M * mm + bleed, H - M * mm - bleed; a, z = 5.5 * mm, 5 * mm            # marks start 2.5 mm outside the area that is cut off
    for q in (l, r): s += ['%.3f %.3f m %.3f %.3f l S' % (q, lo - a, q, lo - a - z), '%.3f %.3f m %.3f %.3f l S' % (q, up + a, q, up + a + z)]
    for q in (lo, up): s += ['%.3f %.3f m %.3f %.3f l S' % (l - a, q, l - a - z, q), '%.3f %.3f m %.3f %.3f l S' % (r + a, q, r + a + z, q)]
    s.append('Q'); page = out.add_blank_page(page_size=(W, H)); page.Resources = Dictionary(XObject=Dictionary(P0=x), ColorSpace=Dictionary(All=allink)); page.Contents = out.make_stream('\n'.join(s).encode()); tb = Array([round(v, 3) for v in (l, lo, r, up)]); page.TrimBox = tb; page.BleedBox = Array([round(v, 3) for v in (M * mm, M * mm, W - M * mm, H - M * mm)]); page.CropBox = page.MediaBox
prof = out.make_stream(open(ICC, 'rb').read()); prof.N = 4; prof.Alternate = Name.DeviceCMYK
out.Root.OutputIntents = Array([out.make_indirect(Dictionary(Type=Name.OutputIntent, S=Name.GTS_PDFX, OutputConditionIdentifier='FOGRA39', RegistryName='http://www.color.org', OutputCondition='Offset printing on coated paper, ISO 12647-2', Info='Coated FOGRA39', DestOutputProfile=prof))])
now = datetime.datetime.now().astimezone(); d = now.strftime("D:%Y%m%d%H%M%S%z"); d = d[:-2] + "'" + d[-2:] + "'"; out.docinfo['/Title'] = TITLE; out.docinfo['/Trapped'] = Name.False_ if hasattr(Name, 'False_') else Name('/False'); out.docinfo['/CreationDate'] = d; out.docinfo['/ModDate'] = d; out.docinfo['/Creator'] = 'SHRINEVA'
out.save(OUT, compress_streams=True, object_stream_mode=pikepdf.ObjectStreamMode.disable, force_version='1.4'); os.remove(tmp); os.remove(tmp2)
print('colours', len(seen), 'by rule:', {k: v for k, v in seen.items() if k not in FIX}); print('most ink in a drawn colour', max(sum(v) for v in seen.values()), '%'); print(OUT, round(os.path.getsize(OUT) / 1e6, 1), 'MB', n, 'pages')
