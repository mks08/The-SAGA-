/**
 * The scroll flow of the home page, written into the page by scripts/prerender.js (it runs without the app, from the first touch).
 *
 *  1. Floors: on computers the building of the first screen turns and is seen from above, its floors come apart, and the first floor goes to its place in
 *     the floors section, with the plan and the figures beside it. On phones and tablets the same starts with the building already seen from above.
 *  2. Booklet: the floors join again, the building becomes the cover of the brochure, and the pages turn.
 *
 * Everything is tied to the scroll position: nothing is taken away from the visitor. The page keeps its own scrolling (position: sticky does the holding),
 * the parts only change transform and opacity, and work is done only while one of the two parts is on the screen. <html class="flow-on"> (set in
 * index.html) switches the tall layout on; without it, or with reduced motion, both parts are ordinary sections.
 * The pictures (tools/pictures/flow.py) are fetched after the opening, when the browser is idle, or at the first scroll.
 */
(function (w, d) {
  if (w.__svFlow) return;
  var r = d.documentElement, DIR = '/assets/images/flow/', FT = 0.819, R = 1000 / 1087, NF = 20;
  var A = null, B = null, raf = 0, last = 0, dirty = false, coarse = w.matchMedia('(pointer: coarse)').matches;
  var cl = function (x, a, b) { return x < a ? a : x > b ? b : x; }, P = function (t, a, b) { return cl((t - a) / (b - a), 0, 1); };
  var sm = function (x) { return x * x * (3 - 2 * x); }, io = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, out = function (x) { return 1 - Math.pow(1 - x, 3); }, L = function (a, b, t) { return a + (b - a) * t; };
  var on = function () { return r.classList.contains('flow-on'); };
  var show = function (e, o) { if (!e) return; o = o < 0.004 ? 0 : o > 0.996 ? 1 : o; if (e.__o !== o) { e.__o = o; e.style.opacity = o; e.style.visibility = o ? 'visible' : 'hidden'; } };
  var put = function (e, x, y, s) { e.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + s.toFixed(4) + ')'; };
  var box = function (e) { return e.getBoundingClientRect(); };
  var q = function (s, e) { return (e || d).querySelector(s); }, qa = function (s, e) { return Array.prototype.slice.call((e || d).querySelectorAll(s)); };
  var LIFT = [0, 15, 36, 57, 78];                                                  // feet each floor moves up when the building comes apart

  /** The five parts of the building (ground level, Floors 1 to 3, fourth floor and roof), at K pixels per foot around the point x, y. */
  function building(f, w0, x, y, K, lift, op) {
    for (var i = 0; i < 5; i++) {
      var h = 136 * K, s = h * R / w0; show(f[i], op[i]);
      if (op[i] > 0.003) put(f[i], x - h * R / 2, y - h / 2 - LIFT[i] * FT * K * lift[i], s);
    }
  }
  function fetchParts(f, wide) {
    f.forEach(function (e, n) {
      if (e.__src) return; e.__src = DIR + 'shrineva-floor-' + n + (wide ? '-1000' : '-720') + '.webp'; var i = new Image(), done = function () { e.style.backgroundImage = 'url(' + e.__src + ')'; };
      i.decoding = 'async'; i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).then(done, done); }; i.src = e.__src;
    });
  }

  // ---------------------------------------------------------------- 1. the floors
  function floors(root) {
    var fl = q('.fl', root), stick = q('.fl-stick', root), stage = q('.flow-stage', root), cam = q('.fl-cam', root), hero = q('.hero', root);
    if (!fl || !stick || !stage || !cam || !hero) return null;
    var f = qa('.fs-f', stage), lab = qa('.fs-lab', stage), lw = [], cv = q('.fs-turn', stage), cx = cv.getContext('2d'), fr = [], got = 0, drawn = -1, asked = false;
    var text = q('.hero-text', root), facts = q('.hero-facts', root), note = q('.hero-note', root), shade = q('.shade', root), paper = q('.flow-paper', root), head = q('.fl-head', root), sub = q('.fl-head p', root), tabs = q('.fl-tabs', root), rest = qa('.fl-open, .fl-info, .fl-plan', root), mark = q('#floors');
    var o = { p: 0, cur: -1, kind: 'floors' }, m = {};
    o.measure = function () {
      // what is hidden or shortened comes back first, then everything is read at once, then written: the page is laid out once, not six times
      stage.style.display = ''; lab.forEach(function (e) { if (e.classList.contains('is-tight')) e.classList.remove('is-tight'); });
      var y = w.scrollY, W = r.clientWidth, H = w.innerHeight, wide = w.matchMedia('(min-width: 1024px)').matches, top = box(root).top + y; m.wide = wide; m.side = w.innerWidth >= 768; m.on = on(); m.H = H; m.W = W;
      if (!m.on) { m.start = box(fl).top + y; m.len = 1; reset(); mark.style.top = Math.max(0, m.start - top) + 'px'; return; }
      var c = box(wide ? root : fl), s = box(wide ? q('.flow-pin', root) : stick), g = box(stage), k = box(cam), z = wide ? box(q('.scene', root)) : null, keys = box(tabs).bottom, nav = parseFloat(getComputedStyle(r).getPropertyValue('--nav-h')) || 72;
      lw = lab.map(function (e) { return e.offsetWidth; });
      m.start = c.top + y; m.len = Math.max(1, c.height - s.height); m.end = m.start + m.len; F.paper = wide ? m.start + m.len * 0.15 : 0;
      m.x = k.left - g.left + k.width / 2; m.y = k.top - g.top + k.height / 2; m.K1 = k.height / 136; m.w0 = k.width;
      var t0 = wide ? nav + 6 : keys - g.top + 8, b0 = H - (wide ? 12 : m.side ? 16 : 94);
      m.K0 = Math.min((b0 - t0) / 181, W * (wide ? 0.6 : 0.9) / 100); m.cx = wide ? W * 0.53 : W * 0.475; m.cyo = b0 - 58 * m.K0; m.cyc = (t0 + b0) / 2;
      if (wide) { m.ox = z.left - g.left + 0.425 * z.width; m.oy = z.top - g.top + 0.035 * z.height; m.os = 0.52 * z.width; }
      drawn = -1; mark.style.top = m.end - top + 84 + 'px';
      f.forEach(function (i) { i.style.width = k.width + 'px'; i.style.height = k.height + 'px'; });
      // the names stay inside the window: one that would run out of it goes without its note (tablets) and moves in (the ground level on phones)
      var long = lab.filter(function (e, i) { return m.cx + (0.362 * 136 * R + (i ? 4 : 30)) * m.K0 + lw[i] > W - 14; });
      if (long.length) { long.forEach(function (e) { e.classList.add('is-tight'); }); lw = lab.map(function (e) { return e.offsetWidth; }); }
    };
    function reset() { [text, facts, note, shade, head, sub, tabs].concat(rest).forEach(function (e) { if (e) { e.style.opacity = e.style.visibility = e.style.transform = ''; e.__o = undefined; } }); show(paper, 0); stage.style.display = 'none'; fl.classList.add('is-live', 'is-in', 'is-set'); fl.style.pointerEvents = ''; }
    o.fetch = function () {
      if (asked || !m.on) return; asked = true; fetchParts(f, m.wide && m.W * (w.devicePixelRatio || 1) > 1100);
      if (!m.wide) return;
      var order = [0, 19, 9, 14, 4, 2, 7, 11, 16, 1, 3, 5, 6, 8, 10, 12, 13, 15, 17, 18];
      (function next() {
        if (!order.length) return; var n = order.shift(), i = new Image(); i.decoding = 'async';
        i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).then(function () { fr[n] = i; got++; drawn = -1; next(); }, next); }; i.onerror = next; i.src = DIR + 'shrineva-turn-' + (n < 10 ? '0' : '') + n + '.webp';
      })();
    };
    /** The picture of the turn nearest to n that is here already. */
    function frame(n) { for (var k = 0; k < NF; k++) { if (fr[n - k]) return n - k; if (fr[n + k]) return n + k; } return -1; }
    o.draw = function (p) {
      if (!m.on) return;
      var W = m.wide, t = W ? { ap: [0.45, 0.63], la: [0.53, 0.66], lo: [0.71, 0.75], pk: [0.70, 0.75], go: [0.74, 0.87], do: [0.74, 0.92], ui: [0.85, 0.94], sw: [0.935, 0.98] } : { ap: [0.04, 0.42], la: [0.24, 0.46], lo: [0.56, 0.61], pk: [0.54, 0.60], go: [0.58, 0.8], do: [0.58, 0.88], ui: [0.78, 0.92], sw: [0.9, 0.97] };
      var x = io(P(p, t.ap[0], t.ap[1])), dk = io(P(p, t.do[0], t.do[1])), pk = sm(P(p, t.pk[0], t.pk[1])), go = sm(P(p, t.go[0], t.go[1])), ui = sm(P(p, t.ui[0], t.ui[1])), sw = 1 - sm(P(p, t.sw[0], t.sw[1])), i;
      var K = L(m.K0, m.K1, dk), X = L(m.cx, m.x, dk), Y = L(L(m.cyc, m.cyo, x), m.y, dk), body = 1;
      if (W) {
        var h = sm(P(p, 0, 0.13)), pa = sm(P(p, 0.07, 0.19)), ot = P(p, 0.16, 0.45), n = got > 1 ? frame(Math.round(ot * (NF - 1))) : -1, z = sm(ot);
        show(text, 1 - h); text.style.transform = h ? 'translate3d(0,' + -56 * h + 'px,0)' : ''; show(facts, 1 - h); show(note, 1 - h); show(shade, 1 - pa); show(paper, pa);
        body = n < 0 ? sm(P(p, 0.18, 0.34)) : P(p, 0.445, 0.46); var oo = n < 0 ? 0 : sm(P(p, 0.015, 0.06)) * (1 - P(p, 0.455, 0.475)); show(cv, oo);
        if (oo > 0) { if (n !== drawn) { cx.clearRect(0, 0, cv.width, cv.height); cx.drawImage(fr[n], 0, 0, cv.width, cv.height); drawn = n; } var s1 = 136 * m.K0, S = L(m.os, s1, z); put(cv, L(m.ox, m.cx - s1 / 2, z), L(m.oy, m.cyc - s1 / 2, z), S / 720); }
        show(head, sm(P(p, 0.4, 0.5))); show(sub, ui); show(tabs, ui);
      }
      building(f, m.w0, X, Y, K, [0, x * (1 - dk), x + go * 1.7, x + go * 1.9, x + go * 2.1], [body * sw, body * sw, body * (1 - 0.72 * pk) * (1 - go), body * (1 - 0.72 * pk) * (1 - go), body * (1 - 0.72 * pk) * (1 - go)]);
      for (i = 0; i < 5; i++) {
        var a = out(P(p, L(t.la[0], t.la[1], i * 0.16), L(t.la[0], t.la[1], 0.36 + i * 0.16))) * (1 - sm(P(p, t.lo[0], t.lo[1]))), e = lab[i]; show(e, a);
        if (a > 0.003) put(e, Math.min(X + (0.362 * 136 * R + (i ? 4 : 30)) * K, m.W - lw[i] - (W ? 14 : 8)), Y + ([0.032, -0.098, -0.098, -0.098, -0.17][i] * 136 - (i > 1 ? (i - 1) * 11.5 : 0) * FT + (i === 4 ? 6 : 0) - LIFT[i] * FT * x) * K + (1 - a) * 8, 1);
      }
      lab[1].classList.toggle('is-on', pk > 0.5);
      rest.forEach(function (e) { show(e, W || m.side || e !== rest[rest.length - 1] ? ui : 1); });
      stage.style.display = p > 0.985 || (W && p < 0.004) ? 'none' : ''; fl.style.pointerEvents = W ? (p < 0.88 ? 'none' : 'auto') : ''; hero.style.visibility = W && p > 0.2 ? 'hidden' : ''; hero.style.pointerEvents = W && p > 0.1 ? 'none' : '';
      if (p > (W ? 0.9 : 0.86)) fl.classList.add('is-in'); if (!o.set) { o.set = true; fl.classList.add('is-set'); }
      r.classList.toggle('flow-day', W && p > 0.13);
    };
    o.live = function () { fl.classList.add('is-live'); if (o.set) fl.classList.add('is-set'); };
    o.near = function (y) { return y > m.start - m.H * 1.1 && y < m.start + m.len + m.H * 0.4; };
    o.at = function (y) { return m.on ? cl((y - m.start) / m.len, 0, 1) : 1; };
    o.end = function () { return m.end; }; o.inside = function (e) { return m.on && stick.contains(e); }; o.pin = stick;
    function settle(ease) { if (m.on && w.scrollY < m.end - m.len * 0.1) w.scrollTo({ top: m.end + 1, behavior: ease ? 'smooth' : 'auto' }); }
    var c1 = function () { settle(true); }, c2 = function (e) { if (e.target.closest && !e.target.closest('.fl-tabs')) settle(false); };
    tabs.addEventListener('click', c1); fl.addEventListener('focusin', c2);
    o.off = function () { tabs.removeEventListener('click', c1); fl.removeEventListener('focusin', c2); fr = []; };
    return o;
  }

  // ---------------------------------------------------------------- 2. the booklet
  function booklet(col) {
    var stick = q('.bk-stick', col), book = q('.bk-book', col), stage = q('.bk-stage', col), leaves = qa('.bk-leaf', col), f = qa('.fs-f', col), bar = q('.bk-bar', col), top = q('.bk-top', col), count = q('.bk-n', col), prev = q('.bk-prev', col), next = q('.bk-next', col), o = { p: 0, cur: -1, kind: 'book' }, m = {}, extra = 0, aim = 0, turn = -1, asked = false, N = leaves.length;
    if (!stick || !book || !stage) return null;
    o.measure = function () {
      stage.style.display = ''; book.style.transform = 'none';
      var y = w.scrollY, H = w.innerHeight, c = box(col), s = box(stick), g = box(stage), b = book.offsetWidth, h = book.offsetHeight, k = box(book); m.on = on(); m.H = H; m.start = c.top + y; m.len = Math.max(1, c.height - s.height);
      m.pw = b / 2; m.x = k.left + k.width / 2 - g.left; m.y = k.top + k.height / 2 - g.top; m.W = g.width;
      m.big = w.innerWidth < 768 ? (H < 720 ? 1.3 : 1.42) : 1.06; m.K = Math.min((g.height - 20) / 176, g.width / 104, h * m.big / 104); m.K2 = m.pw * m.big / 100; m.w0 = 136 * m.K * R; f.forEach(function (i) { i.style.width = m.w0 + 'px'; i.style.height = 136 * m.K + 'px'; });
      if (!m.on) { stage.style.display = 'none'; show(book, 1); show(bar, 1); show(top, 1); m.big = 1; }
      turn = -1;
    };
    o.live = function () { var e = col.closest('.bk'); if (e) e.classList.add('is-live'); };
    o.fetch = function () { if (asked || !m.on) return; asked = true; fetchParts(f, false); };
    function leavesAt(T) {
      if (T === turn) return; turn = T;
      for (var i = 0; i < N; i++) { var a = cl(T - i, 0, 1), e = io(a); leaves[i].style.transform = 'rotateY(' + (-180 * e).toFixed(2) + 'deg)'; leaves[i].style.zIndex = a > 0.5 ? i + 1 : N * 2 - i; leaves[i].style.setProperty('--sh', (Math.sin(Math.PI * e) * 0.5).toFixed(3)); }
      var open = sm(cl(T, 0, 1)) - sm(cl(T - N + 1, 0, 1)); m.open = open; m.shift = (T <= 1 ? -1 : T >= N - 1 ? 1 : 0) * (1 - open) * m.pw / 2 * m.big;
      var s = Math.round(T); if (count) { var a1 = s === 0 ? 1 : s * 2, b1 = s === 0 || s === N ? 0 : s * 2 + 1; count.textContent = b1 ? a1 + '–' + b1 : '' + a1; } if (prev) prev.disabled = s <= 0; if (next) next.disabled = s >= N;
    }
    o.draw = function (p) {
      var on_ = m.on, x = on_ ? 1 - io(P(p, 0.0, 0.24)) : 0, z = on_ ? io(P(p, 0.24, 0.44)) : 1, c = on_ ? sm(P(p, 0.31, 0.43)) : 1, b = on_ ? 1 - sm(P(p, 0.33, 0.44)) : 0;
      if (on_) {
        stage.style.display = b > 0 ? '' : 'none';
        if (b > 0) { var K = L(m.K, m.K2, z), y0 = m.y + 30 * m.K * x; building(f, m.w0, L(m.x, m.x, z), L(y0, m.y - m.pw * 0.06, z), K, [0, x, x, x, x], [b, b, b, b, b]); }
        show(book, c); show(top, c); show(bar, sm(P(p, 0.36, 0.48)));
      }
      extra += (aim - extra) * (Math.abs(aim - extra) < 0.004 ? 1 : 0.16);
      var T = cl((on_ ? P(p, 0.5, 0.72) + P(p, 0.77, 0.99) : 0) + extra, 0, N); leavesAt(T); put(book, m.shift, 0, L(0.94, 1, c) * L(m.big, 1, m.open)); o.busy = extra !== aim;
    };
    o.near = function (y) { return y > m.start - m.H * 1.2 && y < m.start + m.len + m.H * 1.1; };
    o.at = function (y) { return m.on ? cl((y - m.start) / m.len, 0, 1) : 1; };
    function by(n) { return function () { o.fetch(); var now = Math.round(turn < 0 ? 0 : turn), base = turn - extra; aim = cl(now + n, 0, N) - base; if (w.matchMedia('(prefers-reduced-motion: reduce)').matches) extra = aim; wake(); }; }
    var b1 = by(-1), b2 = by(1); if (prev) prev.addEventListener('click', b1); if (next) next.addEventListener('click', b2); book.addEventListener('click', b2);
    o.off = function () { if (prev) prev.removeEventListener('click', b1); if (next) next.removeEventListener('click', b2); book.removeEventListener('click', b2); };
    return o;
  }

  // ---------------------------------------------------------------- the clock: runs only while something moves
  function tick(t) {
    raf = 0; if (dirty) { layout(); return; } var dt = last ? Math.min(60, t - last) / 1000 : 0.016, more = false; last = t;
    [A, B].forEach(function (o) {
      if (!o) return; var y = w.scrollY; if (!o.near(y) && o.cur >= 0 && Math.abs(o.at(y) - o.cur) < 0.0005 && !o.busy) return;
      if (o.near(y)) o.fetch();
      var to = o.at(y), k = 1 - Math.exp(-dt * (coarse ? 26 : 11)); o.cur = o.cur < 0 || Math.abs(to - o.cur) > 0.9 ? to : o.cur + (to - o.cur) * k; if (Math.abs(to - o.cur) < 0.0006) o.cur = to; o.draw(o.cur); if (o.cur !== to || o.busy) more = true;
    });
    if (more) raf = requestAnimationFrame(tick); else last = 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }
  function live() { [A, B].forEach(function (o) { if (o) o.live(); }); }
  function layout() { dirty = false; live(); [A, B].forEach(function (o) { if (o) { o.measure(); o.cur = -1; } }); if (w.__svHead) w.__svHead(); wake(); }
  var size = [0, 0], rt = 0;
  function seen() { size = [w.innerWidth, w.innerHeight]; }
  function resized() {
    if (!size[0]) return; var W = w.innerWidth, H = w.innerHeight; if (W === size[0] && Math.abs(H - size[1]) < 130) return;                 // a phone's address bar comes and goes: not a new layout
    size = [W, H]; clearTimeout(rt); rt = setTimeout(function () { F.check(); if (!dirty) layout(); }, 80);
  }
  function calm() { if (A) A.fetch(); live(); setTimeout(function () { layout(); }, 60); }
  function rest() { if (w.__svOpen) { setTimeout(rest, 400); return; } (w.requestIdleCallback || function (g) { setTimeout(g, 200); })(calm, { timeout: 1500 }); }

  var F = w.__svFlow = {
    paper: 0,
    /** True when the tall layout suits this window and this visitor. */
    // (asked as media queries: reading the window's size while the page is being built would make the browser lay it out twice)
    check: function () { var M = function (x) { return w.matchMedia(x).matches; }, ok = !M('(prefers-reduced-motion: reduce)') && M('(min-height: 540px) and (max-height: 1900px) and (min-width: 320px) and (max-aspect-ratio: 26/10)'); r.classList.toggle('flow-on', ok); return ok; },
    mount: function () {
      var a = q('#flow'), b = q('.bk-col'), early = d.readyState === 'loading'; if (!a) return;
      if (A && A.root === a) { layout(); return; }                  // the app has just started: it writes the class names of its templates again, so put ours back before the next picture
      F.unmount(); F.check(); if (!early) seen();
      // at the top nothing of it shows yet: it is measured in the first quiet moment or at the first scroll, not while the page is being built and painted
      A = floors(a); if (A) A.root = a; B = b ? booklet(b) : null; if (!early && w.scrollY > 40) layout(); else dirty = true;
      // an address with a #part, a reload or the back button leads into the page: then everything has its real height from the start
      var how = (w.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}; if (early && (w.location.hash.length > 1 || how.type !== 'navigate')) live();
      w.addEventListener('scroll', wake, { passive: true }); w.addEventListener('resize', resized);
      // (document.fonts.ready lays the page out when it is read: only once the page stands)
      var go = function () { rest(); if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { if (!dirty) layout(); }); };
      if (d.readyState === 'complete') go(); else w.addEventListener('load', function () { seen(); F.check(); go(); }, { once: true });
    },
    unmount: function () { [A, B].forEach(function (o) { if (o) o.off(); }); A = B = null; w.removeEventListener('scroll', wake); w.removeEventListener('resize', resized); r.classList.remove('flow-day'); },
    /** Where to scroll so that this element of the floors section is in view, or null when the element is not held by the flow. */
    top: function (e) { if (dirty) layout(); if (!A || !A.inside(e)) return null; return A.end() + Math.max(0, box(e).top - box(A.pin).top - 92) + 1; },
    refresh: layout,
  };
  try { F.mount(); } catch (e) { r.classList.remove('flow-on'); throw e; }                         // whatever happens, the page itself stands
})(window, document);
