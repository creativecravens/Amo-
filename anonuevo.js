/* ===== Año Nuevo en la cartica =====
   Confeti cayendo, fuegos artificiales de vez en cuando, estrellitas
   que titilan en las orillas, y una explosión de brillos cuando se
   toca la pantalla. Todo lleva pointer-events:none y los oyentes son
   pasivos, así que los botones, las pestañas y el cuento siguen
   funcionando igual. */
(function () {
  'use strict';

  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raiz = document.documentElement;

  /* la paleta de la cartica: oro, celeste, rey, rubor y blanco */
  var COLORES_CLARO = ['#CFA94F', '#7DB9F3', '#1E50C0', '#FF8FA8', '#2F7FD8'];
  var COLORES_OSCURO = ['#D6AE55', '#CFE7FC', '#7DB9F3', '#FF8FA8', '#FFFFFF'];

  function esOscura() {
    var c = getComputedStyle(document.body).backgroundColor ||
            getComputedStyle(raiz).backgroundColor || '';
    var n = c.match(/\d+/g);
    if (!n) return false;
    return (0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2]) < 128;
  }

  function arrancar() {
    var oscura = esOscura();
    var tinta = oscura ? COLORES_OSCURO : COLORES_CLARO;

    /* ---------- 1. el confeti y los fuegos ---------- */
    if (!quieto) {
      var lienzo = document.createElement('canvas');
      lienzo.id = 'fiesta';
      lienzo.setAttribute('aria-hidden', 'true');
      document.body.appendChild(lienzo);
      var cx = lienzo.getContext('2d');
      var W = 0, H = 0, dpr = 1, papel = [], luces = [], raf = 0, antes = 0, desplaza = 0, proximo = 2200;

      function medir() {
        W = window.innerWidth; H = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
        lienzo.style.width = W + 'px'; lienzo.style.height = H + 'px';
        cx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var cuantos = Math.max(22, Math.min(54, Math.round(W * H / 20000)));
        papel.length = 0;
        for (var i = 0; i < cuantos; i++) papel.push(nuevo(true));
      }
      function nuevo(primera) {
        return {
          x: Math.random() * W,
          y: primera ? Math.random() * H : -14,
          an: 3 + Math.random() * 5,
          al: 6 + Math.random() * 7,
          v: 26 + Math.random() * 46,
          g: Math.random() * Math.PI * 2,
          vg: 1.4 + Math.random() * 3,
          a: Math.random() * Math.PI * 2,
          va: .5 + Math.random() * 1.1,
          am: 8 + Math.random() * 20,
          c: tinta[(Math.random() * tinta.length) | 0]
        };
      }

      /* un fuego artificial: un puñado de chispas que suben y caen */
      function fuego(x, y, color) {
        var n = 22 + ((Math.random() * 10) | 0);
        for (var i = 0; i < n; i++) {
          var ang = (Math.PI * 2 * i) / n + Math.random() * .22;
          var rap = 60 + Math.random() * 120;
          luces.push({
            x: x, y: y,
            vx: Math.cos(ang) * rap, vy: Math.sin(ang) * rap,
            vida: 0, fin: .9 + Math.random() * .5,
            r: 1.3 + Math.random() * 1.6,
            c: color
          });
        }
      }

      function cuadro(t) {
        raf = requestAnimationFrame(cuadro);
        var dt = Math.min((t - antes) / 1000, .06); antes = t;
        if (dt <= 0) return;
        cx.clearRect(0, 0, W, H);

        /* confeti */
        for (var i = 0; i < papel.length; i++) {
          var p = papel[i];
          p.y += p.v * dt + desplaza;
          p.a += p.va * dt;
          p.g += p.vg * dt;
          var x = p.x + Math.sin(p.a) * p.am;
          if (p.y - p.al > H) { papel[i] = nuevo(false); continue; }
          cx.save();
          cx.translate(x, p.y);
          cx.rotate(p.g);
          /* el papelito gira, así que se ve más angosto de canto */
          cx.globalAlpha = oscura ? .92 : .82;
          cx.fillStyle = p.c;
          cx.fillRect(-p.an / 2, -p.al / 2, p.an * Math.abs(Math.cos(p.g * .8)) + .6, p.al);
          cx.restore();
        }

        /* fuegos artificiales cada tanto, arriba de la pantalla */
        proximo -= dt * 1000;
        if (proximo <= 0 && luces.length < 180) {
          fuego(W * (.15 + Math.random() * .7), H * (.08 + Math.random() * .32),
                tinta[(Math.random() * tinta.length) | 0]);
          proximo = 2600 + Math.random() * 3400;
        }
        for (var k = luces.length - 1; k >= 0; k--) {
          var l = luces[k];
          l.vida += dt;
          if (l.vida >= l.fin) { luces.splice(k, 1); continue; }
          l.vy += 110 * dt;                 // la gravedad las va bajando
          l.vx *= (1 - .9 * dt); l.vy *= (1 - .55 * dt);
          l.x += l.vx * dt; l.y += l.vy * dt;
          cx.globalAlpha = (1 - l.vida / l.fin) * (oscura ? 1 : .85);
          cx.fillStyle = l.c;
          cx.beginPath(); cx.arc(l.x, l.y, l.r, 0, 6.2832); cx.fill();
        }

        cx.globalAlpha = 1;
        desplaza *= .86;
      }

      medir();
      var temp;
      window.addEventListener('resize', function () {
        clearTimeout(temp); temp = setTimeout(medir, 180);
      });
      /* al bajar la página el confeti se apura un poquito */
      var yAntes = window.scrollY;
      window.addEventListener('scroll', function () {
        var d = window.scrollY - yAntes; yAntes = window.scrollY;
        desplaza = Math.max(-7, Math.min(7, desplaza + d * .013));
      }, { passive: true });

      function corre() { if (!raf) { antes = performance.now(); raf = requestAnimationFrame(cuadro); } }
      function para() { cancelAnimationFrame(raf); raf = 0; }
      document.addEventListener('visibilitychange', function () {
        document.hidden ? para() : corre();
      });
      corre();

      /* al tocar, un fuego artificial justo ahí */
      window.__fiestaFuego = fuego;
      window.__fiestaTinta = tinta;
    }

    /* ---------- 2. las estrellitas de las orillas ---------- */
    var caja = document.createElement('div');
    caja.className = 'brillos';
    caja.setAttribute('aria-hidden', 'true');
    var dibujos = ['\u2728', '\u2726', '\u2728', '\u2b50', '\u2727', '\u2728', '\u2726'];
    var sitios = [
      [3, 9, 1.4], [93, 16, 1.05], [7, 34, .9], [90, 46, 1.3],
      [4, 62, 1.15], [94, 72, .88], [8, 86, 1.35], [91, 93, 1]
    ];
    for (var k2 = 0; k2 < sitios.length; k2++) {
      var s = document.createElement('span');
      s.className = 'brillo';
      s.textContent = dibujos[k2 % dibujos.length];
      s.style.left = sitios[k2][0] + '%';
      s.style.top = sitios[k2][1] + '%';
      s.style.fontSize = sitios[k2][2] + 'rem';
      s.style.setProperty('--dur', (3.2 + Math.random() * 3.4).toFixed(2) + 's');
      s.style.setProperty('--esp', (Math.random() * 3).toFixed(2) + 's');
      caja.appendChild(s);
    }
    document.body.appendChild(caja);

    /* ---------- 3. la magia al tocar ---------- */
    var magia = ['🎉', '✨', '🥂', '💙', '💋', '🎊', '⭐', '✨'];
    var ultimo = 0;

    function reventar(x, y) {
      var ahora = Date.now();
      if (ahora - ultimo < 90) return;       // sin ametralladora
      ultimo = ahora;

      if (window.__fiestaFuego) {
        var t = window.__fiestaTinta;
        window.__fiestaFuego(x, y, t[(Math.random() * t.length) | 0]);
      }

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
