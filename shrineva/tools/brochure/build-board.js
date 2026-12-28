/**
 * The board for the site: node tools/brochure/build-board.js  -> press/board-a3.pdf and press/board-2x3.pdf (then to-press.py --plain).
 * One large code for the website, a second one for a WhatsApp chat. The location code is left out: whoever reads the board is already there.
 */
const path = require('path'), fs = require('fs');
const B = require('./build-brochure.js');
const OUT = path.join(__dirname, 'press'); fs.mkdirSync(OUT, { recursive: true });
const word = (c, st) => fs.readFileSync(path.join(__dirname, 'logo-wordmark.svg'), 'utf8').replace('fill="#000"', `fill="${c}"`).replace('<svg ', `<svg style="${st}" `);
const qr = (f) => fs.readFileSync(path.join(__dirname, 'qr', f + '.svg'), 'utf8').replace(/<\?xml[^>]*>/, '').replace(/ width="\d+" height="\d+"/, (m) => { const n = m.match(/\d+/)[0]; return ` viewBox="0 0 ${n} ${n}" style="width:100%;height:100%;display:block"`; });
const fonts = B.css.slice(0, B.css.indexOf('@page'));
/** u = one hundredth of the width, so both sizes share one drawing */
const board = (w, h, pic) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SHRINEVA site board</title><style>${fonts}
@page{size:${w}mm ${h}mm;margin:0}*{box-sizing:border-box;margin:0;padding:0}html,body{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:'Manrope',sans-serif;--u:${w / 100}mm;color:#fff7e8}
.b{width:${w}mm;height:${h}mm;position:relative;overflow:hidden;background:#14110f}
.b img{position:absolute;left:0;top:0;width:100%;height:${pic}mm;display:block}
.logo{width:calc(30*var(--u));margin-bottom:calc(1.6*var(--u))}
.x{position:absolute;left:calc(6*var(--u));right:calc(6*var(--u));top:${pic}mm;bottom:calc(4.4*var(--u));display:flex;flex-direction:column;justify-content:space-between;padding-top:calc(1.2*var(--u))}
h1{font-family:'Instrument Serif',serif;font-weight:400;font-size:calc(9.5*var(--u));line-height:1;white-space:nowrap;letter-spacing:-.01em}
.s{font-size:calc(2.95*var(--u));line-height:1.4;color:#d8d0c2;margin-top:calc(1.1*var(--u))}.s b{color:#fff7e8;font-weight:700}
.q{background:#ffffff;color:#000000;border-radius:calc(1.6*var(--u));display:grid;grid-template-columns:calc(39*var(--u)) 1fr;gap:calc(3.4*var(--u));padding:calc(1*var(--u)) calc(3.4*var(--u)) calc(1*var(--u)) calc(1*var(--u));align-items:center}
.q .big{width:calc(39*var(--u));height:calc(39*var(--u))}.q h2{font-family:'Instrument Serif',serif;font-weight:400;font-size:calc(7.4*var(--u));line-height:1;letter-spacing:-.01em}
.q p{font-size:calc(2.9*var(--u));line-height:1.38;margin-top:calc(1.3*var(--u))}
.w{display:grid;grid-template-columns:calc(13*var(--u)) 1fr;gap:calc(1.8*var(--u));align-items:center;margin-top:calc(2.4*var(--u));padding-top:calc(2*var(--u));border-top:calc(.18*var(--u)) solid #c9c3b6;font-size:calc(2.6*var(--u));line-height:1.32}.w div{width:calc(13*var(--u));height:calc(13*var(--u))}.w b{display:block;font-size:calc(2.9*var(--u));font-weight:800}
.c{display:flex;justify-content:space-between;align-items:flex-end}.c .t{font-size:calc(6.1*var(--u));font-weight:800;letter-spacing:-.01em;line-height:1;white-space:nowrap}.c .n{font-size:calc(2.9*var(--u));font-weight:700;line-height:1.35;text-align:right}
.tag{position:absolute;right:calc(3*var(--u));top:calc(3*var(--u));font-size:calc(1.5*var(--u));color:#d8d0c2}
</style></head><body><div class="b"><img src="file://${path.join(OUT, 'img', `board-${w > 400 ? '2x3' : 'a3'}.png`)}"><span class="tag">Indicative 3D render</span>
<div class="x"><div><h1>Commercial space for lease</h1><p class="s"><b>Floors 1, 2 and 3</b>, about <b>3,500 sq ft</b> each. Whole floor or part.<br>10-passenger lift. Covered parking for 12+ cars.</p></div>
<div class="q"><div class="big">${qr('QR_Website_Site_Board')}</div><div><h2>Scan to see<br>the floors</h2><p>Floor plans, pictures and the brochure on shrineva.in</p><div class="w"><div>${qr('QR_WhatsApp')}</div><span><b>WhatsApp</b>Scan to start a chat with the leasing team</span></div></div></div>
<div class="c"><div class="t">+91 81140 80609</div><div class="n">shrineva.in<br>leasing@shrineva.in</div></div></div></div></body></html>`;
(async () => {
  const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const [n, w, h, pic] of [['a3', 297, 420, 181], ['2x3', 609.6, 914.4, 424]]) {
    const f = path.join(OUT, `board-${n}.html`); fs.writeFileSync(f, board(w, h, pic)); const p = await browser.newPage(); await p.goto('file://' + f, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    const bad = await p.evaluate(() => { const b = document.querySelector('.b').getBoundingClientRect(), o = []; document.querySelectorAll('.x *').forEach((e) => { if (e.closest('svg')) return; const r = e.getBoundingClientRect(); if (r.right > b.right - 5 || r.bottom > b.bottom - 5) o.push(e.tagName + '.' + e.className); }); const k = [...document.querySelector('.x').children].map((e) => e.getBoundingClientRect()); for (let i = 1; i < k.length; i++) o.push('gap ' + Math.round(k[i].top - k[i - 1].bottom)); return o; });
    console.log(n, bad.join(' | ')); await p.pdf({ path: path.join(OUT, `board-${n}.pdf`), width: w + 'mm', height: h + 'mm', printBackground: true, preferCSSPageSize: true, tagged: false }); await p.close();
  }
  await browser.close();
})();
