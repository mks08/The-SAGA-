/**
 * Builds the SHRINEVA brochure (A4, 8 pages) and the floor plan set (A4, 4 pages) from the same facts as the website, in the website's
 * fonts and colours.
 *
 *   node tools/brochure/build-brochure.js
 *
 * Brochure: 1 cover · 2 the building · 3 the street side · 4 inside · 5 floor by floor · 6 floor plans · 7 progress and photographs ·
 * 8 location, specification, contacts.   Plan set: ground level · Floors 1 to 3 · fourth floor as structure · site plan and specification.
 *
 * Needs Playwright (Chromium), Pillow, OpenCV and pdftoppm. The plans are vector drawings (tools/plans); the site plan is the drawing of
 * the website (components/site-plan), saved as tools/brochure/site-plan.svg by tools/brochure/site-plan.js.
 * Output: src/assets/shrineva-brochure.pdf, src/assets/shrineva-floor-plans.pdf and src/assets/images/brochure-front.webp.
 *
 * The floors on offer are Floors 1 to 3; the fourth floor and the roof appear as structure. The month of completion is a target and
 * always carries "subject to approvals". No footfall claims.
 */
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { load } = require('../../scripts/lib/load-ts');
const { PROJECT_STATUS } = load(path.join(__dirname, '..', '..', 'src/app/config/content.config.ts'));

const ROOT = path.resolve(__dirname, '..', '..');
const T = (p) => 'file://' + path.join(__dirname, p);
const I = (p) => 'file://' + path.join(__dirname, 'img', p);
const F = (p) => 'file://' + path.join(ROOT, 'node_modules', p);
const PLAN = (p) => fs.readFileSync(path.join(ROOT, 'src/assets/images/plans', p), 'utf8');
/** A plan sheet placed as live vector art. Ids are made unique per page, so two sheets can share one document. */
let uid = 0;
const svg = (f) => { const k = 'p' + (++uid) + '_'; return PLAN(f).replace(/ id="([^"]+)"/g, ` id="${k}$1"`).replace(/href="#([^"]+)"/g, `href="#${k}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${k}$1)`).replace(/ width="[\d.]+" height="[\d.]+"/, ''); };

const PHONE = '+91 81140 80609', PHONE_E = '+918114080609';   // the one public number (also WhatsApp); owner, 22 Nov 2026
const EMAIL = 'leasing@shrineva.in', SITE = 'https://shrineva.in', SITE_SHOW = 'shrineva.in';
const WA = 'https://wa.me/918114080609?text=' + encodeURIComponent('Hi, I would like to know more about commercial space at SHRINEVA, Bada Lalpur');
const MAP = 'https://www.google.com/maps/search/?api=1&query=25.383306,82.978028';
const ADDRESS = 'Plot D-15, Lalpur Housing Scheme, Bada Lalpur, Varanasi 221003';

