/* ===== fondo kintsugi compartido =====
   La grieta aparece primero y el oro llega después a repararla.
   Cada página elige su tema en <html data-kin="soft|navy" data-kin-seed="N">. */
(function () {
  'use strict';

  var raiz = document.documentElement;

  var CONFIG = {
    theme: raiz.getAttribute('data-kin') || 'soft',
    density: 1.15,
    thickness: 1.1,
    speed: 1,
    shimmer: 0.85,
    loop: 0,
    seed: parseInt(raiz.getAttribute('data-kin-seed'), 10) || 12
  };

  /* colores de la cartica */
  var THEMES = {
    navy: {
      bg: ['#143A7A', '#071A3D'],
      crack: 'rgba(2,8,26,.6)',
      gold: ['#a9802f', '#d6ae55', '#f3d98e'],
      halo: 'rgba(246,208,120,.055)',
      glint: '#fff7da'
    },
    soft: {
      bg: ['#F2F8FF', '#CFE7FC'],
      crack: 'rgba(47,127,216,.34)',
      gold: ['#b28a38', '#cfa94f', '#e9c96f'],
      halo: 'rgba(150,110,30,.05)',
      glint: '#f4b42c'
    }
  };

  function arrancar() {
    var box = document.getElementById('kintsugi-bg');
    if (!box) {
      box = document.createElement('div');
      box.id = 'kintsugi-bg';
      box.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(box, document.body.firstChild);
    }
    if (!document.createElement('canvas').getContext) return;

    function layer() { var c = document.createElement('canvas'); box.appendChild(c); return c; }
    var base = layer(), glow = layer();
    var bctx = base.getContext('2d'), gctx = glow.getContext('2d');
    function media(q) { return !!(window.matchMedia && window.matchMedia(q).matches); }
    var reduce = media('(prefers-reduced-motion: reduce)'), coarse = media('(pointer: coarse)');
    var DX = Math.cos(.45), DY = Math.sin(.45);
    var W = 0, H = 0, builtH = 0, dpr = 1, T, golds, segs = [], dirty = [], total = 0, heal = 1.6;
    var ci = 0, gi = 0, clock = 0, last = 0, raf = 0, seed = 1, timer;

    function rng(a) {
      return function () {
        a = a + 0x6D2B79F5 | 0;
        var t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }

    function ramp(stops, n) {
      var c = stops.map(function (h) { var v = parseInt(h.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; }), out = [];
      for (var i = 0; i < n; i++) {
        var p = i / (n - 1) * (c.length - 1), a = Math.min(c.length - 2, p | 0), k = p - a;
        out.push('rgb(' + [0, 1, 2].map(function (j) { return Math.round(c[a][j] + (c[a + 1][j] - c[a][j]) * k); }).join(',') + ')');
      }
      return out;
    }

    /* Las grietas entran por los bordes, se pasean, se ramifican
       y se detienen donde topan con una grieta más vieja. */
    function build() {
      var rnd = rng(seed), S = 5, C = 8, GH = H + (coarse ? 130 : 0);
      var cols = Math.ceil(W / C) + 6, rows = Math.ceil(GH / C) + 6, N = cols * rows;
      var gid = new Int32Array(N), gst = new Int32Array(N), gx = new Float32Array(N), gy = new Float32Array(N);
      var out = [], queue = [], id = 0, diag = Math.sqrt(W * W + GH * GH), per = 2 * (W + GH), phase = rnd();
      var roots = Math.max(4, Math.min(9, Math.round(W * H / 220000 * CONFIG.density)));

      function grow(c) {
        var me = ++id, x = c.x, y = c.y, a = c.a, steps = Math.round(c.len / S);
        var a0 = a, curv = 0, wob = 0, shade = rnd(), t = c.t, lastB = 6, v = (120 + rnd() * 60) * CONFIG.speed;
        for (var i = 0; i < steps; i++) {
          curv = curv * .9 + (rnd() - .5) * .022;
          if (rnd() < .02) { var kink = (rnd() - .5) * .9; a += kink; a0 += kink * .6; }
          a += curv + (rnd() - .5) * .06 + (a0 - a) * .012;
          var nx = x + Math.cos(a) * S, ny = y + Math.sin(a) * S;
          if (nx < -12 || ny < -12 || nx > W + 12 || ny > GH + 12) break;

          var cx = (nx / C | 0) + 3, cy = (ny / C | 0) + 3, hit = false, best = 49, hx = 0, hy = 0;
          for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) {
            var g = (cy + oy) * cols + cx + ox, o = gid[g];
            if (!o || (o === me && i - gst[g] < 14) || (o === c.par && i < 9)) continue;
            var ex = gx[g] - nx, ey = gy[g] - ny, d2 = ex * ex + ey * ey;
            if (d2 < best) { best = d2; hit = true; hx = gx[g]; hy = gy[g]; }
          }
          if (hit) { nx = hx; ny = hy; }

          var k = i / steps;
          wob = wob * .9 + (rnd() - .5) * .3;
          shade = Math.max(0, Math.min(1, shade + (rnd() - .5) * .16));
          var w = Math.max(.5, c.w * (1 - .6 * k * k) * (1 + wob));
          out.push({ x0: x, y0: y, x1: nx, y1: ny, w: w, t: t, s: shade });
          t += S / v; x = nx; y = ny;
          if (hit) { out.push({ x0: x, y0: y, x1: x + .1, y1: y, w: w * 1.5, t: t, s: shade }); break; }

          g = cy * cols + cx; gid[g] = me; gst[g] = i; gx[g] = x; gy[g] = y;

          if (c.depth < 2 && i - lastB > 16 && i < steps - 12 && rnd() < (c.depth ? .011 : .018) * Math.min(2, CONFIG.density)) {
            var len = (steps - i) * S * (.3 + rnd() * .45);
            if (len > 60) {
              lastB = i;
              queue.push({ x: x, y: y, a: a + (rnd() < .5 ? -1 : 1) * (.45 + rnd() * .75), len: len, w: w * .7, t: t + .15, depth: c.depth + 1, par: me });
              out.push({ x0: x, y0: y, x1: x + .1, y1: y, w: w * 1.6, t: t, s: shade });
            }
          }
        }
      }

      for (var r = 0; r < roots; r++) {
        var d = ((r + .2 + rnd() * .6) / roots + phase) % 1 * per, x, y;
        if (d < W) { x = d; y = 0; }
        else if (d < W + GH) { x = W; y = d - W; }
        else if (d < 2 * W + GH) { x = 2 * W + GH - d; y = GH; }
        else { x = 0; y = per - d; }
        queue.push({
          x: x, y: y, a: Math.atan2(H * (.25 + rnd() * .5) - y, W * (.25 + rnd() * .5) - x),
          len: diag * (.6 + rnd() * .5), w: (1.7 + rnd()) * CONFIG.thickness,
          t: .4 + r * 1.3 / CONFIG.speed, depth: 0, par: 0
        });
      }
      while (queue.length) grow(queue.shift());

      out.sort(function (p, q) { return p.t - q.t; });
      for (var i = 0; i < out.length; i++) out[i].q = (out[i].x0 + out[i].x1) / 2 * DX + (out[i].y0 + out[i].y1) / 2 * DY;
      total = (out.length ? out[out.length - 1].t : 0) + heal;
      builtH = H;
      return out;
    }

    function line(c, s, w) {
      c.lineWidth = w; c.beginPath(); c.moveTo(s.x0, s.y0); c.lineTo(s.x1, s.y1); c.stroke();
    }

    /* Primero la quebradura, después el oro que la llena. */
    function advance(now) {
      var s;
      bctx.strokeStyle = T.crack;
      while (ci < segs.length && segs[ci].t <= now) { s = segs[ci++]; line(bctx, s, Math.min(1.1, s.w * .6)); }
      while (gi < segs.length && segs[gi].t + heal <= now) {
        s = segs[gi++];
        bctx.strokeStyle = T.halo; line(bctx, s, s.w + 5);
        bctx.strokeStyle = golds[s.s * 15.99 | 0]; line(bctx, s, s.w);
      }
    }

    /* Dos bandas de luz se pasean y alcanzan el oro al cruzarlo. */
    function glints(now) {
      var i, s, a, b, k, p;
      for (i = 0; i < dirty.length; i += 4) gctx.clearRect(dirty[i], dirty[i + 1], dirty[i + 2], dirty[i + 3]);
      dirty.length = 0;
      if (!(CONFIG.shimmer > 0)) return;
      var Q = W * DX + H * DY, bw = Math.max(70, Q * .06);
      var p1 = now * 170 % (Q * 1.5 + 4 * bw) - 2 * bw;
      var p2 = Q + 2 * bw - (now * 110 + Q) % (Q * 1.9 + 4 * bw);
      for (i = 0; i < gi; i++) {
        s = segs[i]; a = (s.q - p1) / bw; b = (s.q - p2) / bw;
        k = Math.max(a * a < 5 ? Math.exp(-a * a) : 0, b * b < 5 ? Math.exp(-b * b) : 0);
        if (k > .05) {
          gctx.globalAlpha = Math.min(1, k * .8 * CONFIG.shimmer); line(gctx, s, s.w + .3);
          p = s.w / 2 + 3;
          dirty.push(Math.floor(Math.min(s.x0, s.x1) - p), Math.floor(Math.min(s.y0, s.y1) - p),
            Math.ceil(Math.abs(s.x1 - s.x0) + 2 * p) + 1, Math.ceil(Math.abs(s.y1 - s.y0) + 2 * p) + 1);
        }
      }
    }

    function fade(o) { base.style.opacity = glow.style.opacity = o; }

    function setup(fresh) {
      W = Math.max(1, Math.round(box.clientWidth)); H = Math.max(1, Math.round(box.clientHeight));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      base.width = glow.width = Math.round(W * dpr); base.height = glow.height = Math.round(H * dpr);
      T = THEMES[CONFIG.theme] || THEMES.soft; golds = ramp(T.gold, 16);
      box.style.background = 'radial-gradient(farthest-corner at 30% 20%, ' + T.bg[0] + ', ' + T.bg[1] + ')';
      heal = 1.6 / CONFIG.speed;
      if (fresh) segs = build();
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0); bctx.lineCap = 'round';
      gctx.setTransform(dpr, 0, 0, dpr, 0, 0); gctx.strokeStyle = T.glint;
      ci = gi = 0; dirty.length = 0;
      advance(reduce ? Infinity : clock);
    }

    function frame(ts) {
      raf = requestAnimationFrame(frame);
      var dt = ts - last;
      if (dt < 30) return;
      last = ts; clock += Math.min(dt, 100) / 1000;
      advance(clock);
      glints(clock);
      if (CONFIG.loop > 0) {
        var over = clock - total - CONFIG.loop;
        if (over > 3) { seed++; clock = 0; setup(true); fade(1); }
        else if (over > 0) fade(0);
      } else if (clock > total && !(CONFIG.shimmer > 0)) pause();
    }
    function play() { if (!raf && !reduce) raf = requestAnimationFrame(frame); }
    function pause() { cancelAnimationFrame(raf); raf = 0; }

    function resized() {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var w = Math.round(box.clientWidth), h = Math.round(box.clientHeight);
        if (w === W && h === H) return;
        setup(w !== W || !coarse || Math.abs(h - builtH) > 120);
      }, 150);
    }

    function begin() { seed = CONFIG.seed || (Math.random() * 1e9 | 0); clock = 0; setup(true); fade(1); play(); }

    if ('ResizeObserver' in window) new ResizeObserver(resized).observe(box);
    else window.addEventListener('resize', resized);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { if (e[0].isIntersecting) play(); else pause(); }).observe(box);
    }

    window.KintsugiBG = { set: function (o) { for (var k in o) CONFIG[k] = o[k]; begin(); } };
    begin();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
