/* ===== Navidad en la cartica =====
   Nieve que cae, copos que titilan en las orillas, y besitos cuando
   se toca la pantalla. Nada de esto se interpone: todo lleva
   pointer-events:none y los oyentes son pasivos, así que los botones,
   las pestañas y el cuento siguen funcionando igual. */
(function () {
  'use strict';

  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raiz = document.documentElement;

  /* En las páginas oscuras la nieve va blanca; en las claras, celeste,
     porque el blanco sobre espuma no se ve. */
  function esOscura() {
    var c = getComputedStyle(document.body).backgroundColor ||
            getComputedStyle(raiz).backgroundColor || '';
    var n = c.match(/\d+/g);
    if (!n) return false;
    return (0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2]) < 128;
  }

  function arrancar() {
    var oscura = esOscura();
    var tintaNieve = oscura ? '255,255,255' : '125,185,243';
    var opacidad = oscura ? 0.9 : 0.75;

    /* ---------- 1. la nieve ---------- */
    if (!quieto) {
      var lienzo = document.createElement('canvas');
      lienzo.id = 'nieve';
      lienzo.setAttribute('aria-hidden', 'true');
      document.body.appendChild(lienzo);
      var cx = lienzo.getContext('2d');
      var W = 0, H = 0, dpr = 1, copos = [], raf = 0, antes = 0, desplaza = 0;

      function medir() {
        W = window.innerWidth; H = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
        lienzo.style.width = W + 'px'; lienzo.style.height = H + 'px';
        cx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var cuantos = Math.max(26, Math.min(70, Math.round(W * H / 16000)));
        copos.length = 0;
        for (var i = 0; i < cuantos; i++) copos.push(nuevo(true));
      }
      function nuevo(primera) {
        return {
          x: Math.random() * W,
          y: primera ? Math.random() * H : -8,
          r: 1.1 + Math.random() * 2.6,
          v: 14 + Math.random() * 30,
          a: Math.random() * Math.PI * 2,
          va: .5 + Math.random() * 1.1,
          am: 6 + Math.random() * 16
        };
      }
      function cuadro(t) {
        raf = requestAnimationFrame(cuadro);
        var dt = Math.min((t - antes) / 1000, .06); antes = t;
        if (dt <= 0) return;
        cx.clearRect(0, 0, W, H);
        for (var i = 0; i < copos.length; i++) {
          var c = copos[i];
          c.y += c.v * dt + desplaza;
          c.a += c.va * dt;
          var x = c.x + Math.sin(c.a) * c.am;
          if (c.y - c.r > H) { copos[i] = nuevo(false); continue; }
          cx.globalAlpha = opacidad * (.45 + .55 * Math.sin(c.a * .7) * .5 + .3);
          cx.fillStyle = 'rgb(' + tintaNieve + ')';
          cx.beginPath(); cx.arc(x, c.y, c.r, 0, 6.2832); cx.fill();
        }
        desplaza *= .86;
      }
      medir();
      var temp;
      window.addEventListener('resize', function () {
        clearTimeout(temp); temp = setTimeout(medir, 180);
      });
      /* al bajar la página la nieve se apura un poquito */
      var yAntes = window.scrollY;
      window.addEventListener('scroll', function () {
        var d = window.scrollY - yAntes; yAntes = window.scrollY;
        desplaza = Math.max(-6, Math.min(6, desplaza + d * .012));
      }, { passive: true });

      function corre() { if (!raf) { antes = performance.now(); raf = requestAnimationFrame(cuadro); } }
      function para() { cancelAnimationFrame(raf); raf = 0; }
      document.addEventListener('visibilitychange', function () {
        document.hidden ? para() : corre();
      });
      corre();
    }

    /* ---------- 2. los copos de las orillas ---------- */
    var caja = document.createElement('div');
    caja.className = 'copos';
    caja.setAttribute('aria-hidden', 'true');
    var dibujos = ['❄️', '❄️', '✨', '❄️', '✦', '❄️', '✨'];
    var sitios = [
      [3, 9, 1.5], [93, 16, 1.1], [7, 34, .95], [90, 46, 1.35],
      [4, 62, 1.2], [94, 72, .9], [8, 86, 1.4], [91, 93, 1.05]
    ];
    for (var k = 0; k < sitios.length; k++) {
      var s = document.createElement('span');
      s.className = 'copo';
      s.textContent = dibujos[k % dibujos.length];
      s.style.left = sitios[k][0] + '%';
      s.style.top = sitios[k][1] + '%';
      s.style.fontSize = (sitios[k][2]) + 'rem';
      s.style.setProperty('--dur', (3.4 + Math.random() * 3.2).toFixed(2) + 's');
      s.style.setProperty('--esp', (Math.random() * 3).toFixed(2) + 's');
      caja.appendChild(s);
    }
    document.body.appendChild(caja);

    /* ---------- 3. la magia al tocar ---------- */
    var magia = ['💋', '💙', '❄️', '✨', '🎄', '💋', '⭐', '💙'];
    var ultimo = 0;

    function reventar(x, y) {
      var ahora = Date.now();
      if (ahora - ultimo < 90) return;       // sin ametralladora
      ultimo = ahora;
      var cuantos = quieto ? 2 : 5;
      for (var i = 0; i < cuantos; i++) {
        var s = document.createElement('span');
        s.className = 'chispa';
        s.textContent = magia[(Math.random() * magia.length) | 0];
        s.style.left = x + 'px';
        s.style.top = y + 'px';
        s.style.setProperty('--dx', ((Math.random() - .5) * 150).toFixed(0) + 'px');
        s.style.setProperty('--dy', (-60 - Math.random() * 90).toFixed(0) + 'px');
        s.style.setProperty('--g1', ((Math.random() - .5) * 30).toFixed(0) + 'deg');
        s.style.setProperty('--g2', ((Math.random() - .5) * 90).toFixed(0) + 'deg');
        s.style.fontSize = (1.1 + Math.random() * 1.1).toFixed(2) + 'rem';
        s.style.animationDelay = (i * 45) + 'ms';
        document.body.appendChild(s);
        (function (n) { setTimeout(function () { n.remove(); }, 1500); })(s);
      }
    }

    /* pasivo y sin tocar el evento: los botones y el cuento siguen igual */
    document.addEventListener('pointerdown', function (e) {
      reventar(e.clientX, e.clientY);
    }, { passive: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
