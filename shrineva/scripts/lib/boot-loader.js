/**
 * Deferred start of the Angular app (used by scripts/prerender.js).
 *
 * Every page is already complete HTML: text, images, links, plans and structured data are all in the file, and the CSS animations
 * (the opening, hero entrance) run without the app. The JavaScript only adds behaviour (menus, forms, the 3D view, the chat). So the
 * app bundle is not loaded while the page is first being painted; it is fetched quietly once the page has loaded and painted, and starts:
 *
 *   - on the visitor's first touch, scroll, key press or real mouse movement (so it is usually ready before they tap anything), or
 *   - after 4 seconds on a page nobody has touched, or
 *   - right after the first paint when the address names a part of the page (/floor-plans#ground), because the app then has to choose that part.
 *
 * Nothing is lost in between: a button pressed before the app is ready is pressed again as soon as it is (the first one only),
 * and text typed into a field before then is put back. Links never need the app: they are normal links and open the next
 * pre-rendered page. If the visitor has Data Saver on or a 2G connection the bundle is not fetched ahead of time.
 *
 * The app calls window.__svReady() once it has started (src/main.ts). <html data-app="loading|ready"> shows the state.
 */
function bootLoader(files) {
  const src = `(function (w, d) {
  var files = ${JSON.stringify(files)};
  var state = 0, wanted = 0, pressed = null, typed = [];
  var kinds = ['pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll', 'focusin'];
  var opt = { capture: true, passive: true };
  var mx = null, my = 0;

  function start() {
    if (state) return;
    state = 1;
    d.documentElement.setAttribute('data-app', 'loading');
    for (var i = 0; i < kinds.length; i++) w.removeEventListener(kinds[i], touched, opt);
    w.removeEventListener('mousemove', moved, opt);
    for (var j = 0; j < files.length; j++) {
      var s = d.createElement('script');
      s.type = 'module'; s.src = files[j]; s.async = false;
      d.body.appendChild(s);
    }
  }
  // Only the visitor's own actions count (a script-made event never starts the app).
  // While the opening runs (index.html) a scroll or a moving mouse only leaves a note: the app starts when the opening is over, so nothing
  // competes with the animation. A press starts it at once.
  function touched(e) {
    if (e && e.isTrusted === false) return;
    if (w.__svOpen && !(e && (e.type === 'click' || e.type === 'keydown'))) { wanted = 1; return; }
    if (d.readyState === 'complete') start(); else wanted = 1;
  }
  w.__svOpened = function () { if (wanted && d.readyState === 'complete') start(); };
  // When a page appears under a resting mouse the browser reports the pointer's position once, without any movement. That
  // first report only marks where the pointer rests; the app starts when the pointer actually moves away from it.
  function moved(e) {
    if (mx === null) { mx = e.clientX; my = e.clientY; return; }
    if (Math.abs(e.clientX - mx) + Math.abs(e.clientY - my) > 3) touched(e);
  }
  for (var i = 0; i < kinds.length; i++) w.addEventListener(kinds[i], touched, opt);
  w.addEventListener('mousemove', moved, opt);

  d.addEventListener('click', function (e) {
    if (state === 2) return;
    var t = e.target && e.target.closest ? e.target.closest('button, [role="button"]') : null;
    if (e.isTrusted === false) return;
    if (t && !pressed) { pressed = t; t.setAttribute('aria-busy', 'true'); }
    touched(e);
  }, true);
  d.addEventListener('input', function (e) {
    var t = e.target;
    if (state !== 2 && t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) typed.push([t, t.type === 'checkbox' || t.type === 'radio' ? t.checked : t.value]);
  }, true);

  w.__svReady = function () {
    state = 2;
    d.documentElement.setAttribute('data-app', 'ready');
    try {
      var seen = [];
      for (var k = typed.length - 1; k >= 0; k--) {
        var el = typed[k][0];
        if (seen.indexOf(el) > -1 || !el.isConnected) continue;
        seen.push(el);
        if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked !== typed[k][1]) el.click(); }
        else if (el.value !== typed[k][1]) { el.value = typed[k][1]; el.dispatchEvent(new Event('input', { bubbles: true })); }
      }
    } catch (x) {}
    try { if (pressed) pressed.removeAttribute('aria-busy'); } catch (x) {}
    try { if (pressed && pressed.isConnected) pressed.click(); } catch (x) {}
  };

  // Nothing is requested before the page has loaded and painted (so the first paint never competes with the app), then the bundle is
  // fetched quietly (1.2 s later) and started (4 s later) unless a touch, scroll or key press has started it already.
  function ahead() {
    if ((wanted && !w.__svOpen) || w.location.hash.length > 1) return start();
    setTimeout(function () {
      var c = navigator.connection;
      if (state || (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || '')))) return;
      for (var i = 0; i < files.length; i++) {
        var l = d.createElement('link');
        l.rel = 'prefetch'; l.as = 'script'; l.href = files[i]; l.crossOrigin = 'anonymous';
        d.head.appendChild(l);
      }
    }, 1200);
    setTimeout(function () { if (w.__svOpen) wanted = 1; else start(); }, 4000);
  }
  var parts = 0;
  function part() { if (++parts === 2) ahead(); }
  if (d.readyState === 'complete') part(); else w.addEventListener('load', part, { once: true });
  try {
    new PerformanceObserver(function (list, obs) {
      var e = list.getEntriesByName('first-contentful-paint');
      if (e.length) { obs.disconnect(); part(); }
    }).observe({ type: 'paint', buffered: true });
  } catch (x) { part(); }
})(window, document);`;
  return src;
}

/**
 * Replaces the app's <script type="module"> tags in a rendered page by the loader above.
 * Throws if the page has no such tags (the build would otherwise ship a page that never becomes interactive).
 */
function deferApp(html) {
  const files = [];
  html = html.replace(/<script src="([^"]+\.js)" type="module"><\/script>/g, (_, src) => { files.push(src); return ''; });
  if (!files.some((f) => /^main\./.test(f))) throw new Error('deferApp: no main.*.js module script found in the page');
  return html.replace('</body>', `<script>${bootLoader(files)}</script>\n</body>`);
}

module.exports = { bootLoader, deferApp };
