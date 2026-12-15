/* candado compartido: pide el nombre antes de mostrar la cartica */
(function(){
  "use strict";
  var LLAVE = 'amo-abierto';
  var IDIOMA = 'amo-en';
  var CLAVES = [
    'tehamordidounperro', 'teamordidounperro',
    'tehamordidoelperro', 'teamordidoelperro',
    'tehamordiounperro',  'teamordiounperro',
    'tehamordidoalgunperro'
  ];

  function limpiar(t){
    return (t || '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }

  var BASE = 4;
  var TOPE = 12;

  function hoyTexto(){
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  var HOY = hoyTexto();

  var dias = 0, ultimo = '', estrena = false;
  try {
    dias = parseInt(localStorage.getItem('amo-dias'), 10) || 0;
    ultimo = localStorage.getItem('amo-ultimo') || '';
  } catch(e){}
  if (ultimo !== HOY){
    estrena = dias > 0;
    dias = dias + 1;
    try {
      localStorage.setItem('amo-dias', String(dias));
      localStorage.setItem('amo-ultimo', HOY);
    } catch(e){}
  }
  var GANADAS = Math.min(BASE + (dias - 1), TOPE);

  var abierto = false;
  try { abierto = localStorage.getItem(LLAVE) === HOY; } catch(e){}
  if (abierto) return;

  var raiz = document.documentElement;
  raiz.setAttribute('data-candado', '1');

  var estilo = document.createElement('style');
  estilo.textContent = [
    '@font-face{font-family:"Shantell Sans";font-style:normal;font-weight:300 800;font-display:swap;src:url(fonts/shantell-sans.woff2) format("woff2")}',
    'html[data-candado="1"]{overflow:hidden}',
    'html[data-candado="1"] body{visibility:hidden!important}',
    '#candado{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:1.4rem;',
    'background:radial-gradient(130% 90% at 50% 0%,#CFE7FC 0%,#F2F8FF 60%,#F2F8FF 100%);',
    'color:#0E2A5C;font-family:"Shantell Sans","Comic Sans MS","Segoe Print",system-ui,sans-serif;',
    'font-size:1.0625rem;line-height:1.55;text-align:center}',
    '#candado *{box-sizing:border-box}',
    '.candado__caja{width:100%;max-width:23rem;background:#fff;border:3px solid #CFE7FC;border-radius:1.6rem;',
    'padding:2rem 1.3rem 1.6rem;box-shadow:0 14px 34px rgba(14,42,92,.16)}',
    '.candado__icono{font-size:3.1rem;line-height:1;animation:candadoLatido 2.4s ease-in-out infinite}',
    '@keyframes candadoLatido{0%,100%{transform:scale(1)}50%{transform:scale(1.09)}}',
    '.candado__titulo{margin:.9rem 0 0;font-size:1.45rem;font-weight:800;color:#1E50C0;line-height:1.15;text-wrap:balance}',
    '.candado__pie{margin:.6rem 0 0;font-weight:600;color:#2F7FD8;text-wrap:balance}',
    '.candado__pista{margin:.9rem auto 0;display:inline-block;background:#EFF6FF;border:2px dashed #7DB9F3;border-radius:1rem;padding:.5rem .9rem;font-weight:800;color:#1E50C0;letter-spacing:.06em;font-size:.95rem}',
    '.candado__campo{display:block;width:100%;margin-top:1.4rem;padding:.85rem 1rem;text-align:center;',
    'font:inherit;font-weight:700;color:#0E2A5C;background:#F2F8FF;border:3px solid #CFE7FC;border-radius:1.1rem}',
    '.candado__campo:focus{outline:3px solid #FF8FA8;outline-offset:2px;border-color:#7DB9F3}',
    '.candado__boton{width:100%;margin-top:.8rem;padding:.9rem 1rem;font:inherit;font-weight:800;font-size:1.1rem;',
    'color:#fff;background:#1E50C0;border:0;border-radius:1.2rem;cursor:pointer;box-shadow:0 8px 18px rgba(14,42,92,.18);',
    'transition:transform .18s ease}',
    '.candado__boton:hover{transform:scale(1.03)}',
    '.candado__error{margin:.8rem 0 0;min-height:1.4rem;font-weight:700;color:#FF8FA8}',
    '.candado__idioma{margin-top:1.1rem;font:inherit;font-weight:700;font-size:.9rem;color:#2F7FD8;',
    'background:transparent;border:0;cursor:pointer;text-decoration:underline}',
    '.candado__tiembla{animation:candadoTiembla .3s}',
    '@keyframes candadoTiembla{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}',
    '.candado__ganado{margin:1.5rem 0 0;font-size:.78rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#7DB9F3}',
    '.candado__puntos{display:flex;gap:.38rem;justify-content:center;align-items:center;margin-top:.55rem;flex-wrap:wrap}',
    '.candado__punto{width:.72rem;height:.72rem;border-radius:50%;background:#E6F0FB;box-shadow:inset 0 0 0 2px #DCEAF9}',
    '.candado__punto--si{background:#1E50C0;box-shadow:0 2px 6px rgba(30,80,192,.35)}',
    '.candado__punto--nuevo{animation:candadoEnciende 1.6s ease-out 1}',
    '@keyframes candadoEnciende{0%{transform:scale(.3);background:#E6F0FB;box-shadow:0 0 0 0 rgba(30,80,192,.55)}',
    '45%{transform:scale(1.45);background:#1E50C0;box-shadow:0 0 0 .55rem rgba(30,80,192,0)}',
    '100%{transform:scale(1);background:#1E50C0}}',
    '.candado__mas{font-weight:800;color:#7DB9F3;font-size:1rem;line-height:1;margin-left:.15rem}',
    '.candado__estrena{margin:.9rem 0 0;font-size:.92rem;font-weight:800;color:#1E50C0;text-wrap:balance}',
    '.candado__nota{margin:1.2rem 0 0;font-size:.86rem;font-weight:600;color:#7DB9F3;text-wrap:balance}',
    '.candado__premio{font-size:1.5rem;font-weight:800;color:#1E50C0;line-height:1.3;white-space:pre-line;text-wrap:balance;padding:2.4rem .5rem}',
    '@media (prefers-reduced-motion:reduce){.candado__icono,.candado__tiembla{animation:none}}'
  ].join('');
  (document.head || raiz).appendChild(estilo);

  var texto = {
    es: {
      titulo: '¿Te ha mordido un perro? 🐕',
      pie: 'Vos sabés cuál es la pregunta. Escribila completa y se abre.',
      pista: '🐕 🦷 ❓  te ha m_____ un p____',
      ganado: 'lo que llevás ganado',
      campo: 'escribí la pregunta completa',
      boton: 'Probá',
      nota: 'Todo se abre con su tiempo. Y todavía falta mucho por escribir.',
      estrena: 'Se encendió una más desde la última vez que viniste.',
      error: 'Mmm. Esa no es. Acordate del perro. \uD83D\uDC15',
      premio: 'Abriste esta.\nNo todas.',
      idioma: 'English',
      etiqueta: 'La llave es la pregunta del perro'
    },
    en: {
      titulo: 'Has a dog bitten you? 🐕',
      pie: 'You know the question. Type it out in Spanish, whole, and it opens.',
      pista: '🐕 🦷 ❓  te ha m_____ un p____',
      ganado: 'what you have earned so far',
      campo: 'type the whole question',
      boton: 'Try',
      nota: 'Everything opens in its own time. And there is still so much left to write.',
      estrena: 'One more lit up since the last time you came.',
      error: 'Mmm. Not that one. Remember the dog. \uD83D\uDC15',
      premio: 'You opened this one.\nNot all of them.',
      idioma: 'Español',
      etiqueta: 'The key is the dog question'
    }
  };

  function enIngles(){
    try { return localStorage.getItem(IDIOMA) === '1'; } catch(e){ return false; }
  }

  function montar(){
    if (document.getElementById('candado')) return;

    var capa = document.createElement('div');
    capa.id = 'candado';
    var puntos = '';
    for (var i = 0; i < 12; i++){
      var cls = 'candado__punto';
      if (i < GANADAS) cls += ' candado__punto--si';
      if (estrena && i === GANADAS - 1) cls += ' candado__punto--nuevo';
      puntos += '<span class="' + cls + '"></span>';
    }
    puntos += '<span class="candado__mas">?</span>';

    capa.innerHTML = '<form class="candado__caja" novalidate>' +
      '<div class="candado__icono" aria-hidden="true">🔒💙</div>' +
      '<h1 class="candado__titulo"></h1>' +
      '<p class="candado__pie"></p>' +
      '<p class="candado__pista" aria-hidden="true"></p>' +
      '<p class="candado__ganado"></p>' +
      '<div class="candado__puntos" aria-hidden="true">' + puntos + '</div>' +
      '<input class="candado__campo" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">' +
      '<button class="candado__boton" type="submit"></button>' +
      '<p class="candado__error" role="alert" aria-live="polite"></p>' +
      '<p class="candado__estrena"></p>' +
      '<p class="candado__nota"></p>' +
      '<button class="candado__idioma" type="button"></button>' +
      '</form>';
    raiz.appendChild(capa);

    var forma  = capa.querySelector('form');
    var titulo = capa.querySelector('.candado__titulo');
    var pie    = capa.querySelector('.candado__pie');
    var pista  = capa.querySelector('.candado__pista');
    var campo  = capa.querySelector('.candado__campo');
    var boton  = capa.querySelector('.candado__boton');
    var error  = capa.querySelector('.candado__error');
    var cambio = capa.querySelector('.candado__idioma');
    var ganado = capa.querySelector('.candado__ganado');
    var nota   = capa.querySelector('.candado__nota');
    var brote  = capa.querySelector('.candado__estrena');

    function pintar(){
      var t = enIngles() ? texto.en : texto.es;
      titulo.textContent = t.titulo;
      pie.textContent = t.pie;
      if (pista) pista.textContent = t.pista;
      campo.placeholder = t.campo;
      campo.setAttribute('aria-label', t.etiqueta);
      ganado.textContent = t.ganado;
      nota.textContent = t.nota;
      brote.textContent = estrena ? t.estrena : '';
      boton.textContent = t.boton;
      cambio.textContent = t.idioma;
      error.textContent = '';
    }
    pintar();

    cambio.addEventListener('click', function(){
      var en = enIngles();
      try { localStorage.setItem(IDIOMA, en ? '0' : '1'); } catch(e){}
      raiz.lang = en ? 'es-CR' : 'en';
      pintar();
      campo.focus();
    });

    forma.addEventListener('submit', function(ev){
      ev.preventDefault();
      if (CLAVES.indexOf(limpiar(campo.value)) !== -1){
        try { localStorage.setItem(LLAVE, HOY); } catch(e){}
        var bien = enIngles() ? texto.en : texto.es;
        forma.innerHTML = '<div class="candado__icono" aria-hidden="true">💙</div>' +
                          '<p class="candado__premio"></p>';
        forma.querySelector('.candado__premio').textContent = bien.premio;
        setTimeout(function(){
          raiz.removeAttribute('data-candado');
          capa.remove();
          estilo.remove();
        }, 2200);
        return;
      }
      var t = enIngles() ? texto.en : texto.es;
      error.textContent = t.error;
      campo.value = '';
      campo.focus();
      forma.classList.remove('candado__tiembla');
      void forma.offsetWidth;
      forma.classList.add('candado__tiembla');
    });

    campo.focus();
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', montar);
  } else {
    montar();
  }
})();
