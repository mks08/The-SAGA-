/** The picture that WhatsApp, LinkedIn and others show for a shared link (1200 x 630): node tools/pictures/share.js <evening render, wide> */
const path = require('path'), fs = require('fs'), os = require('os'), cp = require('child_process');
const B = require('../brochure/build-brochure.js'); const out = path.join(B.ROOT, 'src/assets/images/shrineva-varanasi-share.jpg');
const fonts = B.css.slice(0, B.css.indexOf('@page'));
(async () => {
  const f = path.join(os.tmpdir(), 'share.html');
  fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>${fonts} *{margin:0;box-sizing:border-box} body{width:1200px;height:630px;position:relative;overflow:hidden;font-family:Manrope,sans-serif;color:#fff7e8;background:#0f1119}
  img{position:absolute;right:-40px;top:-30px;width:1240px} .s{position:absolute;inset:0;background:linear-gradient(90deg,rgba(15,17,25,.94) 0%,rgba(15,17,25,.86) 30%,rgba(15,17,25,0) 56%)}
  .t{position:absolute;left:58px;top:58px;bottom:54px;width:520px;display:flex;flex-direction:column;justify-content:space-between} h1{font-family:'Instrument Serif',serif;font-weight:400;font-size:67px;line-height:1.02;letter-spacing:-.015em} p{font-size:25px;font-weight:600;line-height:1.45;margin-top:20px;color:#e6dcc6} b{font-size:27px;font-weight:800;color:#f0d9a4}
  </style><img src="file://${path.resolve(process.argv[2])}"><div class="s"></div><div class="t">${B.word('#fff7e8', 'width:270px;height:auto;display:block')}<div><h1>Commercial space<br>for rent &amp; lease</h1><p>Three open floors of about 3,500 sq ft<br>Bada Lalpur, Chandmari, Varanasi</p></div><b>+91 81140 80609 · shrineva.in</b></div>`);
  const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('file://' + f, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); const png = path.join(os.tmpdir(), 'share.png'); await p.screenshot({ path: png }); await b.close();
  cp.execFileSync('python3', ['-c', 'import sys,os\nfrom PIL import Image\nImage.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=86,optimize=True,progressive=True,subsampling=0); print(os.path.getsize(sys.argv[2])//1024,"KB")', png, out], { stdio: 'inherit' });
})();