const css = `
@font-face{font-family:'Instrument Serif';src:url('${F('@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2')}');font-style:normal}
@font-face{font-family:'Instrument Serif';src:url('${F('@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2')}');font-style:italic}
@font-face{font-family:'Manrope';src:url('${F('@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2')}');font-weight:200 800}
@page{size:210mm 297mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
:root{--ink:#14110e;--paper:#f3eee3;--paper2:#e8e0d0;--line:rgba(20,17,14,.18);--soft:rgba(20,17,14,.72);--brass:#8a6420;--gold:#e8cf96;--brick:#8f4f38}
html,body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:'Manrope',system-ui,sans-serif;color:var(--ink);font-size:9.6pt;line-height:1.5}
a{color:inherit;text-decoration:none}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;background:var(--paper);break-after:page;display:flex;flex-direction:column}
.pg:last-child{break-after:auto}
h1,h2,h3,.s{font-family:'Instrument Serif',Georgia,serif;font-weight:400;letter-spacing:-.01em}
h2{font-size:32pt;line-height:1.02}h2 em{font-style:italic;color:var(--brass)}
h3{font-size:15pt;line-height:1.1}
.in{padding:0 15mm}
.p{font-size:10pt;line-height:1.55;color:var(--soft);max-width:128mm}
.cap{font-size:8.2pt;line-height:1.4;color:var(--soft)}.cap b{display:block;color:var(--ink);font-size:9.4pt;font-weight:700}
figure{position:relative}figure img{display:block;width:100%;height:100%;object-fit:cover}
.foot{position:absolute;left:15mm;right:15mm;bottom:8mm;display:flex;justify-content:space-between;align-items:center;border-top:.25mm solid var(--line);padding-top:2.6mm;font-size:7.8pt;color:var(--soft)}
.foot img{height:4.6mm;display:block}
.num{font-family:'Instrument Serif',serif;font-size:20pt;line-height:1}
.note{font-size:7.4pt;line-height:1.45;color:var(--soft)}
.facts{display:grid;grid-template-columns:repeat(5,1fr);border-top:.3mm solid var(--ink)}
.facts div{padding:3.4mm 2.4mm 3mm 0}.facts div+div{padding-left:3.4mm;border-left:.25mm solid var(--line)}
.facts b{display:block;font-size:8.6pt;font-weight:700;margin-top:1.4mm;line-height:1.25}.facts span{display:block;font-size:7.6pt;color:var(--soft);line-height:1.3}

/* cover */
.c1{background:#0c1a30;color:#fff7e8}
.c1 .shot{position:absolute;left:0;right:0;top:0;height:254mm}.c1 .shot img{object-position:50% 78%}
.c1 .shot::after{content:'';position:absolute;left:0;right:0;bottom:0;height:46mm;background:linear-gradient(to bottom,rgba(12,16,26,0),#0f1119)}
.c1 .logo{position:absolute;left:15mm;top:14mm;height:19mm}.c1 .logo img{height:100%;width:auto;filter:brightness(0) invert(.97) sepia(.12)}
.c1 .ttl{position:absolute;left:15mm;right:15mm;bottom:47mm}
.c1 h1{font-size:44pt;line-height:.98;max-width:150mm}
.c1 .low{position:absolute;left:0;right:0;bottom:0;height:43mm;background:#0f1119;padding:0 15mm;display:grid;grid-template-columns:1.25fr 1fr;gap:10mm;align-items:start}
.c1 .low p{font-size:10.4pt;line-height:1.5;color:rgba(255,247,232,.84)}.c1 .low b{color:#fff7e8;font-weight:700}
.c1 .low .r a{display:block;font-weight:700;font-size:11pt;line-height:1.6}.c1 .tag{position:absolute;right:15mm;top:16mm;font-size:8pt;color:rgba(255,247,232,.8)}

/* picture grids */
.g2{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.lvl{display:grid;grid-template-columns:104mm 1fr;gap:9mm;align-items:start}
.lv{border-top:.25mm solid var(--line);padding:3mm 0 3.1mm;display:grid;grid-template-columns:11mm 1fr;gap:2mm}
.lv:first-child{border-top:.3mm solid var(--ink)}
.lv .n{font-family:'Instrument Serif',serif;font-size:21pt;line-height:.9;color:var(--brass)}
.lv b{display:block;font-size:10.4pt;line-height:1.25}.lv span{display:block;font-size:8.6pt;line-height:1.38;color:var(--soft)}
.lv i{font-style:normal;font-weight:700;font-size:7.8pt;color:#1e6c44}

/* plans */
.pls{display:grid;grid-template-columns:1fr 1fr;gap:6mm;align-items:start}
.sh{background:#fbf8f1;border:.25mm solid var(--line);border-radius:2.5mm;overflow:hidden}
.sh .tb{display:flex;justify-content:space-between;align-items:baseline;padding:2.6mm 4mm;background:var(--paper2)}.sh .tb span{font-size:7.8pt;color:var(--soft)}
.sh .im{height:174mm;display:grid;place-items:center;padding:2mm}.sh .im svg{display:block;max-width:100%;max-height:170mm;width:auto;height:170mm}
.st3{display:grid;grid-template-columns:1.2fr 1fr;border-top:.25mm solid var(--line)}.st3 div{padding:2.6mm 4mm 2.8mm}.st3 div+div{border-left:.25mm solid var(--line)}.st3 small{display:block;font-size:7.8pt;color:var(--soft)}

/* progress */
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm}
.st{position:relative;padding-top:6.4mm}.st::before{content:'';position:absolute;left:0;right:-4mm;top:2mm;border-top:.45mm dashed rgba(20,17,14,.3)}.st:last-child::before{display:none}
.st .dot{position:absolute;left:0;top:0;width:4.2mm;height:4.2mm;border-radius:50%;border:.5mm solid rgba(20,17,14,.4);background:var(--paper)}
.st.done::before{border-top:.45mm solid #1e6c44}.st.done .dot{background:#1e6c44;border-color:#1e6c44}.st.act .dot{background:#e2b75e;border-color:var(--brass)}.st.tgt .dot{background:var(--ink);border-color:var(--ink)}
.st .k{display:block;font-size:8pt;font-weight:700;color:var(--soft)}.st.done .k{color:#1e6c44}.st.act .k{color:var(--brass)}.st.tgt .k{color:var(--ink)}
.st b{display:block;font-size:9.6pt;line-height:1.25;margin-top:.6mm}.st small{display:block;font-size:8.2pt;line-height:1.35;color:var(--soft);margin-top:.6mm}
.pic{position:relative;border-radius:2mm;overflow:hidden}.pic img{display:block;width:100%;height:auto}.pic span{position:absolute;left:2.4mm;bottom:2.4mm;background:rgba(255,255,255,.93);padding:.9mm 2.6mm;border-radius:4mm;font-size:7.8pt;font-weight:600;color:var(--ink)}

/* location */
.mapw{position:relative;border-radius:2.5mm;overflow:hidden}.mapw img{display:block;width:100%}
.mapw a{position:absolute;left:3.4mm;top:3.4mm;background:var(--ink);color:#fff7e8;border-radius:7mm;padding:1.6mm 4mm;font-weight:700;font-size:8.6pt}.mapw span{position:absolute;left:52mm;top:3.4mm;background:rgba(255,255,255,.93);border-radius:7mm;padding:1.6mm 3.4mm;font-size:8pt;color:var(--soft)}
.near{display:grid;grid-template-columns:repeat(5,1fr);border-bottom:.25mm solid var(--line)}.near div{padding:3mm 2mm 3mm 0}.near div+div{padding-left:3mm;border-left:.25mm solid var(--line)}
.near b{display:block;font-size:8.4pt;line-height:1.25;margin-top:1mm}.near small{display:block;font-size:7.6pt;line-height:1.3;color:var(--soft)}
.tbl{display:grid;grid-template-columns:1fr 1fr;column-gap:9mm}.tbl .r{display:grid;grid-template-columns:31mm 1fr;gap:3mm;padding:1.65mm 0;border-bottom:.2mm solid var(--line);align-items:baseline}
.tbl .k{font-size:8pt;color:var(--soft)}.tbl .v{font-weight:700;font-size:9pt;line-height:1.3}.tbl small{font-weight:500;color:var(--soft);font-size:8pt}
.cta{background:#14110e;color:#fff7e8;border-radius:3mm;display:grid;grid-template-columns:1fr 27mm 27mm;gap:6mm;padding:5mm 7mm;align-items:center}
.cta h3{font-size:20pt}.cta a.l{display:block;font-weight:700;font-size:10pt;line-height:1.6}.cta a.l span{display:inline-block;width:24mm;font-weight:500;color:var(--gold);font-size:8.6pt}
.qr img{width:25mm;height:25mm;background:#fff;padding:1.4mm;border-radius:1.6mm;display:block;margin:0 auto}.qr p{font-size:7.6pt;text-align:center;margin-top:1.4mm;color:rgba(255,247,232,.82)}

/* plan set */
.ps{display:grid;grid-template-columns:116mm 1fr;gap:9mm;align-items:start}.ps .sh .im{height:209mm}.ps .sh .im svg{height:205mm;max-height:205mm}
.ps dl div{padding:2mm 0;border-top:.2mm solid var(--line)}.ps dt{font-size:8pt;color:var(--soft)}.ps dd{font-weight:700;font-size:9.2pt;line-height:1.35}
.ps ul{list-style:none;display:grid;gap:1.5mm;font-size:8.2pt;margin-top:4mm}.ps li{display:flex;gap:2.6mm;align-items:center}.sw{width:4.4mm;height:3.2mm;border-radius:.5mm;flex:none}
.hd{display:flex;justify-content:space-between;align-items:center;padding:12mm 15mm 0}.hd .lk{display:flex;align-items:center;gap:3mm}.hd .lk .m{height:11mm}.hd .lk .w{height:7.4mm}.hd span{font-size:8.4pt;color:var(--soft)}
`;
const foot = (n, t = 'Plot D-15, Bada Lalpur, Varanasi') => `<div class="foot"><img src="${I('logo.png')}" alt="SHRINEVA"><span>${t}</span><span><a href="mailto:${EMAIL}">${EMAIL}</a> &nbsp; <a href="tel:${PHONE_E}">${PHONE}</a> &nbsp; ${n}</span></div>`;
const hd = (t) => `<div class="hd"><div class="lk"><img class="m" src="${I('mark.png')}" alt=""><img class="w" src="${I('logo.png')}" alt="SHRINEVA"></div><span>${t}</span></div>`;
const FACTS = [['50 ft', 'Road frontage', 'About, facing north'], ['24 m', 'Wide road', '80 ft'], ['12+', 'Covered parking', 'Cars, at ground level'], ['10', 'Passenger lift', 'Serves every level'], ['≈ 3,500', 'Sq ft per floor', 'Gross, Floors 1 to 3']];
const facts = `<div class="facts">${FACTS.map((f) => `<div><div class="num">${f[0]}</div><b>${f[1]}</b><span>${f[2]}</span></div>`).join('')}</div>`;
const fig = (f, h, alt, st = '') => `<figure style="height:${h}mm;${st}"><img src="${I(f)}" alt="${alt}"></figure>`;
const stageCls = (s) => (s === 'done' ? 'done' : s === 'active' ? 'act' : s === 'target' ? 'tgt' : '');
const NEAR = [['≈ 50 m', 'Apollo Hospital (upcoming)', 'Opposite, under construction, not yet operational'], ['≈ 100 m', 'NIFT Varanasi campus', 'Near the plot'], ['≈ 330 m', 'Varanasi Trade Centre', 'Along the road'], ['≈ 1 km', 'Ring Road (NH 135B)', 'By road'], ['Nearby', 'Vardhan Hospital, Lalpur', 'Opposite the Trade Centre']];
const SPEC = [
  ['Project', 'SHRINEVA, Bada Lalpur, Varanasi'], ['Plot area', '≈ 525 sq m <small>(≈ 5,650 sq ft)</small>'], ['Road', '24 m wide, north-facing'], ['Frontage', '≈ 50 ft'],
  ['For lease', 'Floors 1, 2 and 3'], ['Gross floor area', '≈ 3,500 sq ft <small>each</small>'], ['Carpet floor area', '≈ 3,100 sq ft <small>each</small>'],
  ['Floor to floor', 'Ground ≈ 9′-6″ · Floors ≈ 11′-6″'], ['Parking', '12+ cars, covered, ground level'], ['Lift', '10-passenger, serves every level'], ['Fire exit', 'On every level'],
  ['Setbacks', 'Front 15′-8″ · Rear 15′-4½″ · East 8′-11½″ · West 5′-0″'], ['Status', 'Under construction'], ['Target completion', `${PROJECT_STATUS.completion.value}, subject to approvals`],
];
const tbl = (rows) => { const m = Math.ceil(rows.length / 2); const col = (r) => `<div>${r.map((x) => `<div class="r"><span class="k">${x[0]}</span><span class="v">${x[1]}</span></div>`).join('')}</div>`; return `<div class="tbl">${col(rows.slice(0, m))}${col(rows.slice(m))}</div>`; };
const LEV = [
  ['4', 'Fourth floor and roof', 'Planned, shown as structure. The lift, the stairs and the column grid go on from the floors below.', ''],
  ['3', 'Third floor', '≈ 3,500 sq ft gross, ≈ 3,100 sq ft carpet. One open floor plate.', 'To lease'],
  ['2', 'Second floor', 'The same open floor plate.', 'To lease'],
  ['1', 'First floor', 'The same open floor plate, directly above the entrance.', 'To lease'],
  ['G', 'Ground level', 'Covered parking for 12+ cars, the walking entrance, the lift lobby and the stairs.', ''],
];

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SHRINEVA: commercial space for lease, Bada Lalpur, Varanasi</title><style>${css}</style></head><body>

