"""Turns the lettering of a plan sheet (SVG text) into outlines: every glyph once in <defs>, placed with <use>. No font is needed to show the sheet."""
import re, os, io
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'node_modules/')
_c = {}
def font(fam, w):
    k = (fam, w)
    if k not in _c:
        if fam == 'M': f = [instancer.instantiateVariableFont(TTFont(F + '@fontsource-variable/manrope/files/manrope-%s-wght-normal.woff2' % s), {'wght': w}) for s in ('latin', 'latin-ext')]
        else: f = [TTFont(F + '@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2')]
        _c[k] = [(x, x.getBestCmap(), x.getGlyphSet(), x['head'].unitsPerEm) for x in f]
    return _c[k]
def num(v, d=2): s = '%.*f' % (d, v); s = s.rstrip('0').rstrip('.') if '.' in s else s; return '0' if s in ('', '-0') else s
def outline(svg):
    defs = {}
    def rep(m):
        a, t = m.group(1), m.group(2); g = lambda k, d=None: (re.search(r'\b%s="([^"]*)"' % k, a) or [0, d])[1]; st = g('style', ''); s = lambda k, d: float((re.search(k + r':([\d.]+)', st) or [0, d])[1])
        x, y, size, w, tr = float(g('x')), float(g('y')), s('font-size', 14), int(s('font-weight', 700)), s('letter-spacing', 0); fam = 'D' if 'DM Mono' in st else 'M'; run = []; pen_x = 0.
        for ch in t.replace('\u2032', "'").replace('\u2033', '"'):
            hit = next(((k, f) for k, f in enumerate(font(fam, w)) if ord(ch) in f[1]), None)
            if hit is None: raise SystemExit('no glyph for ' + repr(ch) + ' in ' + t)
            k, (ft, cm, gs, upm) = hit; n = cm[ord(ch)]; adv = gs[n].width / upm * size; gid = '%s%d%d_%x' % (fam, w, k, ord(ch))
            if gid not in defs:
                p = SVGPathPen(gs, ntos=lambda v: num(v, 0)); gs[n].draw(TransformPen(p, (1000 / upm, 0, 0, -1000 / upm, 0, 0))); defs[gid] = p.getCommands()
            if defs[gid]: run.append((gid, pen_x))
            pen_x += adv + tr
        pen_x -= tr; dx = {'middle': -pen_x / 2, 'end': -pen_x}.get(g('text-anchor', 'start'), 0); dy = .36 * size if g('dominant-baseline') == 'central' else 0; r = g('transform'); sc = num(size / 1000, 5)
        return '<g fill="%s"%s>%s</g>' % (g('fill', '#000'), ' transform="%s"' % r if r else '', ''.join('<use href="#%s" transform="translate(%s %s) scale(%s)"/>' % (i, num(x + dx + q), num(y + dy), sc) for i, q in run))
    body = re.sub(r'<text\b([^>]*)>([^<]*)</text>', rep, svg); d = '<defs>' + ''.join('<path id="%s" d="%s"/>' % kv for kv in defs.items() if kv[1]) + '</defs>'
    return re.sub(r'(<svg\b[^>]*>)', lambda m: m[1] + d, body, count=1).replace(' class="plan"', '')
