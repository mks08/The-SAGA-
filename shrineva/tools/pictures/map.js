/**
 * The drawn location map as pictures for the website (the same drawing as on the last page of the brochure): node tools/pictures/map.js
 * wide: the whole map; near: the plot, the upcoming hospital and NIFT, for the chat, where the whole map would be too small to read.
 */
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const B = require('../brochure/build-brochure.js');
const dir = path.join(__dirname, '../brochure'), out = path.join(B.ROOT, 'src/assets/images');
const map = fs.readFileSync(path.join(dir, 'location-map.svg'), 'utf8').replace(/<image href="__LOGO__"[^>]*\/>/, `<g transform="translate(1100 792) scale(.27)">${B.WORD.match(/<path[^>]*>/)[0].replace('#000', B.GOLD)}</g>`);
const fonts = B.css.slice(0, B.css.indexOf('@page'));
(async () => {
  const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const [n, box, w, h, sizes] of [['', '0 14 1500 926', 1200, 741, [1200, 800]], ['-near', '812 222 688 692', 688, 692, [640]]]) {
    const f = path.join(os.tmpdir(), `map${n}.html`); fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>${fonts} *{margin:0} body{font-family:Manrope,sans-serif;background:#f0eadd} svg{display:block;width:${w}px;height:${h}px}</style>${(n ? map.replace(/(<textPath[^>]*>)[^<]*STADIUM[^<]*/, '$1').replace('</svg>', '<text transform="translate(824 682) rotate(-7.5)" font-family="Manrope,sans-serif" font-weight="800" font-size="25" fill="#fff7e8">Main road</text></svg>') : map).replace(/viewBox="[^"]*"/, `viewBox="${box}"`)}`);
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5 }); await p.goto('file://' + f, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); const png = path.join(os.tmpdir(), `map${n}.png`); await p.screenshot({ path: png }); await p.close();
    for (const s of sizes) cp.execFileSync('python3', ['-c', `import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('RGB'); w=int(sys.argv[3]); im.resize((w,round(w*im.height/im.width)),1).save(sys.argv[2],'WEBP',quality=84,method=6); print(sys.argv[2].split('/')[-1], im.size)`, png, path.join(out, `shrineva-varanasi-location-map${n}-${s}.webp`), String(s)]);
  }
  await b.close();
})();
