/** How the brochure is printed, two pages: 1 for the owner (the pages as they lie in the finished brochure), 2 for the printing press:
 *  node tools/brochure/printer-sheet.js <folder with p1.png … p8.png as printed> <out.pdf> */
const path = require('path'), fs = require('fs');
const B = require('./build-brochure.js'); const [, , DIR, OUT] = process.argv;
const im = (n) => { const f = path.join(DIR, `p${n}.png`); return 'file://' + f; };
const css = B.css + `
.wrap h1{position:static;width:auto}
.wrap{padding:13mm 15mm 0}h1{font-family:'Instrument Serif',serif;font-weight:400;font-size:28pt;line-height:1;letter-spacing:-.01em}
.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:.4mm solid #000;padding-bottom:3.4mm}
.r{display:grid;grid-template-columns:37mm 1fr;gap:3mm;padding:2.5mm 0;border-bottom:.2mm solid #cbc6bd;align-items:baseline}.r span{font-size:9.4pt;color:#4a463f}.r b{font-size:10.6pt;font-weight:700;line-height:1.4}.r b small{font-weight:500;font-size:9.6pt;color:#4a463f}
.sheets{display:grid;grid-template-columns:repeat(4,1fr);gap:4.5mm}.sp{display:grid;grid-template-columns:1fr 1fr;border:.25mm solid #9a958a;position:relative}.sp img{display:block;width:100%}.sp::after{content:'';position:absolute;left:50%;top:-1.6mm;bottom:-1.6mm;border-left:.3mm dashed #b0362a}
.sheets p{font-size:8.2pt;line-height:1.35;margin-top:2.4mm;color:#4a463f}.sheets p b{display:block;color:#000;font-size:9pt}
.lb2{font-weight:800;font-size:10.6pt;color:#8a6420;margin:6.6mm 0 2mm}
ol{margin:0;padding-left:5.5mm;font-size:10.2pt;line-height:1.46}ol li{padding-left:1mm;margin-top:.7mm}
.fill{display:grid;grid-template-columns:1fr 1fr 1fr;gap:7mm}.fill div{border-bottom:.3mm solid #000;height:9.6mm;font-size:8.8pt;color:#4a463f;display:flex;align-items:flex-end;padding-bottom:1mm}
`;
const G = `.pp{display:block;width:100%;border:.25mm solid #b9b3a6}.lab{font-size:9.4pt;line-height:1.35;margin-top:1.8mm;color:#4a463f}.lab b{display:block;color:#000;font-size:10.6pt}
.duo{display:grid;grid-template-columns:52mm 1fr 52mm;gap:8mm;align-items:center;margin-top:5mm}.how{font-size:10.4pt;line-height:1.5}.how li{margin-top:1.1mm}.how ol{padding-left:5mm;margin:0}
.spr{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm}.spr .sp{border-color:#b9b3a6}
.fold{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6mm;align-items:end}.fold svg{width:100%;height:30mm}.fold p{font-size:9pt;line-height:1.36;color:#4a463f;margin-top:1.6mm}.fold p b{display:block;color:#000}`;
const spread = (a, b, t, x) => `<div><div class="sp"><img src="${im(a)}"><img src="${im(b)}"></div><p class="lab"><b>${t}</b>${x}</p></div>`;
const LINEART = [
  ['Two A3 sheets', 'Lying flat, 420 × 297 mm, printed on both sides.', '<rect x="18" y="26" width="84" height="59" fill="#fff" stroke="#000" stroke-width="1.2"/><rect x="12" y="20" width="84" height="59" fill="#fff" stroke="#000" stroke-width="1.2"/><path d="M54 16V84" stroke="#b0362a" stroke-width="1" stroke-dasharray="3 2.4"/>'],
  ['Turn over sideways', 'Like the page of a book, on the short edge. The top stays at the top.', '<rect x="18" y="26" width="84" height="59" fill="#fff" stroke="#000" stroke-width="1.2"/><path d="M36 17C46 7 74 7 84 17" fill="none" stroke="#b0362a" stroke-width="1.5"/><path d="M84 17l-1-7M84 17l-7-1" stroke="#b0362a" stroke-width="1.5" fill="none" stroke-linecap="round"/><text x="60" y="61" font-size="15" text-anchor="middle" font-family="Manrope" font-weight="700">TOP</text><path d="M60 45V32M55 37l5-5 5 5" stroke="#000" stroke-width="1.4" fill="none"/>'],
  ['Fold once in the middle', 'A3 becomes A4 upright. The inner sheet lies in the outer one.', '<path d="M24 88V22L60 32V98Z" fill="#fff" stroke="#000" stroke-width="1.2" stroke-linejoin="round" transform="translate(0 -8)"/><path d="M60 24V90L98 80V14Z" fill="#fff" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/><path d="M60 20V94" stroke="#b0362a" stroke-width="1" stroke-dasharray="3 2.4"/>'],
  ['Two staples in the fold', 'Finished size A4 upright, 210 × 297 mm. The fold is on the left of the cover.', '<rect x="36" y="14" width="49" height="69" fill="#fff" stroke="#000" stroke-width="1.2"/><path d="M36 14V83" stroke="#b0362a" stroke-width="2"/><path d="M38 28v9M38 60v9" stroke="#000" stroke-width="2.2"/><text x="61" y="53" font-size="9" text-anchor="middle" font-family="Manrope" font-weight="700">COVER</text>']];