<section class="pg c1">
  <figure class="shot"><img src="${I('cover.jpg')}" alt="Indicative 3D render of the SHRINEVA building in the evening"></figure>
  <div class="logo"><img src="${I('logo.png')}" alt="SHRINEVA"></div><span class="tag">Indicative 3D render</span>
  <div class="ttl"><h1>Commercial space for lease in Bada Lalpur, Varanasi</h1></div>
  <div class="low"><p>Three open floors of about 3,500 sq ft on a <b>24 m wide road</b>, opposite the <b>upcoming Apollo Hospital</b> and about 100 m from <b>NIFT Varanasi</b>. Whole floors, part of a floor, or more than one.</p>
    <div class="r"><a href="tel:${PHONE_E}">${PHONE}</a><a href="mailto:${EMAIL}">${EMAIL}</a><a href="${SITE}">${SITE_SHOW}</a></div></div>
</section>

<section class="pg">
  ${fig('front-day.jpg', 131, 'Indicative 3D render of the front from the road')}
  <div class="in" style="margin-top:9mm"><h2>Brick, glass and bronze <em>on the main road.</em></h2>
    <p class="p" style="margin-top:3.4mm">A brick tower carries the name. Beside it three floors of glass open to the road, and a bronze corner closes the front. The long west side repeats the brick between tall glass bays.</p></div>
  <div class="in" style="margin-top:7mm">${facts}</div>
  <div class="in g2" style="margin-top:5mm"><div>${fig('front-evening.jpg', 50, 'The front in the evening')}<p class="cap" style="margin-top:1.8mm"><b>In the evening</b>The floors light the front from inside.</p></div><div>${fig('west-side.jpg', 50, 'The west side')}<p class="cap" style="margin-top:1.8mm"><b>The west side</b>Brick piers and glass bays above a 6 ft wall.</p></div></div>
  ${foot(2)}
