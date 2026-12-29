/**
 * The opening of the home page: logo, the building goes up floor by floor, the outside closes, the lights go on.
 * Written into the page by scripts/prerender.js (minified), straight after the first screen, so it runs without the app.
 *
 * Seven pictures from one camera (tools/pictures/opening.py) are blended by the graphics chip: three small maps say when each point of the picture
 * changes, so one draw call per frame is all the work, on any phone. The film is held back only until its first pictures are here and waits at the end of a
 * step if a later one is slow, so it plays on slow connections too. A tap, a key or scrolling ends it at once: the finished building fades in.
 * The film never costs a visitor time: a device without a working graphics chip, one that cannot keep up, a visitor who asked for less motion or for less data
 * gets the logo for a moment and then the finished building, nothing else is loaded.
 */
(function (w, d) {
  if (!w.__svOpen) return;
  var r = d.documentElement, cv = d.querySelector('.hero-film'), lit = d.querySelector('.hero-lit');
  if (!cv || !lit) { w.__svEnd(); return; }
  var wide = matchMedia('(min-width: 1024px)').matches, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var base = '/assets/images/opening/shrineva-build-' + (wide ? 'wide-' : 'tall-'), W = wide ? 1600 : 864, H = wide ? 900 : 1080;
  var S = [], maps = {}, over = false, gl = null, prog, U = {}, T = {}, net = navigator.connection || {};
  //        from, to, map, channel, softness, late start, seconds, line drawn from-to, line strength from-to
  var P = [
    [0, 0, 0, 0, 0.05, 0.55, 0.8, 0, 1, 0.95, 0.95],
    [0, 1, 'map1', 0, 0.05, 0.55, 0.68, 1, 1, 0.95, 0.82],
    [1, 2, 'map1', 1, 0.05, 0.55, 0.68, 1, 1, 0.82, 0.69],
    [2, 3, 'map1', 2, 0.05, 0.55, 0.68, 1, 1, 0.69, 0.56],
    [3, 4, 'map2', 0, 0.05, 0.55, 0.68, 1, 1, 0.56, 0.43],
    [4, 5, 'map2', 1, 0.06, 0.05, 1.35, 1, 1, 0.43, 0],
    [5, 6, 'map2', 2, 0.24, 0.55, 1.65, 1, 1, 0, 0],
  ];
  // decoded away from the page's own thread, so nothing stutters when a picture arrives
  function pic(u) {
    if (w.createImageBitmap && w.fetch) return fetch(u).then(function (q) { if (!q.ok) throw 0; return q.blob(); }).then(function (b) { return createImageBitmap(b); });
    return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = u; });
  }
  function load(n) { return pic(base + n + '.webp'); }
  function keep(k) { return function (i) { S[k] = i; }; }

  // ---- drawing
  function shader(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }
  function setup() {
    cv.width = W; cv.height = H;
    gl.viewport(0, 0, W, H);
    prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;uniform sampler2D a,b,m,l;uniform vec3 k;uniform vec3 q;uniform vec2 g;' +
      'void main(){float t=dot(texture2D(m,v).rgb,k)*1.0625,w=t>1.03?smoothstep(q.z,1.,q.x):smoothstep(t,t+q.y,q.x);' +
      'vec3 o=mix(texture2D(a,v).rgb,texture2D(b,v).rgb,w),n=texture2D(l,v).rgb;o=mix(o,vec3(.93,.77,.47),n.r*g.y*step(n.g*1.0625,g.x));gl_FragColor=vec4(o,1.);}'));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw 0;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var at = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    ['a', 'b', 'm', 'l', 'k', 'q', 'g'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    gl.uniform1i(U.a, 0); gl.uniform1i(U.b, 1); gl.uniform1i(U.m, 2); gl.uniform1i(U.l, 3);
  }
  function tex(key, img, unit) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    if (T[key]) { gl.bindTexture(gl.TEXTURE_2D, T[key]); return; }
    gl.bindTexture(gl.TEXTURE_2D, T[key] = gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  }
  function draw(i, p) {
    var s = P[i], A = S[s[0]], B = S[s[1]] || A;
    tex(s[0], A, 0); tex(s[1], B, 1); tex(s[2] || 'map1', maps[s[2] || 'map1'], 2); tex('lines', maps.lines, 3);
    gl.uniform3f(U.k, s[3] === 0 ? 1 : 0, s[3] === 1 ? 1 : 0, s[3] === 2 ? 1 : 0);
    gl.uniform3f(U.q, p, s[4], s[5]);
    gl.uniform2f(U.g, s[7] + (s[8] - s[7]) * p, s[9] + (s[10] - s[9]) * p);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---- the logo goes to its place in the header while the page appears
  function fly() {
    var to = d.querySelectorAll('header .lk-mark, header .lk-word'), from = d.querySelectorAll('#veil .m, #veil .w');
    for (var i = 0; i < 2; i++) {
      if (!to[i] || !from[i]) continue;
      var a = from[i].getBoundingClientRect(), b = to[i].getBoundingClientRect();
      if (b.width) from[i].style.transform = 'translate(' + (b.left - a.left) + 'px,' + (b.top - a.top) + 'px) scale(' + b.width / a.width + ')';
    }
    r.classList.add('sv-go');
    setTimeout(function () { r.classList.add('sv-land'); }, calm ? 60 : 720);
  }

  // ---- the clock
  var step = 0, p = 0, last = 0, held = 0, slow = 0, gone = false;
  function lift() { if (!gone) { gone = true; fly(); } }
  function end(quick) {
    if (over) return;
    over = true;
    for (var i = 0; i < K.length; i++) w.removeEventListener(K[i], skip, O);
    var fresh = !gone;                                              // the logo has only now left: let it land
    lift();
    r.classList.add('sv-lit');                                      // the film fades, the finished picture is under it
    setTimeout(function () {
      if (gl) { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
      gl = null; S = []; maps = {}; T = {};
      w.__svEnd();
    }, fresh ? 760 : quick ? 420 : 520);
  }
  function tick(t) {
    if (over) return;
    var raw = last ? t - last : 0, dt = Math.min(50, raw) / 1000;
    last = t;
    if (raw > 45 && raw < 1000 && ++slow > 14 && !w.__svFilm) return end();         // the device cannot keep up: the finished building instead of a stutter
    var s = P[step], need = s[1] === 6 ? S[6] : S[s[1]];
    if (!need) { held += dt; if (held > 4) return end(); }           // a picture is late: the building stands as it is; very late: straight to the end
    else {
      held = 0; p += dt / (s[6] * 0.9);
      if (p >= 1) {
        draw(step, 1);
        if (++step === P.length) return end();
        p = 0;
      } else draw(step, p);
    }
    requestAnimationFrame(tick);
  }

  // ---- the visitor comes first
  var K = ['wheel', 'touchmove', 'keydown', 'pointerdown', 'scroll'], O = { capture: true, passive: true };
  function skip(e) { if (e && (e.isTrusted === false || (e.type === 'scroll' && w.scrollY < 60))) return; if (e && e.type === 'keydown' && /^(Shift|Control|Alt|Meta|Tab)$/.test(e.key)) return; end(true); }
  for (var i = 0; i < K.length; i++) w.addEventListener(K[i], skip, O);

  // a drawing surface with a graphics chip behind it, or none at all (__svFilm: set by our own test tools, which have no graphics chip, to see the film)
  function surface() {
    if (!calm && !net.saveData && !/2g/.test(net.effectiveType || '')) {
      try { gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !w.__svFilm }); } catch (e) { gl = null; }
      if (gl && !w.__svFilm) {                                        // some browsers draw with the processor and do not say so
        var chip = String(gl.getParameter(gl.RENDERER)), info = /^WebKit/.test(chip) && gl.getExtension('WEBGL_debug_renderer_info');
        if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : chip)) gl = null;
      }
    }
  }

  function start() {
    if (over) return;
    surface();
    // ---- no film: the logo for a moment, then the page
    if (!gl) { r.classList.add('sv-short'); setTimeout(function () { end(true); }, Math.max(0, 620 - (Date.now() - w.__svT0))); return; }

    var ready = 0;
    function begin() {
      if (over || ++ready < 2) return;
      try { setup(); draw(step, 0); } catch (e) { return end(); }
      r.classList.add('sv-film');
      lift();
      requestAnimationFrame(tick);
    }
    setTimeout(begin, Math.max(0, 1900 - (Date.now() - w.__svT0)));
    setTimeout(function () { if (!gone) end(); }, 9000);                                 // nothing arrived: show the page
    Promise.all([load(0), load(1), load('map1'), load('map2'), load('lines')]).then(function (a) {
      S[0] = a[0]; S[1] = a[1]; maps = { map1: a[2], map2: a[3], lines: a[4] };
      begin();
      return load(2).then(keep(2)).then(function () { return load(3); }).then(keep(3)).then(function () { return load(4); }).then(keep(4)).then(function () { return load(5); }).then(keep(5));
    }).then(function () { return lit.complete && lit.currentSrc ? 0 : new Promise(function (ok) { lit.addEventListener('load', ok, { once: true }); }); })
      .then(function () { return pic(lit.currentSrc); }).then(keep(6)).catch(function () { end(); });
  }
  // asking for the surface takes a phone a moment: the logo is on the screen first
  var begun = false;
  function once() { if (!begun) { begun = true; start(); } }
  requestAnimationFrame(function () { setTimeout(once); }); setTimeout(once, 250);
})(window, document);
