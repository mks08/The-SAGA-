/** Saves the site plan drawing of the website (components/site-plan) as tools/brochure/site-plan.svg for the plan set.
 *  node tools/brochure/site-plan.js http://127.0.0.1:8102   (any running copy of the site) */
const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const fs = require('fs'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ reducedMotion: 'reduce' }); await p.goto((process.argv[2] || 'http://127.0.0.1:4200') + '/floor-plans'); await p.waitForTimeout(1200);
  const s = await p.evaluate(() => { const e = document.querySelector('app-site-plan svg').cloneNode(true); e.querySelectorAll('*').forEach((n) => [...n.attributes].forEach((a) => /^(_ng|ng-)/.test(a.name) && n.removeAttribute(a.name))); [...e.attributes].forEach((a) => /^(_ng|ng-|class|role|aria)/.test(a.name) && e.removeAttribute(a.name)); e.setAttribute('font-family', 'Manrope, sans-serif'); e.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); return e.outerHTML.replace(/<!--.*?-->/g, ''); });
  fs.writeFileSync(path.join(__dirname, 'site-plan.svg'), s); console.log('site-plan.svg', s.length); await b.close(); })();