</section>

<section class="pg">
  ${fig('street-wall.jpg', 122, 'The street wall and the gate')}
  <div class="in" style="margin-top:9mm"><h2>A street wall that <em>opens up.</em></h2>
    <p class="p" style="margin-top:3.4mm">Solid brick at the foot, then single bricks with more and more air between them. The metal gate repeats the pattern, a glass guard room stands beside it, and people walk in under round bronze bars.</p></div>
  <div class="in g2" style="margin-top:7mm"><div>${fig('walking-entrance.jpg', 84, 'The walking entrance')}<p class="cap" style="margin-top:1.8mm"><b>The walking entrance</b>Its own way in, apart from the cars. A blue inlay in the stone floor leads to the lift.</p></div><div>${fig('east-walk.jpg', 84, 'The covered east walk')}<p class="cap" style="margin-top:1.8mm"><b>The east walk</b>Covered, planted and lit, straight to the lift lobby.</p></div></div>
  ${foot(3)}
</section>

<section class="pg">
  ${fig('lift-lobby.jpg', 118, 'The lift lobby')}
  <div class="in" style="margin-top:9mm"><h2>One lobby, <em>every floor.</em></h2>
    <p class="p" style="margin-top:3.4mm">The lift and two wide flights of stairs start in a glass lobby on the ground level. Every level has a fire exit. Cars park under the building, behind the gate.</p></div>
  <div class="in g2" style="margin-top:7mm"><div>${fig('stairs.jpg', 90, 'The stairs')}<p class="cap" style="margin-top:1.8mm"><b>The stairs</b>Flights 5 ft 3 in wide. A brick veil with glass behind it brings daylight in.</p></div><div>${fig('parking.jpg', 90, 'Covered parking')}<p class="cap" style="margin-top:1.8mm"><b>The ground level</b>Covered parking for 12+ cars.</p></div></div>
  ${foot(4)}
