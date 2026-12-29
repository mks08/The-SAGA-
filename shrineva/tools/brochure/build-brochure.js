/**
 * Builds the SHRINEVA brochure (8 pages A4), the floor plan set (6 pages A4) and the pages for the printing press, from the same facts as
 * the website, in the website's fonts and colours.
 *
 *   node tools/brochure/build-brochure.js           -> src/assets/shrineva-brochure.pdf, src/assets/shrineva-floor-plans.pdf, and their pages as pictures for the site
 *   node tools/brochure/build-brochure.js --press   -> tools/brochure/press/pages.pdf (216 x 303 mm, then tools/brochure/to-press.py makes the press file)
 *
 * Brochure (owner, 28 Dec 2026): 1 cover · 2 at a glance, two pictures, fire safety, distances, contents, location · 3 floor by floor, a floor
 * opened and as it is offered · 4 plans: ground, Floors 1 to 3 · 5 plans: fourth floor, upper deck · 6 site photographs · 7 from the gate to
 * the floor · 8 map, specification, contacts.
 * Printed edition, to show by hand on the site: larger type, codes in place of buttons, no site photographs (they go out of date), and plans drawn
 * for paper (tools/plans/print_plans.py): pages 4 and 5 are one drawing of the floor to lease at 1 : 100, page 6 has the ground level and what is
 * planned above.
 * Plan set: 1 the same cover with the location button · 2 ground · 3 Floors 1 to 3 · 4 fourth floor · 5 upper deck · 6 map and specification.
 *
 * NOTHING SEE-THROUGH: no fades, no transparent colours, no transparent pictures, no pattern fills. Some PDF viewers draw them wrongly (the fade
 * under the cover picture came out pink on the owner's phone) and presses dislike them. pictures.py works the fades into the pictures and
 * check-pdf.py fails when anything see-through is left.
 *
 * The floors on offer are Floors 1 to 3; the fourth floor and the roof appear as structure. The month of completion is a target and
 * always carries "subject to approvals". No footfall claims.
 * Needs Playwright (Chromium), Pillow, OpenCV, pikepdf and pdftoppm. The plans are vector drawings (tools/plans), the map comes from make-map.py.
 */
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { load } = require('../../scripts/lib/load-ts');
const { PROJECT_STATUS, USES } = load(path.join(__dirname, '..', '..', 'src/app/config/content.config.ts'));

const PRESS = process.argv.includes('--press');
const ROOT = path.resolve(__dirname, '..', '..');
const F = (p) => 'file://' + path.join(ROOT, 'node_modules', p);
const I = (n) => 'file://' + path.join(__dirname, 'img', PRESS ? 'press' : 'screen', n.includes('.') ? n : n + (PRESS ? '.png' : '.jpg'));
const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');

const PHONE = '+91 81140 80609', PHONE_E = '+918114080609';   // the one public number (also WhatsApp); owner, 22 Nov 2026
const EMAIL = 'leasing@shrineva.in', SITE = 'https://shrineva.in', SITE_SHOW = 'shrineva.in';
const WA = 'https://wa.me/918114080609?text=' + encodeURIComponent('Hi, I would like to know more about commercial space at SHRINEVA, Bada Lalpur');
const MAP = 'https://www.google.com/maps/search/?api=1&query=25.383306,82.978028';

/* colours: every one solid */
const INK = PRESS ? '#000000' : '#14110e', SOFT = PRESS ? '#3a3a3a' : '#544f47', LINE = PRESS ? '#c9c3b6' : '#cdc7bb', PANEL = '#14110f', NIGHT = '#0f1119', PAPER = '#f2eee3', PAPER2 = '#e8e0d0', SHEET = '#fbf8f1', CREAM = '#fff7e8', CREAM2 = '#d8d0c2', BRASS = '#8a6420', GOLD = '#e8cf96', BRICK = '#8f4f38', GREEN = '#137a4b', GREEN2 = '#0b5231';