const first = `<section class="pg" style="background:#fff"><div class="wrap">
<div class="top"><h1>The printed brochure, page by page</h1><span style="font-size:9pt;text-align:right;line-height:1.4"><b>A4 upright, 8 pages</b><br>opens like a book</span></div>
<div class="duo"><div><img class="pp" src="${im(1)}"><p class="lab"><b>Page 1: front cover</b>What people see first</p></div><div class="how"><ol><li><b>The cover is upright (portrait).</b> The building fills the page, the text stands on the dark ground below.</li><li><b>The fold is on the left</b> of the cover. You turn the pages from the right.</li><li><b>The middle opens to one large floor plan,</b> 42 cm wide. Lay it on a table on site and point at it.</li><li><b>The back cover</b> has the map, the full specification, the phone number and four QR codes. If somebody keeps one page, it is this one.</li></ol></div><div><img class="pp" src="${im(8)}"><p class="lab"><b>Page 8: back cover</b>Map, specification, contact</p></div></div>
<div class="lb2">When you open it</div>
<div class="spr">${spread(2, 3, 'Pages 2 and 3', 'At a glance, then floor by floor')}${spread(4, 5, 'Pages 4 and 5, the middle', 'One large plan of the floor to lease, scale 1&nbsp;:&nbsp;100')}${spread(6, 7, 'Pages 6 and 7', 'Ground level and above, then from the gate to your floor')}</div>
<div class="lb2">Which way round it is printed</div>
<div class="fold">${LINEART.map((x) => `<div><svg viewBox="0 0 120 100">${x[2]}</svg><p><b>${x[0]}</b>${x[1]}</p></div>`).join('')}</div>
</div></section>`;
const row = (a, b) => `<div class="r"><span>${a}</span><b>${b}</b></div>`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SHRINEVA brochure: how it is printed</title><style>${css}${G}</style></head><body>${first}<section class="pg" style="background:#fff"><div class="wrap">
<div class="top"><h1>Sheet for the printing press</h1><span style="font-size:9pt;text-align:right;line-height:1.4"><b>SHRINEVA brochure</b><br>Files: SHRINEVA_Brochure_Print.pdf (single pages)<br>or SHRINEVA_Brochure_Print_A3.pdf (ready A3 sheets)</span></div>
${row('Finished size', 'A4 upright, 210 × 297 mm. <small>Opens to 420 × 297 mm.</small>')}
${row('Pages', '8 pages: two A3 sheets, folded once and stapled. <small>The PDF has single pages in reading order.</small>')}
${row('Bleed and marks', '3 mm on every side and crop marks are in the file. <small>Print at 100 %, do not fit to page: the plan on pages 4 and 5 is drawn to scale.</small>')}
${row('Colour', '4 + 4, CMYK on both sides. <small>Prepared for coated paper (FOGRA39), at most about 300 % ink. Small text is black ink only. No spot colours.</small>')}
${row('Fonts and QR codes', 'All text is converted to curves. QR codes are drawn, not pictures. <small>Please do not resize or recolour them.</small>')}
${row('Outer sheet', 'Matt art card, 300 gsm. <small>Pages 1, 2, 7, 8. Matt lamination on the outside (pages 1 and 8). Crease before folding.</small>')}
${row('Inner sheet', 'Matt art paper, 170 gsm. <small>Pages 3, 4, 5, 6.</small>')}
${row('Binding', 'Centre staple, 2 pins on the 297 mm side. <small>Then trim the other three sides.</small>')}
<div class="lb2">How the pages sit on the two sheets</div>
<div class="sheets">${[[8, 1, 'Sheet 1, outside', 'Laminated. Back cover left, front cover right'], [2, 7, 'Sheet 1, inside', 'Behind page 1 comes page 2'], [6, 3, 'Sheet 2, outside', 'Behind page 3 comes page 4'], [4, 5, 'Sheet 2, inside', 'The centre, with the staples']].map((s) => `<div><div class="sp"><img src="${im(s[0])}"><img src="${im(s[1])}"></div><p><b>${s[2]}: ${s[0]} and ${s[1]}</b>${s[3]}</p></div>`).join('')}</div>
<div class="lb2">Before the full run</div>
<ol><li>Give one printed proof on the real paper. The owner signs it.</li><li>On that proof, scan all five QR codes with a phone: one on page 2, four on page 8.</li><li>Check the page order, the cut, and that the plan on pages 4 and 5 meets exactly at the fold.</li><li>Keep the signed proof beside the machine. The evening sky and the brick on the cover must not turn grey.</li></ol>
<div class="lb2">To fill in</div><div class="fill"><div>Copies</div><div>Delivery date</div><div>Proof approved, name and date</div></div>
<p style="font-size:9pt;margin-top:4.4mm">Questions: ${B.PHONE}, ${B.EMAIL}</p>
</div></section></body></html>`;
(async () => { const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const f = path.join(require('os').tmpdir(), 'printer-sheet.html'); fs.writeFileSync(f, html); const p = await b.newPage(); await p.goto('file://' + f, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); const e = await p.evaluate(() => { return [...document.querySelectorAll('.pg')].map((p) => ((p.querySelector('.wrap').lastElementChild.getBoundingClientRect().bottom - p.getBoundingClientRect().top) / 96 * 25.4).toFixed(0)); }); console.log('the pages end at', e.join(' and '), 'mm of 297'); await p.pdf({ path: OUT, width: '210mm', height: '297mm', printBackground: true, preferCSSPageSize: true }); await b.close(); })();