</section>

<section class="pg">
  <div class="in" style="margin-top:15mm"><h2>The building, <em>floor by floor.</em></h2></div>
  <div class="in lvl" style="margin-top:7mm">
    <figure style="height:113mm;border-radius:2.5mm;overflow:hidden"><img src="${I('level-all.jpg')}" alt="The whole building from above"></figure>
    <div>${LEV.map((l) => `<div class="lv"><div class="n">${l[0]}</div><div><b>${l[1]}${l[3] ? ` &nbsp;<i>${l[3]}</i>` : ''}</b><span>${l[2]}</span></div></div>`).join('')}</div>
  </div>
  <div class="in g2" style="margin-top:6mm;grid-template-columns:82mm 1fr"><div>${fig('level-f1.jpg', 89, 'The first floor, opened')}<p class="cap" style="margin-top:1.8mm"><b>A floor, opened</b>Glass front on the road, lift and stairs on the east side.</p></div><div>${fig('open-floor.jpg', 89, 'An open floor')}<p class="cap" style="margin-top:1.8mm"><b>As it is offered</b>An open shell with a glass front. Layout and finishes are agreed with each tenant.</p></div></div>
  ${foot(5)}
</section>

<section class="pg">
  <div class="in" style="margin-top:15mm"><h2>Floor plans</h2><p class="p" style="margin-top:2.6mm">With the architect’s dimensions. North, the road side, is at the top. Floors 1, 2 and 3 are identical.</p></div>
  <div class="in pls" style="margin-top:6mm">
    <div class="sh"><div class="tb"><h3>Ground level</h3><span>Parking and entries</span></div><div class="im">${svg('plan-ground.svg')}</div><div class="st3"><div><div class="num" style="font-size:16pt">≈ 3,000 sq ft</div><small>Covered, about 279 sq m</small></div><div><div class="num" style="font-size:16pt">≈ 9′-6″</div><small>Floor to floor</small></div></div></div>
    <div class="sh"><div class="tb"><h3>Floors 1 to 3</h3><span>Each floor</span></div><div class="im">${svg('plan-typical.svg')}</div><div class="st3"><div><div class="num" style="font-size:16pt">≈ 3,500 sq ft</div><small>Gross, ≈ 3,100 sq ft carpet</small></div><div><div class="num" style="font-size:16pt">≈ 11′-6″</div><small>Floor to floor</small></div></div></div>
  </div>
  <p class="in note" style="margin-top:4mm">Areas are approximate and subject to final measurement. The full plan set is on ${SITE_SHOW}/floor-plans.</p>
  ${foot(6)}
