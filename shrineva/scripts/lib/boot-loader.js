/**
 * Deferred start of the Angular app (used by scripts/prerender.js).
 *
 * Every page is already complete HTML: text, images, links, plans and structured data are all in the file, and the CSS animations
 * (the opening, hero entrance) run without the app. The JavaScript only adds behaviour (menus, forms, the 3D view, the chat). So the
 * app bundle is not loaded while the page is first being painted; it is fetched quietly once the page has loaded and painted, and starts:
 *
 *   - at once when the visitor presses a button, types, or moves into a field, and when a mouse starts to move,
 *   - at the first pause while the visitor scrolls (no scroll and no finger on the screen for 0.6 s): starting takes a slow phone about half a second, and in the
 *     middle of a scroll that would be felt as a hitch, above all in the scroll flow of the home page, which does not need the app,
 *   - after 7 seconds on a page nobody has touched, or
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
  var kinds = ['pointerdown', 'touchstart', 'touchend', 'touchcancel', 'keydown', 'wheel', 'scroll', 'focusin'];
  var opt = { capture: true, passive: true };
  var mx = null, my = 0, last = -1e4, held = 0, timer = 0;

  function start() {
    if (state) return;
    state = 1;
    clearTimeout(timer);
    d.documentElement.setAttribute('data-app', 'loading');
    for (var i = 0; i < kinds.length; i++) w.removeEventListener(kinds[i], touched, opt);
    w.removeEventListener('mousemove', moved, opt);
    for (var j = 0; j < files.length; j++) {
      var s = d.createElement('script');
      s.type = 'module'; s.src = files[j]; s.async = false;
      d.body.appendChild(s);
    }
  }
  // The first pause in the scrolling, in a moment when the browser has nothing else to do.
  function pause() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (state) return;
      if (held || w.__svOpen || d.readyState !== 'complete' || performance.now() - last < 580) return pause();
      if (w.requestIdleCallback) requestIdleCallback(function () { if (performance.now() - last < 500) pause(); else start(); }, { timeout: 1500 }); else start();
    }, 600);
  }
  w.__svStart = start;                                                             // for the page's assistant tools (src/scripts/agent.js)
  // Only the visitor's own actions count (a script-made event never starts the app).
  // While the opening runs (index.html) a moving mouse only leaves a note: the app starts when the opening is over, so nothing competes with the animation.
  // A press starts it at once. A finger on the screen or a scroll waits for the first pause.
  function touched(e) {
    if (e && e.isTrusted === false) return;
    var t = e ? e.type : '', scrolls = /^(wheel|scroll|touch)/.test(t) || (t === 'pointerdown' && e.pointerType !== 'mouse') || (t === 'keydown' && /^(Arrow|Page|Home|End| )/.test(e.key) && !/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName));
    if (scrolls) { last = performance.now(); if (/^touch/.test(t)) held = e.touches.length; return pause(); }
    if (w.__svOpen && t !== 'click' && t !== 'keydown') { wanted = 1; return; }
    if (d.readyState === 'complete') { if (t === 'mousemove' && performance.now() - last < 600) pause(); else start(); } else wanted = 1;
  }
  w.__svOpened = function () { if (wanted && d.readyState === 'complete') pause(); };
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
  // fetched quietly (1.2 s later) and started (7 s later) unless a touch, scroll or key press has started it already.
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
    setTimeout(function () { if (w.__svOpen) wanted = 1; else if (held || performance.now() - last < 600) pause(); else start(); }, 7000);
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
