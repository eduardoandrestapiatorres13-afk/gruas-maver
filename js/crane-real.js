/* ==========================================================================
   MAVER — HERO 3D: grúa real de la flota (Terex C-BL18), recortada de su foto.
   Gira y se acerca con el scroll, como la QKAY PRO 9 en qkay.cl.
   Sin librerías: transformaciones 3D de CSS + interpolación suave.
   ========================================================================== */
(function () {
  'use strict';
  var host = document.getElementById('crane3d');
  if (!host) return;
  var mach = host.querySelector('.c3-mach');
  var shadow = host.querySelector('.c3-shadow');
  var bar = host.querySelector('.c3-bar span');
  var stage = document.getElementById('hero-stage');
  var sticky = document.querySelector('.hero-sticky');
  var runway = document.querySelector('.hero-runway');
  if (!mach) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = function () { return window.matchMedia('(max-width: 900px)').matches; };
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // Recorrido: tres cuartos trasero → de frente a la cámara → acercamiento girando
  var KEY = [
    { p: 0.0, ry: -11, rx: 3, s: 0.95, x: 1, y: 2 },
    { p: 0.5, ry: 0, rx: 1, s: 1.0, x: 0, y: 0 },
    { p: 1.0, ry: 9, rx: -1, s: 1.03, x: -2, y: -1 }
  ];
  function at(p) {
    for (var i = 0; i < KEY.length - 1; i++) {
      var A = KEY[i], B = KEY[i + 1];
      if (p <= B.p) {
        var t = ease((p - A.p) / (B.p - A.p)), o = {};
        for (var k in A) o[k] = lerp(A[k], B[k], t);
        return o;
      }
    }
    return KEY[KEY.length - 1];
  }

  function placeSticky() {
    if (!sticky) return;
    var hd = document.querySelector('header'), top = 0;
    if (hd) { var cs = getComputedStyle(hd); if (cs.position === 'sticky' || cs.position === 'fixed') top = hd.offsetHeight; }
    sticky.style.top = (top + 8) + 'px';
    // si la portada no cabe en la pantalla, no se fija (para no tapar los botones)
    if (runway) runway.style.height = (!mobile() && sticky.offsetHeight + top + 8 > window.innerHeight) ? '0px' : '';
  }
  // la grúa completa (con la punta de la pluma) siempre dentro de la pantalla
  var rig = host.querySelector('.c3-rig');
  function fitRig() {
    if (!rig) return;
    var r = host.getBoundingClientRect();
    var maxW = window.innerWidth - r.left - 28;
    rig.style.width = Math.max(240, Math.min(r.width * 1.14, maxW / 1.04)) + 'px';
  }
  placeSticky(); fitRig();
  window.addEventListener('resize', function () { placeSticky(); fitRig(); });

  function progress(now) {
    if (reduced) return 0.45;
    var total = runway ? runway.offsetHeight : 0;
    if (mobile() || total < 40 || !stage) return 0.5 - 0.5 * Math.cos(now / 6000);
    var top0 = parseFloat(sticky && sticky.style.top) || 0;
    return clamp((top0 - stage.getBoundingClientRect().top) / total);
  }

  // leve paralaje con el mouse
  var mx = 0, my = 0, tmx = 0, tmy = 0;
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    tmx = e.clientX / window.innerWidth - 0.5; tmy = e.clientY / window.innerHeight - 0.5;
  });

  var cur = null, t0 = performance.now();
  function frame(now) {
    var p = progress(now), tg = at(p);
    if (!cur) { cur = {}; for (var k in tg) cur[k] = tg[k]; }
    for (var j in tg) cur[j] += (tg[j] - cur[j]) * 0.08;
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    var idle = reduced ? 0 : Math.sin((now - t0) / 1800) * 0.9;
    var ry = cur.ry + idle + mx * 6, rx = cur.rx - my * 4;
    var fy = reduced ? 0 : Math.sin((now - t0) / 2200) * 0.4;
    mach.style.transform = 'translate3d(' + cur.x.toFixed(2) + '%,' + (cur.y + fy).toFixed(2) + '%,0) scale(' +
      cur.s.toFixed(4) + ') rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
    mach.style.setProperty('--sheen', (50 - ry * 4).toFixed(1) + '%');
    if (shadow) {
      shadow.style.transform = 'translateX(' + (cur.x * 1.2 + ry * 0.5).toFixed(2) + '%) scaleX(' + (cur.s * (1 - Math.abs(ry) / 90)).toFixed(3) + ')';
    }
    if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
    if (!reduced) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
