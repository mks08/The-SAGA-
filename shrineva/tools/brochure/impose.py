"""The four sides of the two A3 sheets, ready for a digital press: python3 impose.py press/SHRINEVA_Brochure_Print.pdf out.pdf
Sheet size SRA3 (450 x 320 mm), finished size open 420 x 297 mm, 3 mm to cut off, crop marks and fold marks. Both sides, turned over on the short edge."""
import sys, pikepdf, datetime
from pikepdf import Name, Array, Dictionary
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.recordingPen import DecomposingRecordingPen
src = pikepdf.open(sys.argv[1]); out = pikepdf.new(); mm = 72 / 25.4; SW, SH = 450 * mm, 320 * mm; X0, Y0 = 15 * mm, 11.5 * mm; PW, PH = 210 * mm, 297 * mm; B = 3 * mm
F = instancer.instantiateVariableFont(TTFont(sys.argv[3] if len(sys.argv) > 3 else '/home/claude/br/pr/manrope-var.ttf'), {'wght': 600}); GS, CM, UP = F.getGlyphSet(), F.getBestCmap(), F['head'].unitsPerEm
def text(t, x, y, size):
    o = []; k = size / UP
    for ch in t:
        g = CM.get(ord(ch), '.notdef'); p = DecomposingRecordingPen(GS); GS[g].draw(p); P = lambda q: f'{x + q[0] * k:.3f} {y + q[1] * k:.3f}'; cur = None
        for op, a in p.value:
            if op == 'moveTo': o.append(P(a[0]) + ' m'); cur = a[0]
            elif op == 'lineTo': o.append(P(a[0]) + ' l'); cur = a[0]
            elif op == 'curveTo': o.append(' '.join(P(q) for q in a) + ' c'); cur = a[-1]
            elif op == 'qCurveTo':
                pts = list(a)
                if pts[-1] is None: pts = pts[:-1] + [pts[0]]
                for i in range(len(pts) - 1):
                    c = pts[i]; e = pts[i + 1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); c1 = (cur[0] + 2 / 3 * (c[0] - cur[0]), cur[1] + 2 / 3 * (c[1] - cur[1])); c2 = (e[0] + 2 / 3 * (c[0] - e[0]), e[1] + 2 / 3 * (c[1] - e[1])); o.append(' '.join(P(q) for q in (c1, c2, e)) + ' c'); cur = e
            elif op == 'closePath': o.append('h')
        x += GS[g].width * k
    return o + ['f']
allink = Array([Name.Separation, Name.All, Name.DeviceCMYK, out.make_indirect(Dictionary(FunctionType=2, Domain=Array([0, 1]), C0=Array([0, 0, 0, 0]), C1=Array([1, 1, 1, 1]), N=1))])
SIDES = [(8, 1, 'sheet 1 of 2, outside'), (2, 7, 'sheet 1 of 2, inside'), (6, 3, 'sheet 2 of 2, outside'), (4, 5, 'sheet 2 of 2, inside')]; forms = {}
for i, p in enumerate(src.pages): forms[i + 1] = (out.copy_foreign(p.as_form_xobject()), [float(v) for v in p.TrimBox])
for l, r, name in SIDES:
    s = []
    for n, side in ((l, 0), (r, 1)):
        t = forms[n][1]; x = X0 + side * PW; cx = x - (B if side == 0 else 0); s += ['q %.3f %.3f %.3f %.3f re W n 1 0 0 1 %.4f %.4f cm /P%d Do Q' % (cx, Y0 - B, PW + B + (1.5 * mm if side == 0 else 0), PH + 2 * B, x - t[0], Y0 - t[1], n)]      # the left page runs a hair under the right one: no white line at the fold
    s += ['q /All CS 1 SCN .25 w']; a, z = 4 * mm, 5 * mm; L, R, LO, U = X0, X0 + 2 * PW, Y0, Y0 + PH
    for q in (L, R): s += ['%.3f %.3f m %.3f %.3f l S' % (q, LO - a, q, LO - a - z), '%.3f %.3f m %.3f %.3f l S' % (q, U + a, q, U + a + z)]
    for q in (LO, U): s += ['%.3f %.3f m %.3f %.3f l S' % (L - a, q, L - a - z, q), '%.3f %.3f m %.3f %.3f l S' % (R + a, q, R + a + z, q)]
    s += ['[2 1.6] 0 d', '%.3f %.3f m %.3f %.3f l S' % (X0 + PW, LO - a, X0 + PW, LO - a - z), '%.3f %.3f m %.3f %.3f l S' % (X0 + PW, U + a, X0 + PW, U + a + z), 'Q', 'q 0 0 0 1 k'] + text(f'SHRINEVA brochure   {name}   pages {l} and {r}   print both sides, turn over on the short edge, 100 %', X0 + 16 * mm, LO - 7.4 * mm, 6.4) + ['Q']
    pg = out.add_blank_page(page_size=(SW, SH)); pg.Resources = Dictionary(XObject=Dictionary({f'/P{n}': forms[n][0] for n in (l, r)}), ColorSpace=Dictionary(All=allink)); pg.Contents = out.make_stream('\n'.join(s).encode()); pg.TrimBox = Array([round(v, 3) for v in (L, LO, R, U)]); pg.BleedBox = Array([round(v, 3) for v in (L - B, LO - B, R + B, U + B)]); pg.CropBox = pg.MediaBox
o = src.Root.OutputIntents[0]; prof = out.copy_foreign(o.DestOutputProfile); out.Root.OutputIntents = Array([out.make_indirect(Dictionary(Type=Name.OutputIntent, S=Name.GTS_PDFX, OutputConditionIdentifier='FOGRA39', RegistryName='http://www.color.org', OutputCondition='Offset printing on coated paper, ISO 12647-2', Info='Coated FOGRA39', DestOutputProfile=prof))])
out.docinfo['/Title'] = 'SHRINEVA brochure, A3 sheets'; out.docinfo['/Creator'] = 'SHRINEVA'; out.docinfo['/Trapped'] = Name('/False'); out.save(sys.argv[2], compress_streams=True, force_version='1.4'); print(sys.argv[2], len(out.pages), 'sides')
