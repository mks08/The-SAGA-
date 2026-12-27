#!/usr/bin/env python3
"""
Cuts src/fonts/sv-symbols.woff2 (about 1 KB) from Noto Sans Math (SIL Open Font License 1.1).

Why it exists: the four Latin subsets in src/fonts do not contain these characters, which the pages use in buttons, plan labels and notes:

    U+2032 ′   U+2033 ″   (feet and inches: 49′-5½″)
    U+2190 ←   U+2192 →   (links and buttons)
    U+2191 ↑   U+2193 ↓   (the north arrow in the plan key, which is set in the mono face; the sans subset has these two as well)
    U+2197 ↗              (external link)
    U+2248 ≈              (about)
    U+2922 ⤢              (full-screen)

A character that is in none of the page fonts is drawn by a system font that the browser has to search for while it lays out the page. On a phone-class CPU
that search added roughly 100 ms to the first layout and was the largest single part of the page's blocking time. With this font in the font stacks
(after the brand face, see tailwind.config.js and styles.scss) the search never happens.

The vertical metrics are set to Manrope's (2132 / -600 on a 2000 em, i.e. 1066 / -300 on this font's 1000 em) so that a line holding one of these glyphs is
exactly as tall as a line without them.

Usage (needs: pip install fonttools brotli):
    npm pack @fontsource/noto-sans-math@5.3.0 && tar xzf fontsource-noto-sans-math-5.3.0.tgz
    python3 scripts/fonts/build-symbols.py package/files/noto-sans-math-latin-400-normal.woff2
The result is src/fonts/sv-symbols.woff2. It is embedded in src/styles.scss as a data URI (see the comment there): paste the new base64 over the old one.
    base64 -w0 src/fonts/sv-symbols.woff2
"""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

CODEPOINTS = [0x2032, 0x2033, 0x2190, 0x2191, 0x2192, 0x2193, 0x2197, 0x2248, 0x2922]
ASCENT, DESCENT = 1066, 300

if len(sys.argv) < 2:
    sys.exit(__doc__)
src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else 'src/fonts/sv-symbols.woff2'

opts = subset.Options()
opts.flavor = 'woff2'
opts.hinting = False             # the glyphs are drawn at 12-20 px on screens that hint nothing; the instructions are 2.4 KB of the 3.4 KB
opts.notdef_outline = True       # keep the 'post' and 'name' tables (the browser's font sanitiser rejects the file without them)
font = subset.load_font(src, opts)
sub = subset.Subsetter(opts)
sub.populate(unicodes=CODEPOINTS)
sub.subset(font)

missing = [hex(c) for c in CODEPOINTS if c not in font.getBestCmap()]
if missing:
    sys.exit('not in the source font: ' + ', '.join(missing))

font['hhea'].ascent, font['hhea'].descent, font['hhea'].lineGap = ASCENT, -DESCENT, 0
os2 = font['OS/2']
os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap = ASCENT, -DESCENT, 0
os2.usWinAscent, os2.usWinDescent = ASCENT, DESCENT
os2.fsSelection |= 1 << 7        # USE_TYPO_METRICS
subset.save_font(font, out, opts)

chk = TTFont(out)
print(f'{out}: {len(open(out, "rb").read())} bytes, glyphs: ' + ' '.join(f'U+{c:04X}' for c in sorted(chk.getBestCmap())))