</section>

<section class="pg">
  <div class="in" style="margin-top:15mm"><h2>Where the building <em>stands today.</em></h2>
    <p class="p" style="margin-top:2.6mm;max-width:none">${PROJECT_STATUS.lead}</p></div>
  <div class="in steps" style="margin-top:6mm">${PROJECT_STATUS.stages.map((s) => `<div class="st ${stageCls(s.state)}"><span class="dot"></span><span class="k">${s.label}</span><b>${s.title}</b><small>${s.text}</small></div>`).join('')}</div>
  <div class="in" style="margin-top:6mm;display:grid;grid-template-columns:88.5fr 86.5fr;gap:3mm;align-items:start">
    <div class="pic"><img src="${I('site-front-day.jpg')}" alt="The building from the road"><span>From the road</span></div>
    <div style="display:grid;gap:3mm"><div class="pic"><img src="${I('site-upper-floor-south.jpg')}" alt="An upper floor looking south"><span>Upper floor, looking south</span></div><div class="pic"><img src="${I('site-upper-floor-north.jpg')}" alt="The same floor looking north"><span>Upper floor, looking north</span></div></div>
  </div>
  <div class="in" style="margin-top:3mm;display:grid;grid-template-columns:1.6fr 1.915fr;gap:3mm"><div class="pic"><img src="${I('site-apollo-side.jpg')}" alt="Towards the upcoming Apollo Hospital"><span>Towards the upcoming Apollo Hospital</span></div><div class="pic"><img src="${I('site-nift-side.jpg')}" alt="Towards NIFT"><span>Towards NIFT Varanasi</span></div></div>
  <p class="in note" style="margin-top:3.4mm">Site photographs, ${PROJECT_STATUS.photosTaken}. Status as of ${PROJECT_STATUS.updated}. Dates are targets and may change. ${PROJECT_STATUS.changes.text}</p>
  ${foot(7)}
</section>

<section class="pg">
  <div class="in" style="margin-top:13mm"><h2>${'Plot D-15, <em>Bada Lalpur.</em>'}</h2></div>
  <div class="in" style="margin-top:5mm"><div class="mapw"><img src="${I('location-map.jpg')}" alt="Location map"><a href="${MAP}">Open in Google Maps</a><span>Not to scale</span></div></div>
  <div class="in"><div class="near">${NEAR.map((n) => `<div><div class="num" style="font-size:15pt;color:var(--brass)">${n[0]}</div><b>${n[1]}</b><small>${n[2]}</small></div>`).join('')}</div></div>
  <div class="in" style="margin-top:4mm">${tbl(SPEC)}</div>
  <div class="in" style="margin-top:5mm"><div class="cta"><div><h3>Come and see it.</h3><div style="margin-top:1.6mm"><a class="l" href="tel:${PHONE_E}"><span>Call</span>${PHONE}</a><a class="l" href="${WA}"><span>WhatsApp</span>${PHONE}</a><a class="l" href="mailto:${EMAIL}"><span>Email</span>${EMAIL}</a><a class="l" href="${SITE}"><span>Website</span>${SITE_SHOW}</a></div></div>
    <a class="qr" href="${MAP}"><img src="${T('qr-map.png')}" alt="QR code for the map"><p>Directions</p></a><a class="qr" href="${WA}"><img src="${T('qr-whatsapp.png')}" alt="QR code for WhatsApp"><p>WhatsApp</p></a></div></div>
  <p class="in note" style="margin-top:3mm">${ADDRESS}. Areas are approximate and subject to final measurement. Renders, plans and the map are indicative. The Apollo Hospital is upcoming and under construction. Use of a floor is subject to suitability and approvals. Nothing here is an offer.</p>
  ${foot(8)}