/** A plan sheet placed as live vector art. Pattern fills become real dots and lines, and ids are made unique, so several sheets can share one document. */
let uid = 0;
const plainFills = (t) => t.replace(/<polygon points="([^"]+)" fill="url\(#(sky|hat)\w*\)"[^>]*\/>/g, (m, pts, kind) => {
  const q = pts.trim().split(/\s+/).map((v) => v.split(',').map(Number)), xs = q.map((v) => v[0]), ys = q.map((v) => v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const inside = (x, y) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < ((q[j][0] - q[i][0]) * (y - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
  if (kind === 'sky') { let o = ''; for (let y = Math.floor(y0 / 13) * 13 + 2; y < y1; y += 13) for (let x = Math.floor(x0 / 13) * 13 + 2; x < x1; x += 13) if ([[-3, 0], [3, 0], [0, -3], [0, 3]].every((d) => inside(x + d[0], y + d[1]))) o += `<circle cx="${x}" cy="${y}" r="1.1"/>`; return `<g fill="#b9ad8c">${o}</g>`; }
  let d = ''; for (let k = x0 - (y1 - y0); k < x1; k += 8.5) { const a = Math.max(x0, k), e = Math.min(x1, k + (y1 - y0)); if (e > a) d += `M${a.toFixed(1)} ${(y1 - (a - k)).toFixed(1)}L${e.toFixed(1)} ${(y1 - (e - k)).toFixed(1)}`; } return `<path d="${d}" stroke="#b6af9c" stroke-width="1.2" fill="none"/>`;
}).replace(/<pattern[\s\S]*?<\/pattern>/g, '');
const svg = (f) => {
  const k = 'p' + (++uid) + '_';
  return plainFills(fs.readFileSync(path.join(ROOT, 'src/assets/images/plans', f), 'utf8')).replace(/fill="#137a4b" fill-opacity="\.16"/g, 'fill="#cfe0d0"')
    .replace(/ id="([^"]+)"/g, ` id="${k}$1"`).replace(/href="#([^"]+)"/g, `href="#${k}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${k}$1)`).replace(/ width="[\d.]+" height="[\d.]+"/, '');
};
/** The wordmark as a drawing, in any colour; the codes as drawings. */
const WORD = read('logo-wordmark.svg');
const word = (c, st = '') => WORD.replace('fill="#000"', `fill="${c}"`).replace('<svg ', `<svg style="${st}" `);
const qr = (f) => read(`qr/${f}.svg`).replace(/<\?xml[^>]*>/, '').replace('stroke="#14110e"', 'stroke="#000000"').replace(/ width="\d+" height="\d+"/, (m) => { const n = m.match(/\d+/)[0]; return ` viewBox="0 0 ${n} ${n}"`; });

const css = `
@font-face{font-family:'Instrument Serif';src:url('${F('@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2')}');font-style:normal}
@font-face{font-family:'Instrument Serif';src:url('${F('@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2')}');font-style:italic}
@font-face{font-family:'Manrope';src:url('${F('@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2')}');font-weight:200 800}
@page{size:${PRESS ? '216mm 303mm' : '210mm 297mm'};margin:0}
*{box-sizing:border-box;margin:0;padding:0}
:root{--b:${PRESS ? '3mm' : '0mm'}}
html,body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:'Manrope',system-ui,sans-serif;color:${INK};font-size:9.6pt;line-height:1.5}
a{color:inherit;text-decoration:none}
.pg{width:calc(210mm + 2*var(--b));height:calc(297mm + 2*var(--b));padding:var(--b);position:relative;overflow:hidden;background:${PAPER};break-after:page;display:flex;flex-direction:column}
.pg:last-child{break-after:auto}.pg>*{flex:none}
h1,h2,h3{font-family:'Instrument Serif',Georgia,serif;font-weight:400;letter-spacing:-.01em}
h2{font-size:32pt;line-height:1.02}h2 em{font-style:italic;color:${BRASS}}
h3{font-size:15pt;line-height:1.1}
.in{padding:0 15mm}
.p{font-size:10pt;line-height:1.55;color:${SOFT}}
.cap{font-size:8.8pt;line-height:1.4;color:${SOFT}}.cap b{display:block;color:${INK};font-size:10pt;font-weight:700}
img,svg{display:block}
.bl{margin:calc(-1*var(--b)) calc(-1*var(--b)) 0;width:calc(210mm + 2*var(--b))}.bl img{width:100%}
.foot{position:absolute;left:calc(15mm + var(--b));right:calc(15mm + var(--b));bottom:calc(8mm + var(--b));display:flex;justify-content:space-between;align-items:center;border-top:.25mm solid ${LINE};padding-top:2.6mm;font-size:7.8pt;color:${SOFT}}.foot svg{height:4.6mm;width:auto}
.num{font-family:'Instrument Serif',serif;font-size:20pt;line-height:1}
.facts{display:grid;grid-template-columns:repeat(5,1fr);border-top:.3mm solid ${INK}}
.facts div{padding:3.4mm 2.4mm 3mm 0}.facts div+div{padding-left:3.4mm;border-left:.25mm solid ${LINE}}.facts .num{border:0!important;padding:0!important}
.facts b{display:block;font-size:8.6pt;font-weight:700;margin-top:1.4mm;line-height:1.25}.facts span{display:block;font-size:7.6pt;color:${SOFT};line-height:1.3}

/* cover: the picture holds the fade and the dark ground of the text */
.c1{background:${NIGHT};color:${CREAM};padding:0}
.c1 .shot{position:absolute;left:0;top:0;width:100%;height:100%}.c1 .shot img{width:100%;height:100%}
.c1 .logo{position:absolute;left:calc(15mm + var(--b));top:calc(14mm + var(--b))}.c1 .logo svg{height:19mm;width:auto}
.c1 h1{position:absolute;left:calc(15mm + var(--b));bottom:calc(47mm + var(--b));font-size:39pt;line-height:1;width:182mm;white-space:nowrap}
.c1 .low{position:absolute;left:calc(15mm + var(--b));right:calc(15mm + var(--b));bottom:var(--b);height:43mm;display:grid;grid-template-columns:1.25fr 1fr;gap:10mm;align-items:start}
.c1 .low p{font-size:10.4pt;line-height:1.5;color:${CREAM2}}.c1 .low b{color:${CREAM};font-weight:700}
.c1 .low .r a{display:block;font-weight:700;font-size:11pt;line-height:1.6}
.c1 .tag{position:absolute;right:calc(15mm + var(--b));top:calc(16mm + var(--b));font-size:8pt;color:${CREAM2};text-align:right;line-height:1.5}.c1 .tag b{display:block;font-family:'Instrument Serif',serif;font-weight:400;font-size:25pt;line-height:1.05;color:${CREAM};margin-bottom:1mm}
.cp h1{bottom:71mm}.cp .low{bottom:33mm;height:35mm}.cp .go1{position:absolute;left:15mm;right:15mm;bottom:9mm}

/* pictures */
.two{display:grid;grid-template-columns:1fr 1fr;gap:4mm}.two img{width:100%}.two .cap{margin-top:1.6mm}
.three{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}.three img{width:100%}.three .cap{margin-top:1.8mm}
.lvl{display:grid;grid-template-columns:88mm 1fr;gap:8mm;align-items:start}.lvl img{width:88mm}
.lv{border-top:.25mm solid ${LINE};padding:3.3mm 0 3.4mm;display:grid;grid-template-columns:11mm 1fr;gap:2mm}.lv:first-child{border-top:.3mm solid ${INK}}
.lv .n{font-family:'Instrument Serif',serif;font-size:21pt;line-height:.9;color:${BRASS}}
.lv b{display:block;font-size:10.4pt;line-height:1.25}.lv span{display:block;font-size:8.6pt;line-height:1.38;color:${SOFT}}.lv i{font-style:normal;font-weight:700;font-size:7.8pt;color:#1e6c44}
.way{border-top:.3mm solid ${INK};padding-top:2.6mm;font-size:9.4pt;line-height:1.45}.way b{color:${BRASS}}

/* plans */
.pls{display:grid;grid-template-columns:1fr 1fr;gap:4mm;align-items:start}.in.pls{padding:0 10mm}
.sh{background:${SHEET};border:.25mm solid ${LINE};border-radius:2.5mm}
.sh .tb{display:flex;justify-content:space-between;align-items:baseline;padding:2.6mm 4mm;background:${PAPER2};border-radius:2.3mm 2.3mm 0 0}.sh .tb span{font-size:7.8pt;color:${SOFT}}
.sh .im{height:189mm;display:grid;place-items:center;padding:1.6mm}.sh .im svg{max-width:100%;max-height:185mm;width:auto;height:185mm}
.st3{display:grid;grid-template-columns:1.12fr 1fr;border-top:.25mm solid ${LINE}}.st3>div{padding:2.6mm 4mm 2.8mm}.st3 .num{white-space:nowrap}.st3>div+div{border-left:.25mm solid ${LINE}}.st3 small{display:block;font-size:7.8pt;color:${SOFT}}
.ps{display:grid;grid-template-columns:114mm 1fr;gap:8mm;align-items:stretch}.ps .sh .im{height:210mm}.ps .sh .im svg{height:206mm;max-height:206mm}
.side{display:flex;flex-direction:column}.side dl div{padding:2mm 0;border-top:.2mm solid ${LINE}}.side dl div:first-child{border-top:.3mm solid ${INK}}.side dt{font-size:8pt;color:${SOFT}}.side dd{font-weight:700;font-size:9.2pt;line-height:1.35}
.side ul{list-style:none;display:grid;gap:1.5mm;font-size:8.2pt;margin-top:4mm}.side li{display:flex;gap:2.6mm;align-items:center}.sw{width:4.4mm;height:3.2mm;border-radius:.5mm;flex:none}
.op{margin:auto 0 0}.op.one{margin:auto 0}.op img{width:100%}.op img+p{margin-top:1.4mm}.op p+img{margin-top:5mm}
.hd{display:flex;justify-content:space-between;align-items:center;padding:12mm 15mm 0}.hd div{display:flex;align-items:center;gap:3mm}.hd img{height:11mm;width:auto}.hd svg{height:7.4mm;width:auto}.hd span{font-size:8.4pt;color:${SOFT}}

/* progress and site photographs */
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm}
.st{position:relative;padding-top:6.4mm}.st::before{content:'';position:absolute;left:0;right:-4mm;top:2mm;border-top:.45mm dashed #aea99f}.st:last-child::before{display:none}
.st .dot{position:absolute;left:0;top:0;width:4.2mm;height:4.2mm;border-radius:50%;border:.5mm solid #98938a;background:${PAPER}}
.st.done::before{border-top:.45mm solid #1e6c44}.st.done .dot{background:#1e6c44;border-color:#1e6c44}.st.act .dot{background:#e2b75e;border-color:${BRASS}}.st.tgt .dot{background:${INK};border-color:${INK}}
.st .k{display:block;font-size:8pt;font-weight:700;color:${SOFT}}.st.done .k{color:#1e6c44}.st.act .k{color:${BRASS}}.st.tgt .k{color:${INK}}
.st b{display:block;font-size:9.6pt;line-height:1.25;margin-top:.6mm}.st small{display:block;font-size:8.2pt;line-height:1.35;color:${SOFT};margin-top:.6mm}
.pic{position:relative}.pic img{width:100%}.pic span{position:absolute;left:2.4mm;bottom:2.4mm;background:#ffffff;padding:.9mm 2.6mm;border-radius:4mm;font-size:7.8pt;font-weight:600;color:${INK}}
.note{font-size:7.8pt;line-height:1.45;color:${SOFT}}

/* location: a button on the screen, a code on paper */
.loc{display:grid;grid-template-columns:13mm 1fr auto auto;gap:4.4mm;align-items:center;background:${GREEN};color:#fff;border-radius:4mm;padding:2.8mm 3.4mm 2.8mm 4.4mm;border-bottom:1.1mm solid ${GREEN2}}
.pin{width:13mm;height:13mm;border-radius:50%;background:#fff;display:grid;place-items:center}.pin svg{width:8.4mm;height:8.4mm}
.loc b{display:block;font-size:13pt;line-height:1.2;font-weight:800;letter-spacing:-.005em}.loc small{display:block;font-size:8.8pt;line-height:1.35;margin-top:.5mm;color:#eef6f1}
.loc .go{background:#fff;color:${GREEN2};border-radius:8mm;padding:2.3mm 4.4mm;font-weight:800;font-size:10pt;white-space:nowrap}
.q{display:block;text-align:center;font-size:6.8pt;line-height:1.1;color:#fff}.q i{display:block;background:#fff;border-radius:1.2mm;padding:.2mm;margin:0 auto .8mm;width:14.6mm}.q i svg{width:14.2mm;height:14.2mm}
.scan{display:grid;grid-template-columns:15mm 1fr auto;gap:5mm;align-items:center;background:${GREEN};color:#fff;border-radius:4mm;padding:2.4mm 3mm 2.4mm 5mm}.scan .pin{width:15mm;height:15mm}.scan .pin svg{width:9.6mm;height:9.6mm}
.scan b{display:block;font-size:15pt;line-height:1.18;font-weight:800}.scan small{display:block;font-size:9.4pt;line-height:1.4;margin-top:1mm;color:#fff}.tile{background:#fff;border-radius:1.6mm;padding:.5mm;display:block}

/* tables */
.lb{font-weight:800;font-size:8.6pt;letter-spacing:.01em;color:${BRASS};padding-bottom:1.5mm;border-bottom:.35mm solid ${INK}}
.rw{display:grid;grid-template-columns:27mm 1fr;gap:2.4mm;padding:1.4mm 0;border-bottom:.2mm solid ${LINE};align-items:baseline;line-height:1.3}
.rw .k{font-size:8.2pt;color:${SOFT}}.rw .v{font-size:8.9pt;font-weight:700}
.rw.d{grid-template-columns:1fr auto}.rw.d .k{font-size:8.9pt;font-weight:700;color:${INK}}.rw.d .k small{font-weight:500;color:${SOFT};font-size:8.1pt}.rw.d .v{color:${BRICK};font-weight:800;font-size:9.4pt;white-space:nowrap}
.toc{margin-top:4mm;border-top:.3mm solid ${INK}}.toc a{display:flex;justify-content:space-between;align-items:baseline;gap:2mm;border-bottom:.2mm solid ${LINE};padding:1.75mm 0;font-size:9pt;font-weight:700;line-height:1.25}.toc b{font-family:'Instrument Serif',serif;font-weight:400;font-size:14pt;line-height:1;color:${BRASS}}
.hp .g3 dt{font-size:8.4pt}.hp .g3 dd{font-size:9.7pt}.hp .g3 dl div{padding:1.05mm 0}.hp .g3+p,.hp .g3~p{font-size:9.4pt}.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6mm}.g3 dl div{padding:.95mm 0;border-bottom:.2mm solid ${LINE}}.g3 dt{font-size:7.3pt;line-height:1.18;color:${SOFT}}.g3 dd{font-size:8.5pt;line-height:1.24;font-weight:700}

.biz{display:grid;grid-template-columns:repeat(3,1fr);gap:0 5mm}.biz div{padding:2mm 0 2.2mm;border-bottom:.2mm solid ${LINE}}.biz b{display:block;font-size:9.6pt;line-height:1.3}.biz span{display:block;font-size:8.3pt;line-height:1.36;color:${SOFT};margin-top:.4mm}

/* the printed edition */
.hp{--k:1}.hp .p{font-size:11pt;line-height:1.5}.hp .cap{font-size:9.6pt}.hp .cap b{font-size:10.8pt}.hp h3{font-size:19pt}
.bigs{margin-top:4mm;border-top:.35mm solid #000}.bigs div{display:grid;grid-template-columns:27mm 1fr;gap:2mm;align-items:center;border-bottom:.2mm solid ${LINE};padding:2.3mm 0}.bigs .num{font-size:23pt;white-space:nowrap}.bigs p{font-size:9pt;line-height:1.32;color:${SOFT}}.bigs .num{color:#000}.bigs b{display:block;font-size:10.4pt;color:#000}
.hp .lb{font-size:9.8pt}.hp .rw{padding:1.55mm 0}.hp .rw .k{font-size:9.4pt}.hp .rw .v{font-size:9.8pt}.hp .rw.d .k{font-size:9.8pt}.hp .rw.d .k small{font-size:9pt}.hp .rw.d .v{font-size:10.4pt}
.hp .lv b{font-size:11.6pt}.hp .lv i{font-size:9pt}.hp .lv span{font-size:9.6pt}.hp .way{font-size:10.4pt}
.hp .biz b{font-size:10.6pt}.hp .biz span{font-size:9.2pt;line-height:1.34}
.half{position:absolute;left:0;top:0;width:216mm;height:303mm;overflow:hidden;contain:strict}.spread{position:absolute;top:0;width:426mm;height:303mm}.spread svg.plan{width:100%;height:auto}
.strip{position:absolute;top:244mm;display:grid;border-top:.35mm solid #000}.strip div{padding:3mm 0 0}.strip div+div{padding-left:5mm;border-left:.2mm solid ${LINE}}.strip .num{font-size:25pt;white-space:nowrap}.strip b{display:block;font-size:10.6pt;margin-top:.8mm}
.gsvg svg{width:116.26mm;height:auto}.up img{width:100%}.mini{margin:2mm 0 4mm;border-top:.35mm solid #000}.mini div{padding:1.9mm 0;border-bottom:.2mm solid ${LINE}}.mini .num{font-size:19pt}.mini b{font-size:9.6pt}

/* last page */
.map{position:relative}.map img{width:180mm;height:111.1mm}.map svg{position:absolute;left:0;top:0;width:180mm;height:111.1mm}
.con{background:${PANEL};color:${CREAM};border-radius:3mm;display:grid;grid-template-columns:auto auto auto auto;justify-content:space-between;gap:3mm;padding:2.6mm 4mm;align-items:center}.con h3{font-size:16pt;white-space:nowrap}.con .t a{display:block;font-weight:700;font-size:9.8pt;line-height:1.55;white-space:nowrap}.con .t span{display:inline-block;width:16mm;font-weight:500;color:${GOLD};font-size:8.2pt}
.end{background:${PANEL};color:${CREAM};display:grid;grid-template-columns:1fr auto;gap:4mm;align-items:center;padding:5mm;border-radius:3mm}.end h3{font-size:21pt;margin-bottom:2mm}.end .l{display:grid;grid-template-columns:19mm auto;font-size:10pt;line-height:1.62;font-weight:700;white-space:nowrap}.end .l span{font-weight:500;font-size:8.6pt;color:${GOLD}}
.qs{display:grid;grid-template-columns:repeat(4,auto);gap:3mm}.qs div{text-align:center;font-size:7.8pt;font-weight:700;line-height:1.25}.qs .tile{margin:0 auto 1.3mm;width:26mm}.qs .tile svg{width:25mm;height:25mm}
`;

/* ── pieces ─────────────────────────────────────────────────────────────────────────────────────── */
const foot = (n, t = 'Plot D-15, Bada Lalpur, Chandmari, Varanasi') => `<div class="foot">${word(BRASS)}<span>${t}</span><span><a href="mailto:${EMAIL}">${EMAIL}</a> &nbsp; <a href="tel:${PHONE_E}">${PHONE}</a> &nbsp; ${n}</span></div>`;
const FACTS = [['50 ft', 'Road frontage', 'About, facing north'], ['24 m', 'Wide main road', '80 ft, Stadium–Lamhi Road'], ['12+', 'Covered parking', 'Cars, at ground level'], ['10', 'Passenger lift', 'Serves every level'], ['≈ 3,500', 'Sq ft per floor', 'Gross, Floors 1 to 3']];
const facts = `<div class="facts">${FACTS.map((f) => `<div><p class="num">${f[0]}</p><b>${f[1]}</b><span>${f[2]}</span></div>`).join('')}</div>`;
const row = (r) => `<div class="rw"><span class="k">${r[0]}</span><span class="v">${r[1]}</span></div>`;
const FIRE = [['Fire exit', 'On every level, at the back'], ['Stairs', 'Two flights per floor, 5′-3″ wide'], ['Open space', 'On all four sides of the building'], ['Fire systems', 'As the approvals require']];
const DIST = [['Apollo Hospital', 'upcoming, opposite', '≈ 50 m'], ['NIFT Varanasi', '', '≈ 100 m'], ['Varanasi Trade Centre', 'along the main road', '≈ 330 m'], ['Ring Road (NH 135B)', 'by road', '≈ 1 km'], ['Airport', 'by road', '≈ 19 km'], ['Ganjari Cricket Stadium', 'by road', '≈ 20 km']];
const dist = DIST.map((d) => `<div class="rw d"><span class="k">${d[0]}${d[1] ? ` <small>${d[1]}</small>` : ''}</span><span class="v">${d[2]}</span></div>`).join('');
const SUITS = 'Clinics and labs, banks, offices, coaching, showrooms, restaurants, gyms. Every use is subject to approvals.';
const BIZ = USES.map((u) => [u.title, u.line.replace('100 m away', '100&nbsp;m away')]);
const biz = `<div class="lb">What it gives your business</div><div class="biz">${BIZ.map((b) => `<div><b>${b[0]}</b><span>${b[1]}</span></div>`).join('')}</div>`;
const INDEX = [[3, 'Floor by floor'], [4, 'Floor plans'], [5, 'Fourth floor and upper deck'], [6, 'Site photographs'], [7, 'From the gate to your floor'], [8, 'Map and full specification']];
const PIN = '<svg viewBox="0 0 24 24"><path d="M12 23C7.6 17.2 4.6 13.2 4.6 9.3a7.4 7.4 0 0 1 14.8 0c0 3.9-3 7.9-7.4 13.7z" fill="#c0392b"/><circle cx="12" cy="9.3" r="2.9" fill="#fff"/></svg>';
const loc = `<a class="loc" href="${MAP}"><span class="pin">${PIN}</span><span><b>Open the exact location in Google Maps</b><small>Tap here. Maps opens on the pin of the plot and guides you there.</small></span><span class="go">Tap to open ↗</span><span class="q"><i>${qr('QR_Location')}</i>On paper: scan</span></a>`;
const scan = `<div class="scan"><span class="pin">${PIN}</span><span><b>Scan for the exact location</b><small>Point the phone camera at the code. Google Maps opens<br>on the pin of the plot and guides you there.</small></span><span class="tile">${qr('QR_Location').replace('<svg ', '<svg style="width:24mm;height:24mm" ')}</span></div>`;
const LEV = [
  ['4', 'Fourth floor and upper deck', 'Planned, shown as structure.', ''],
  ['3', 'Third floor', '≈ 3,500 sq ft gross, ≈ 3,100 sq ft carpet. One open floor.', 'To lease'],
  ['2', 'Second floor', 'The same open floor.', 'To lease'],
  ['1', 'First floor', 'The same open floor, directly above the entrance.', 'To lease'],
  ['G', 'Ground level', 'Parking for 12+ cars, the walking entrance, lift lobby and stairs.', ''],
];
const FULL = [
  ['Site and building', [['Plot', '≈ 5,600 sq ft (525 sq m)'], ['Main road', 'Stadium–Lamhi Road, 24 m wide'], ['Frontage', '≈ 50 ft, facing north'], ['Building', 'Ground level and Floors 1 to 3'], ['Planned above', 'Fourth floor and upper deck'], ['Setbacks', 'Front 15′-8″, back 15′-4½″<br>East 8′-11½″, west 5′-0″']]],
  ['Floors to lease', [['Floors', '1, 2 and 3, all the same'], ['Gross area', '≈ 3,500 sq ft each'], ['Carpet area', '≈ 3,100 sq ft each'], ['Floor to floor', '≈ 11′-6″ (ground ≈ 9′-6″)'], ['Front', 'Glass, facing the main road'], ['Condition', 'Open shell, fitted out by the tenant'], ['Lease', 'Whole floor, part, or several']]],
  ['Fire safety and access', [['Fire exit', 'Every level, back wall, east end'], ['Stairs', 'Two flights per floor, 5′-3″ wide'], ['Open space', 'On all four sides of the building'], ['Fire-fighting system', 'As the approvals require'], ['Lift', '10 passengers, serves every level'], ['Entries', 'West and east, to the lift lobby'], ['Parking', '12+ cars, covered, ground level']]],
];
const g3 = `<div class="g3">${FULL.map((g) => `<div><div class="lb">${g[0]}</div><dl>${g[1].map((x) => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl></div>`).join('')}</div>`;
const SERV = 'three-phase power, DG backup, water supply, fibre internet, space for AC outdoor units. Load and capacity are agreed with each tenant.';
const sheet = (title, side, file, a, b) => `<div class="sh"><div class="tb"><h3>${title}</h3><span>${side}</span></div><div class="im">${svg(file)}</div><div class="st3">${[a, b].map((q) => `<div><p class="num" style="font-size:16pt">${q[0]}</p><small>${q[1]}</small></div>`).join('')}</div></div>`;
const stageCls = (s) => (s === 'done' ? 'done' : s === 'active' ? 'act' : s === 'target' ? 'tgt' : '');
const mapLabels = read('location-map-labels.svg').replace(/<image href="__LOGO__"[^>]*\/>/, `<g transform="translate(1100 792) scale(.27)">${WORD.match(/<path[^>]*>/)[0].replace('#000', GOLD)}</g>`);
const map = `<div class="map"><img src="${I('map-base')}" alt="Location map">${mapLabels}</div>`;

/** The first page. The plan set has the same one, marked as floor plans and with the location button. */
const cover = (plans = false) => `<section class="pg c1${plans ? ' cp' : ''}" id="p1">
  <figure class="shot"><img src="${I(plans ? 'cover-plans' : 'cover')}" alt="Indicative 3D render of the SHRINEVA building in the evening"></figure>
  <div class="logo">${word(CREAM)}</div><span class="tag">${plans ? '<b>Floor plans</b>' : ''}Indicative 3D render</span>
  <h1>Commercial space for rent &amp; lease<br>in Bada Lalpur, Chandmari, Varanasi</h1>
  <div class="low"><p>Three open floors of about 3,500 sq ft on the <b>24 m wide main road</b>, opposite the <b>upcoming Apollo Hospital</b> and about 100 m from <b>NIFT Varanasi</b>. Whole floors, part of a floor, or more than one.</p>
    <div class="r"><a href="tel:${PHONE_E}">${PHONE}</a><a href="mailto:${EMAIL}">${EMAIL}</a><a href="${SITE}">${SITE_SHOW}</a></div></div>${plans ? `<div class="go1">${loc}</div>` : ''}
</section>`;

const lastPage = (f, n) => `<section class="pg${PRESS ? ' hp' : ''}" id="p${n}">
  <div class="in" style="margin-top:${PRESS ? 11 : 8}mm"><h2 style="font-size:28pt">Plot D-15, <em>Bada Lalpur, Chandmari, Varanasi.</em></h2><p class="cap" style="margin-top:.6mm">Stadium–Lamhi Road, 24 m wide main road, opposite the upcoming Apollo Hospital. PIN 221003</p></div>
  <div class="in" style="margin-top:${PRESS ? 3.9 : 4.4}mm">${map}</div>${PRESS ? '' : `
  <div class="in" style="margin-top:4mm">${loc}</div>`}
  <div class="in" style="margin-top:${PRESS ? 6 : 5}mm">${g3}<p style="font-size:8.4pt;line-height:1.42;margin-top:2.2mm"><b style="color:${BRASS}">Completion:</b> target ${PROJECT_STATUS.completion.value}, subject to approvals. <b style="color:${BRASS}">Services, planned provision:</b> ${SERV}</p></div>
  <div class="in" style="margin-top:${PRESS ? 6 : 4}mm">${PRESS ? `<div class="end"><div><h3>Come and see it.</h3><div class="l"><span>Call</span><b>${PHONE}</b><span>WhatsApp</span><b>${PHONE}</b><span>Email</span><b>${EMAIL}</b><span>Website</span><b>${SITE_SHOW}</b></div></div>
    <div class="qs">${[['QR_Location', 'Location'], ['QR_Website', 'Website'], ['QR_WhatsApp', 'WhatsApp'], ['QR_Google_Profile', 'Google profile']].map((q) => `<div><span class="tile">${qr(q[0])}</span>${q[1]}</div>`).join('')}</div></div>`
    : `<div class="con"><h3>Come and see it.</h3><div class="t"><a href="tel:${PHONE_E}"><span>Call</span>${PHONE}</a><a href="${WA}"><span>WhatsApp</span>${PHONE}</a></div><div class="t"><a href="mailto:${EMAIL}"><span>Email</span>${EMAIL}</a><a href="${SITE}"><span>Website</span>${SITE_SHOW}</a></div><div style="display:flex;gap:3mm"><a class="q" href="${SITE}"><i>${qr('QR_Website')}</i>Website</a><a class="q" href="${WA}"><i>${qr('QR_WhatsApp')}</i>WhatsApp</a></div></div>`}</div>
  ${f}
</section>`;

/* ── the brochure ───────────────────────────────────────────────────────────────────────────────── */
const six = `<section class="pg" id="p6">
  <div class="in" style="margin-top:15mm"><h2>Where the building <em>stands today.</em></h2><p class="p" style="margin-top:2.6mm">${PROJECT_STATUS.lead}</p></div>
  <div class="in steps" style="margin-top:6mm">${PROJECT_STATUS.stages.map((s) => `<div class="st ${stageCls(s.state)}"><span class="dot"></span><span class="k">${s.label}</span><b>${s.title}</b><small>${s.text}</small></div>`).join('')}</div>
  <div class="in" style="margin-top:6mm;display:grid;grid-template-columns:99fr 75fr;gap:3mm;align-items:start">
    <div class="pic"><img src="${I('site-front')}" alt="The building from the main road"><span>From the main road</span></div>
    <div style="display:grid;gap:3mm"><div class="pic"><img src="${I('site-floor-to-back')}" alt="An upper floor looking to the open land at the back"><span>Upper floor, looking to the back</span></div><div class="pic"><img src="${I('site-floor-to-road')}" alt="The same floor looking to the main road"><span>Upper floor, looking to the road</span></div></div>
  </div>
  <div class="in" style="margin-top:3mm;display:grid;grid-template-columns:1fr 1fr;gap:3mm"><div class="pic"><img src="${I('site-towards-apollo')}" alt="Towards the upcoming Apollo Hospital"><span>Towards the upcoming Apollo Hospital</span></div><div class="pic"><img src="${I('site-towards-nift')}" alt="Towards NIFT"><span>Towards NIFT Varanasi</span></div></div>
  <p class="in note" style="margin-top:3.4mm">Site photographs, ${PROJECT_STATUS.photosTaken}. ${PROJECT_STATUS.changes.text}</p>
  ${foot(6)}
</section>`;

/* ── the printed edition, made to be shown by hand: larger type, one plan over the two middle pages, codes in place of buttons ───── */
const spreadPlan = (half) => `<div class="half"><div class="spread" style="left:${half ? '-210mm' : '0'}">
  <div style="position:absolute;left:18mm;top:17mm;width:180mm"><h2>The floor you lease.</h2><p class="p" style="margin-top:2mm;font-size:12pt">Floors 1, 2 and 3 are the same: one open floor with a glass front.</p></div>
  <div style="position:absolute;right:18mm;top:19mm;width:92mm;text-align:right"><p class="p" style="font-size:12pt;line-height:1.5"><b style="color:#000">Take a whole floor, part of a floor,<br>or more than one.</b></p></div>
  <div style="position:absolute;left:12mm;top:47mm;width:393.19mm">${printPlan('floor-spread')}</div>
  <div class="strip" style="left:18mm;width:180mm;grid-template-columns:repeat(3,1fr)">${[['≈ 3,500 sq ft', 'Gross, each floor'], ['≈ 3,100 sq ft', 'Carpet, each floor'], ['≈ 11′-6″', 'Floor to floor']].map((x) => `<div><p class="num">${x[0]}</p><b>${x[1]}</b></div>`).join('')}</div>
  <div class="strip" style="left:228mm;width:104mm;grid-template-columns:1.25fr 1fr">${[['40′-6″ × 94′-6″', 'Outline of the floor'], ['Open shell', 'Fitted out by you']].map((x) => `<div><p class="num">${x[0]}</p><b>${x[1]}</b></div>`).join('')}</div>
  <svg style="position:absolute;left:344mm;top:246.5mm;width:64mm;height:20mm" viewBox="0 0 640 200"><g font-family="Manrope" font-weight="700" font-size="33" fill="#000"><text x="0" y="28">0</text><text x="250" y="28" text-anchor="middle">2.5</text><text x="500" y="28" text-anchor="middle">5 m</text></g><path d="M0 44H500V60H0Z" fill="#fff" stroke="#000" stroke-width="3"/><path d="M0 44H100V60H0ZM200 44H300V60H200ZM400 44H500V60H400Z" fill="#000"/><text x="0" y="108" font-family="Manrope" font-weight="600" font-size="30" fill="#3a3a3a">Scale 1 : 100 at full size:</text><text x="0" y="146" font-family="Manrope" font-weight="600" font-size="30" fill="#3a3a3a">1 cm on paper is 1 metre.</text></svg>
</div></div>`;
const printPlan = (n) => { const k = 'q' + (++uid) + '_'; return plainFills(read(`plans-print/${n}.svg`)).replace(/fill="#137a4b" fill-opacity="\.16"/g, 'fill="#cfe0d0"').replace(/ id="([^"]+)"/g, ` id="${k}$1"`).replace(/href="#([^"]+)"/g, `href="#${k}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${k}$1)`).replace(/ width="[\d.]+" height="[\d.]+"/, ''); };
const printPages = () => `${cover()}
<section class="pg hp" id="p2">
  <div style="display:grid;grid-template-columns:116mm 1fr;gap:9mm"><img src="${I('front-day')}" alt="The front from the main road" style="width:calc(116mm + var(--b));height:calc(111mm + var(--b));margin:calc(-1*var(--b)) 0 0 calc(-1*var(--b))">
    <div style="padding:14mm 15mm 0 0"><h2 style="font-size:32pt;line-height:1">SHRINEVA<br><em>at a glance.</em></h2><div class="bigs">${FACTS.map((f) => `<div><p class="num">${f[0]}</p><p><b>${f[1]}</b>${f[2].replace('80 ft, ', '')}</p></div>`).join('')}</div></div></div>
  <div class="in two" style="margin-top:6mm"><div><img src="${I('entrance-evening')}" alt="The walking entrance in the evening"><p class="cap"><b style="display:inline">The walking entrance</b> &nbsp;Apart from the cars</p></div><div><img src="${I('open-floor-front')}" alt="An open floor with its glass front"><p class="cap"><b style="display:inline">An open floor</b> &nbsp;Glass front on the main road</p></div></div>
  <div class="in" style="margin-top:6mm;display:grid;grid-template-columns:1fr 1fr;gap:9mm;align-items:start"><div><div class="lb">Fire safety</div>${FIRE.map(row).join('')}<p style="font-size:9.6pt;line-height:1.42;margin-top:2.4mm"><b style="color:${BRASS}">Suited to:</b> ${SUITS}</p></div><div><div class="lb">Distances</div>${dist}</div></div>
  <div class="in" style="margin-top:5mm">${scan}</div>
  ${foot(2)}
</section>
<section class="pg hp" id="p3">
  <div class="in" style="margin-top:15mm"><h2>The building, <em>floor by floor.</em></h2></div>
  <div class="in lvl" style="margin-top:4mm"><img src="${I('level-all')}" alt="The whole building from above">
    <div style="padding-top:1mm">${LEV.map((l) => `<div class="lv"><div class="n">${l[0]}</div><div><b>${l[1]}${l[3] ? ` &nbsp;<i>${l[3]}</i>` : ''}</b><span>${l[2]}</span></div></div>`).join('')}<p class="way"><b>Ways to lease:</b> a whole floor, part of a floor, or more than one floor.</p></div></div>
  <div class="in two" style="margin-top:8mm;grid-template-columns:100mm 1fr"><div><img src="${I('open-floor-iso')}" alt="One floor with the ceiling taken off"><p class="cap"><b>A floor, opened</b>Glass front on the road, lift and stairs on the east side.</p></div><div><img src="${I('open-floor-long')}" alt="An open floor from the back to the glass front"><p class="cap"><b>As it is offered</b>An open shell with a glass front. Layout and finishes are agreed with you.</p></div></div>
  ${foot(3)}
</section>
<section class="pg hp" id="p4">${spreadPlan(0)}${foot(4)}</section>
<section class="pg hp" id="p5">${spreadPlan(1)}${foot(5)}</section>
<section class="pg hp" id="p6">
  <div class="in" style="margin-top:15mm"><h2>Ground level <em>and above.</em></h2></div>
  <div class="in" style="margin-top:4mm;display:grid;grid-template-columns:116mm 1fr;gap:9mm"><div><div class="gsvg">${printPlan('ground-page')}</div></div>
    <div class="up"><div class="mini" style="margin-top:0"><div><p class="num">≈ 5,600 sq ft</p><b>Complete ground area</b></div><div><p class="num">≈ 9′-6″</p><b>Floor to floor</b></div><div><p class="num">12+ cars</p><b>Covered parking</b></div></div>
      <img src="${I('parking-p')}" alt="Covered parking"><h3 style="margin-top:7mm">Planned above</h3><p class="cap" style="margin-top:1mm">Shown as structure, subject to approvals.</p>
      <img src="${I('open-4p')}" alt="The fourth floor, opened" style="margin-top:3mm"><p class="cap" style="margin-top:1.4mm"><b>Fourth floor</b>≈ 1,350 sq ft open in front,<br>≈ 2,350 sq ft covered behind</p>
      <img src="${I('open-allp')}" alt="The whole building with the upper deck" style="margin-top:3.4mm"><p class="cap" style="margin-top:1.4mm"><b>Upper deck</b>≈ 2,350 sq ft, open to the sky</p></div></div>
  ${foot(6)}
</section>
<section class="pg hp" id="p7">
  <div class="bl"><img src="${I('lift-lobby')}" alt="The lift lobby"></div>
  <div class="in" style="margin-top:7mm"><h2>From the gate <em>to your floor.</em></h2><p class="p" style="margin-top:2.4mm;max-width:176mm">Visitors walk in on the east side, apart from the cars. The lift for 10 passengers and the stairs start in one glass lobby and reach every level. Every level has a fire exit at the back.</p></div>
  <div class="in three" style="margin-top:5mm">${[['east-walk', 'The east walk', 'Covered and lit, from the gate to the lift lobby.'], ['stairs', 'The stairs', 'Two flights per floor, 5′-3″ wide, with daylight.'], ['parking', 'The ground level', 'Covered parking for 12+ cars, behind the gate.']].map((x) => `<div><img src="${I(x[0])}" alt="${x[1]}"><p class="cap"><b>${x[1]}</b>${x[2]}</p></div>`).join('')}</div>
  <div class="in" style="margin-top:5mm">${biz}</div>
  ${foot(7)}
</section>
${lastPage('', 8)}`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SHRINEVA Varanasi brochure: commercial space for rent and lease, Bada Lalpur, Chandmari</title><style>${css}</style></head><body>
${PRESS ? printPages() : `${cover()}

<section class="pg" id="p2">
  <div style="display:grid;grid-template-columns:119mm 1fr;gap:8mm"><img src="${I('front-day')}" alt="Indicative 3D render of the front from the main road" style="width:calc(119mm + var(--b));height:calc(98mm + var(--b));margin:calc(-1*var(--b)) 0 0 calc(-1*var(--b))">
    <div style="padding:13mm 15mm 0 0"><h2 style="font-size:30pt;line-height:1">SHRINEVA<br><em>at a glance.</em></h2><div class="toc">${INDEX.map((x) => `<a href="#p${x[0]}"><span>${x[1]}</span><b>${x[0]}</b></a>`).join('')}</div></div></div>
  <div class="in" style="margin-top:5mm">${facts}</div>
  <div class="in two" style="margin-top:4mm"><div><img src="${I('entrance-evening')}" alt="The walking entrance in the evening"><p class="cap"><b style="display:inline">The walking entrance</b> &nbsp;Apart from the cars</p></div><div><img src="${I('open-floor-front')}" alt="An open floor with its glass front"><p class="cap"><b style="display:inline">An open floor</b> &nbsp;Glass front on the main road</p></div></div>
  <div class="in" style="margin-top:4mm;display:grid;grid-template-columns:1fr 1fr;gap:9mm;align-items:start"><div><div class="lb">Fire safety</div>${FIRE.map(row).join('')}<p style="font-size:8.6pt;line-height:1.42;margin-top:2.4mm"><b style="color:${BRASS}">Suited to:</b> ${SUITS}</p></div><div><div class="lb">Distances</div>${dist}</div></div>
  <div class="in" style="margin-top:4.6mm">${loc}</div>
  ${foot(2)}
</section>

<section class="pg" id="p3">
  <div class="in" style="margin-top:13mm"><h2 style="font-size:30pt">The building, <em>floor by floor.</em></h2></div>
  <div class="in lvl" style="margin-top:4mm"><img src="${I('level-all')}" alt="The whole building from above">
    <div style="padding-top:1mm">${LEV.map((l) => `<div class="lv"><div class="n">${l[0]}</div><div><b>${l[1]}${l[3] ? ` &nbsp;<i>${l[3]}</i>` : ''}</b><span>${l[2]}</span></div></div>`).join('')}<p class="way"><b>Ways to lease:</b> a whole floor, part of a floor, or more than one floor.</p></div></div>
  <div class="in two" style="margin-top:6mm;grid-template-columns:100mm 1fr"><div><img src="${I('open-floor-iso')}" alt="One floor with the ceiling taken off"><p class="cap"><b>A floor, opened</b>Glass front on the road, lift and stairs on the east side.</p></div><div><img src="${I('open-floor-long')}" alt="An open floor from the back to the glass front"><p class="cap"><b>As it is offered</b>An open shell with a glass front. Layout and finishes are agreed with each tenant.</p></div></div>
  ${foot(3)}
</section>

<section class="pg" id="p4">
  <div class="in" style="margin-top:18mm"><h2>Floor plans</h2><p class="p" style="margin-top:3mm">The fire exit at the back is marked in green on every floor.</p></div>
  <div class="in pls" style="margin-top:8mm">
    ${sheet('Ground level', 'Parking and entries', 'plan-ground.svg', ['≈ 5,600 sq ft', 'Complete ground area'], ['≈ 9′-6″', 'Floor to floor'])}
    ${sheet('Floors 1 to 3', 'Each floor', 'plan-typical.svg', ['≈ 3,500 sq ft', 'Gross, ≈ 3,100 sq ft carpet'], ['≈ 11′-6″', 'Floor to floor'])}
  </div>
  ${foot(4)}
</section>

<section class="pg" id="p5">
  <div class="in" style="margin-top:18mm"><h2>Fourth floor <em>and upper deck</em></h2><p class="p" style="margin-top:3mm">Planned, shown as structure and subject to approvals. The floors to lease are Floors 1, 2 and 3.</p></div>
  <div class="in pls" style="margin-top:8mm">
    ${sheet('Fourth floor', 'Open in front, covered behind', 'plan-structure.svg', ['≈ 1,350 sq ft', 'Open to the sky, in front'], ['≈ 2,350 sq ft', 'Covered, behind'])}
    ${sheet('Upper deck', 'Above the covered part', 'plan-deck.svg', ['≈ 2,350 sq ft', 'Open to the sky'], ['Stairs', 'Up from the fourth floor'])}
  </div>
  ${foot(5)}
</section>

${six}

<section class="pg" id="p7">
  <div class="bl"><img src="${I('lift-lobby')}" alt="The lift lobby"></div>
  <div class="in" style="margin-top:7mm"><h2>From the gate <em>to your floor.</em></h2><p class="p" style="margin-top:2.4mm;max-width:172mm">Visitors walk in on the east side, apart from the cars. The lift for 10 passengers and the stairs start in one glass lobby and reach every level. Every level has a fire exit at the back.</p></div>
  <div class="in three" style="margin-top:5mm">${[['east-walk', '1', 'The east walk', 'Covered and lit, from the gate to the lift lobby.'], ['stairs', '2', 'The stairs', 'Two flights per floor, 5′-3″ wide, with daylight.'], ['parking', '3', 'The ground level', 'Covered parking for 12+ cars, behind the gate.']].map((x) => `<div><img src="${I(x[0])}" alt="${x[2]}"><p class="cap"><b>${x[2]}</b>${x[3]}</p></div>`).join('')}</div>
  <div class="in" style="margin-top:5mm">${biz}</div>
  ${foot(7)}
</section>

${lastPage(foot(8), 8)}`}
</body></html>`;

/* ── the plan set ───────────────────────────────────────────────────────────────────────────────── */
const sw = (c, t, b = '') => `<li><span class="sw" style="background:${c};${b}"></span>${t}</li>`;
const pfoot = (n) => foot(`${n} / 6`, 'Floor plan set');
const planPage = (n, title, file, a, b, f, legend, pics) => `<section class="pg" id="p${n}"><div class="hd"><div><img src="${I('mark.png')}" alt="">${word(BRASS)}</div><span>Floor plan set</span></div>
  <div class="in" style="margin-top:5mm"><h2 style="font-size:28pt">${title}</h2></div>
  <div class="in ps" style="margin-top:4mm"><div class="sh"><div class="im">${svg(file)}</div><div class="st3">${[a, b].map((q) => `<div><p class="num" style="font-size:18pt">${q[0]}</p><small>${q[1]}</small></div>`).join('')}</div></div>
    <div class="side"><dl>${f.map((x) => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl><ul>${legend.join('')}</ul><div class="op${pics.length < 2 ? ' one' : ''}">${pics.map((q) => `<img src="${I(q[0])}" alt="${q[1]}"><p class="cap"><b>${q[1]}</b>${q[2]}</p>`).join('')}</div></div></div>
  ${pfoot(n)}</section>`;
const COL = sw('#1c1914', 'Column'), CORE = sw('#fcfbf6', 'Lift and stairs', 'border:.2mm solid #6f6a5e'), EXITK = sw(GREEN, 'Fire exit');
const planHtml = PRESS ? '' : `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SHRINEVA Varanasi floor plans: ground level, Floors 1 to 3, fourth floor and upper deck</title><style>${css}</style></head><body>
${cover(true)}
${planPage(2, 'Ground level', 'plan-ground.svg', ['≈ 5,600 sq ft', 'Complete ground area'], ['≈ 9′-6″', 'Floor to floor'], [['Plot', '49′-5½″ × 115′-6½″'], ['Use', 'Parking for 12+ cars, entries, lift lobby'], ['Entries', 'West and east, to the lift lobby'], ['Fire exit', 'To the open space at the back']], [COL, CORE, EXITK, sw('#2f6b4f', 'Entries')], [['open-g', 'The ground level, opened', 'Cars behind the gate, the walk on the east side.'], ['parking-s', 'Covered parking', '12+ cars under the building.']])}
${planPage(3, 'Floors 1, 2 and 3', 'plan-typical.svg', ['≈ 3,500 sq ft', 'Gross, ≈ 3,100 sq ft carpet'], ['≈ 11′-6″', 'Floor to floor'], [['Floors', '1, 2 and 3 are the same'], ['Outline', '40′-6″ × 94′-6″'], ['Beside the lift and stairs', '23′-4½″ clear'], ['Fire exit', 'In the back wall, at its east end'], ['Condition', 'Open shell, fitted out by the tenant']], [COL, CORE, EXITK, sw('#dbe6e0', 'Glass front', 'border:.2mm solid #8fb4ac'), sw('#e5ce9c', 'Projection of the floor')], [['open-1', 'A floor, opened', 'Glass front, lift and stairs on the east side.'], ['open-floor-s', 'As it is offered', 'An open shell with a glass front.']])}
${planPage(4, 'Fourth floor', 'plan-structure.svg', ['≈ 1,350 sq ft', 'Open to the sky, in front'], ['≈ 2,350 sq ft', 'Covered, behind'], [['Status', 'Planned, shown as structure, subject to approvals'], ['Columns', 'Same grid as the floors below'], ['Lift and stairs', 'Same place as below'], ['Fire exit', 'In the back wall, at its east end']], [COL, CORE, EXITK, sw('#f3ead2', 'Open to the sky', 'border:.2mm solid #b9ad8c'), sw('#e8e0cd', 'Covered', 'border:.2mm solid #a39d90')], [['open-4', 'The fourth floor, opened', 'Open in front, covered behind.']])}
${planPage(5, 'Upper deck', 'plan-deck.svg', ['≈ 2,350 sq ft', 'Open to the sky'], ['Stairs', 'Up from the fourth floor'], [['Status', 'Planned, shown as structure, subject to approvals'], ['Place', 'Above the covered part of the fourth floor']], [sw('#f3ead2', 'Upper deck', 'border:.2mm solid #b9ad8c'), sw('#f1f2ea', 'Fourth floor below', 'border:.2mm dashed #9a9d8e'), CORE], [['open-all', 'The whole building', 'The upper deck is at the top.']])}
${lastPage(pfoot(6), 6)}
</body></html>`;

module.exports = { ROOT, css, word, qr, svg, plainFills, INK, SOFT, LINE, BRASS, GREEN, GOLD, CREAM, PHONE, EMAIL, SITE_SHOW, PIN, WORD };

if (require.main === module) (async () => {
  execFileSync('python3', [path.join(__dirname, 'pictures.py'), PRESS ? 'press' : 'screen'], { stdio: 'inherit' });
  const { chromium } = require('/opt/npm-tools/node_modules/playwright');
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  let bad = 0; const size = PRESS ? ['216mm', '303mm'] : ['210mm', '297mm'];
  const render = async (doc, name, pdf) => {
    const file = path.join(require('os').tmpdir(), name); fs.writeFileSync(file, doc);
    const page = await browser.newPage(); await page.goto('file://' + file, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
    // nothing may run into the footer or out of the page, text stays 8 mm from the edge, and every picture must be there
    const faults = await page.evaluate((b) => { const mm = 96 / 25.4, o = []; document.querySelectorAll('.pg').forEach((p, i) => { const r = p.getBoundingClientRect(), f = p.querySelector('.foot'), lim = f ? f.getBoundingClientRect().top - 2 * mm : r.bottom - (b + 8) * mm; p.querySelectorAll('*').forEach((e) => { if ((f && f.contains(e)) || e.closest('.half') || (e.closest('svg') && e.tagName !== 'svg') || e.closest('.shot') || e.closest('.spread') || e.closest('.bl') || /\blow\b/.test(e.className)) return; const q = e.getBoundingClientRect(); if (!q.width || !q.height) return; if (q.bottom > lim + 1) o.push(`page ${i + 1}: ${e.tagName}.${e.className.baseVal ?? e.className} ends ${((q.bottom - lim) / mm).toFixed(1)} mm too low`); if (e.tagName !== 'IMG' && !e.children.length && !/\bin\b/.test(e.className) && (q.left < r.left + (b + 8) * mm - 1 || q.right > r.right - (b + 8) * mm + 1)) o.push(`page ${i + 1}: ${e.tagName}.${e.className.baseVal ?? e.className} too near the edge`); }); }); document.querySelectorAll('img').forEach((m) => { if (!m.naturalWidth) o.push('missing ' + m.src); }); return o.slice(0, 14); }, PRESS ? 3 : 0);
    if (faults.length) { bad++; console.log(name, 'PROBLEMS\n  ' + faults.join('\n  ')); }
    await page.pdf({ path: pdf, width: size[0], height: size[1], printBackground: true, preferCSSPageSize: true, tagged: !PRESS, outline: false }); await page.close();
    console.log('wrote', path.relative(ROOT, pdf), (fs.statSync(pdf).size / 1048576).toFixed(2) + ' MB');
  };
  if (PRESS) { fs.mkdirSync(path.join(__dirname, 'press'), { recursive: true }); await render(html, 'shrineva-press.html', path.join(__dirname, 'press/pages.pdf')); }
  else {
    const pdf = path.join(ROOT, 'src/assets/shrineva-brochure.pdf'), plans = path.join(ROOT, 'src/assets/shrineva-floor-plans.pdf');
    await render(html, 'shrineva-brochure.html', pdf); await render(planHtml, 'shrineva-plans.html', plans);
    execFileSync('python3', [path.join(__dirname, 'check-pdf.py'), pdf, plans], { stdio: 'inherit' });
    execFileSync('python3', [path.join(ROOT, 'tools/pictures/brochure_pages.py')], { stdio: 'inherit' });
  }
  await browser.close(); process.exit(bad ? 1 : 0);
})();
