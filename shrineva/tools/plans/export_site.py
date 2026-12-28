"""Plan sheets for the website: SVG with the lettering turned into outlines (sharp at any zoom, no font needed) and small WebP pictures.
python3 make_plans.py && python3 export_site.py   (needs chromium through playwright, fontTools, Pillow)"""
import subprocess, os, re, gzip, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..'); OUT = os.path.join(ROOT, 'src/assets/images/plans/'); TMP = '/tmp/planx/'; os.makedirs(TMP, exist_ok=True)
F = os.path.join(ROOT, 'node_modules/'); NAMES = {'plan_ground': 'plan-ground', 'plan_typical': 'plan-typical', 'plan_structure': 'plan-structure', 'plan_deck': 'plan-deck'}
FONT = "@font-face{font-family:Manrope;src:url(file://%s@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2);font-weight:200 800;unicode-range:U+0-2FF,U+2000-206F,U+2190-2193}@font-face{font-family:Manrope;src:url(file://%s@fontsource-variable/manrope/files/manrope-latin-ext-wght-normal.woff2);font-weight:200 800}@font-face{font-family:'DM Mono';src:url(file://%s@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2)}" % (os.path.abspath(F) + '/', os.path.abspath(F) + '/', os.path.abspath(F) + '/')
js = ["const {chromium}=require('/opt/npm-tools/node_modules/playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({deviceScaleFactor:2});"]
for k, n in NAMES.items():
    s = open(os.path.join(HERE, k + '.svg')).read(); w, h = map(float, re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', s).groups())
    open(TMP + k + '.html', 'w').write('<!doctype html><meta charset=utf-8><style>' + FONT + '@page{size:%.2fpx %.2fpx;margin:0}*{margin:0}svg{display:block;width:%.2fpx;height:%.2fpx}</style>' % (w, h, w, h) + s)
    js.append("await p.setViewportSize({width:%d,height:%d});await p.goto('file://%s%s.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);await p.screenshot({path:'%s%s.png',omitBackground:true});" % (round(w), round(h), TMP, k, TMP, k))
js.append('await b.close()})()'); open(TMP + 'x.js', 'w').write('\n'.join(js)); subprocess.run(['node', TMP + 'x.js'], check=True)
from PIL import Image
from outline import outline
for k, n in NAMES.items():
    s = outline(open(os.path.join(HERE, k + '.svg')).read()); s = re.sub(r' (?=/?>)', '', s)
    open(OUT + n + '.svg', 'w').write(s); im = Image.open(TMP + k + '.png').convert('RGBA'); bg = Image.new('RGBA', im.size, '#f6f2e8'); bg.alpha_composite(im); bg = bg.convert('RGB'); bg.save(OUT + n + '.webp', quality=86, method=6); w = 505; bg.resize((w, round(bg.height * w / bg.width)), Image.LANCZOS).save(OUT + n + '-sm.webp', quality=84, method=6)
    print(n, im.size, 'svg', len(s) // 1024, 'KB, gz', len(gzip.compress(s.encode())) // 1024, 'KB; webp', os.path.getsize(OUT + n + '.webp') // 1024, 'sm', os.path.getsize(OUT + n + '-sm.webp') // 1024)