</section>
</body></html>`;

/* ── Plan set ───────────────────────────────────────────────────────────────────────────────────── */
const sw = (c, t, b = '') => `<li><span class="sw" style="background:${c};${b}"></span>${t}</li>`;
const pfoot = (n) => foot(`${n} / 4`, 'Floor plan set');
const planPage = (n, title, tag, file, big, sub, f, legend) => `<section class="pg">${hd('Floor plan set')}
  <div class="in" style="margin-top:6mm"><h2 style="font-size:28pt">${title}</h2></div>
  <div class="in ps" style="margin-top:4.5mm"><div class="sh"><div class="tb"><h3>${tag}</h3><span>North, the road side, at the top</span></div><div class="im">${svg(file)}</div></div>
    <div><div class="num" style="font-size:26pt">${big}</div><p class="cap" style="margin:1.4mm 0 4mm">${sub}</p><dl>${f.map((x) => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl><ul>${legend.join('')}</ul></div></div>
  <p class="in note" style="position:absolute;left:0;right:0;bottom:17mm">Drawn from the architect’s dimensions of 27.04.26. Areas are approximate and subject to final measurement. Not for construction.</p>${pfoot(n)}</section>`;
const COL = sw('#1c1914', 'Column'), CORE = sw('#fcfbf6', 'Lift and stair core', 'border:.2mm solid #6f6a5e');
const planHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SHRINEVA floor plan set, Bada Lalpur, Varanasi</title><style>${css}</style></head><body>
${planPage(1, 'Ground level', 'Ground level', 'plan-ground.svg', '≈ 3,000 sq ft', 'Covered level, about 279 sq m', [['Use', 'Covered parking for 12+ cars, entries, lift lobby'], ['Structure', '35′-6″ × 84′-6″'], ['Floor to floor', 'About 9′-6″'], ['Entries', 'West and east, to the lift lobby'], ['Fire exit', 'Marked on the plan']], [COL, CORE, sw('#2f6b4f', 'Fire exit and entries'), sw('#dbd2b3', 'Setback, open')])}
${planPage(2, 'Floors 1, 2 and 3', 'Typical floor', 'plan-typical.svg', '≈ 3,500 sq ft', 'Gross on each floor, ≈ 3,100 sq ft carpet', [['Floors', '1, 2 and 3 are identical'], ['Outline', '40′-6″ × 94′-6″, with 5 ft towards the road and 5 ft at the rear'], ['Floor to floor', 'About 11′-6″'], ['Beside the core', '23′-4½″ clear'], ['Fire exit', 'At the rear, on every floor'], ['Condition', 'Open shell, fitted out by the tenant']], [COL, CORE, sw('#dbe6e0', 'Glass front', 'border:.2mm solid #8fb4ac'), sw('#e5ce9c', 'Projection of the floor'), sw('#2f6b4f', 'Fire exit')])}
${planPage(3, 'Fourth floor, planned structure', 'Fourth floor', 'plan-structure.svg', 'Planned', 'Shown with the building as a whole. The floors on offer are Floors 1 to 3.', [['Road side', 'Open to the sky'], ['Behind', 'Covered structure, roof slab above'], ['Columns', 'Same grid as the floors below'], ['Lift and stairs', 'Same core as below']], [COL, CORE, sw('#f3ead2', 'Open to the sky', 'border:.2mm solid #b9ad8c'), sw('#e4ddca', 'Covered structure', 'border:.2mm solid #a39d90')])}
<section class="pg">${hd('Floor plan set')}
  <div class="in" style="margin-top:6mm"><h2 style="font-size:28pt">Site plan and specification</h2></div>
  <div class="in ps" style="margin-top:4.5mm;grid-template-columns:100mm 1fr"><div class="sh"><div class="tb"><h3>Site plan</h3><span>Plot D-15</span></div><div class="im" style="height:140mm">${fs.existsSync(path.join(__dirname, 'site-plan.svg')) ? fs.readFileSync(path.join(__dirname, 'site-plan.svg'), 'utf8').replace('<svg ', '<svg style="height:137mm;width:auto" ') : ''}</div></div>
    <div><div class="num" style="font-size:26pt">525 sq m</div><p class="cap" style="margin:1.4mm 0 4mm">Plot, about 5,650 sq ft, 49′-5½″ × 115′-6½″</p><dl>${[['Road', '24 m (80 ft) wide, to the north'], ['Setback, front', '15′-8″'], ['Setback, rear', '15′-4½″'], ['Setback, east', '8′-11½″'], ['Setback, west', '5′-0″'], ['Ground structure', '35′-6″ × 84′-6″'], ['Floors 1 to 3', '40′-6″ × 94′-6″']].map((x) => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl></div></div>
  <div class="in" style="margin-top:6mm">${tbl([...SPEC.slice(4, 11), ['Staircase', '1 staircase, 5′-3″ flights'], ['Front', 'Glass front facing the road'], ['Condition', 'Open shell, fitted out by the tenant'], ...SPEC.slice(12)])}</div>
  <p class="in note" style="position:absolute;left:0;right:0;bottom:17mm">The road width and the neighbours are not drawn to scale. The Apollo Hospital is upcoming and under construction. Not for construction.</p>${pfoot(4)}</section>
</body></html>`;

(async () => {
  execFileSync('python3', [path.join(__dirname, 'prep-images.py')], { stdio: 'inherit' });
  if (!fs.existsSync(path.join(__dirname, 'img', 'location-map.jpg'))) execFileSync('python3', [path.join(__dirname, 'fix-map.py')], { stdio: 'inherit' });
  const { chromium } = require('/opt/npm-tools/node_modules/playwright');
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  let bad = 0;
  const render = async (doc, name, pdf) => {
    const file = path.join(require('os').tmpdir(), name); fs.writeFileSync(file, doc);
    const page = await browser.newPage(); await page.goto('file://' + file, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
    // nothing may run into the footer or out of the page, and every picture must be there
    const faults = await page.evaluate(() => { const o = []; document.querySelectorAll('.pg').forEach((p, i) => { const r = p.getBoundingClientRect(), f = p.querySelector('.foot'); const lim = f ? f.getBoundingClientRect().top : r.bottom; p.querySelectorAll('*').forEach((e) => { if (f && f.contains(e)) return; const q = e.getBoundingClientRect(); if (q.width && q.height && !e.closest('svg') && !e.closest('.shot') && (q.bottom > lim + 1 || q.right > r.right + 1)) o.push(`page ${i + 1}: ${e.tagName}.${e.className} ends ${Math.round(q.bottom - lim)} px below the limit`); }); }); document.querySelectorAll('img').forEach((m) => { if (!m.naturalWidth) o.push('missing ' + m.src); }); return o.slice(0, 12); });
    if (faults.length) { bad++; console.log(name, 'PROBLEMS\n  ' + faults.join('\n  ')); }
    await page.pdf({ path: pdf, width: '210mm', height: '297mm', printBackground: true, preferCSSPageSize: true }); await page.close();
    console.log('wrote', path.relative(ROOT, pdf), (fs.statSync(pdf).size / 1048576).toFixed(2) + ' MB');
  };
  const pdf = path.join(ROOT, 'src/assets/shrineva-brochure.pdf');
  await render(html, 'shrineva-brochure.html', pdf);
  await render(planHtml, 'shrineva-plans.html', path.join(ROOT, 'src/assets/shrineva-floor-plans.pdf'));
  await browser.close();
  const cover = path.join(ROOT, 'src/assets/images/brochure-front.webp'), tmp = path.join(require('os').tmpdir(), 'sv-cover');
  execFileSync('pdftoppm', ['-f', '1', '-l', '1', '-r', '110', '-png', '-singlefile', pdf, tmp]);
  execFileSync('python3', ['-c', `from PIL import Image; im=Image.open(r'${tmp}.png').convert('RGB'); print('cover', im.size); im.save(r'${cover}','WEBP',quality=82)`], { stdio: 'inherit' });
  process.exit(bad ? 1 : 0);
})();
