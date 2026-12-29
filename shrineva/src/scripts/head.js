/**
 * The header while the page scrolls, on every page (written into the page by scripts/prerender.js): dark over the first screen of the home page, paper below it, a bar
 * behind it once the page has moved, and the reading line. It works from the first moment, before the app has started, and it keeps the app out of scrolling:
 * the app would otherwise check the whole page again at every scroll event, which a slow phone feels.
 *   <html class="hd-down">   the page has moved                <html class="hd-night">   the dark first screen is under the header
 */
(function (w, d) {
  var r = d.documentElement, raf = 0, night = 0, len = 1, line = null;
  function home() { return /^\/(index\.html)?$/.test(w.location.pathname); }
  function draw() {
    raf = 0; var y = w.scrollY;
    r.classList.toggle('hd-down', y > 24); r.classList.toggle('hd-night', y < night);
    if (line) line.style.transform = 'scaleX(' + Math.min(1, y / len).toFixed(4) + ')';
  }
  // the first screen is as tall as the window on computers (there the paper comes while the building turns, flow.js) and a little taller on phones
  function measure() {
    var top = d.getElementById('top'), f = w.__svFlow;
    night = home() ? (f && f.paper) || ((top && top.offsetHeight) || w.innerHeight) - 84 : 0;
    len = Math.max(1, r.scrollHeight - w.innerHeight); line = d.querySelector('.hd-p'); draw();
  }
  w.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(draw); }, { passive: true });
  w.addEventListener('resize', measure);
  if (w.ResizeObserver) new ResizeObserver(measure).observe(d.body); else w.addEventListener('load', measure);
  w.addEventListener('load', function () { setTimeout(function () { d.querySelectorAll('.hd-gold img[loading=lazy]').forEach(function (i) { i.loading = 'eager'; }); }, 2500); });      // the second logo, before it is needed
  w.__svHead = measure;
})(window, document);
