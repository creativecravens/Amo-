/* candado compartido: aviso de sitio en construcción sobre todas las páginas.
   Puerta escondida: 5 toques en el 🚧 muestran el campo.
   CLAVES va vacío a propósito: así no abre nadie hasta que Caro ponga la llave nueva. */
(function(){
  "use strict";
  var LLAVE = 'amo-abierto';
  var IDIOMA = 'amo-en';
  var CLAVES = [];

  function limpiar(t){
    return (t || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }

  function hoyTexto(){
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  var HOY = hoyTexto();

  /* se borra cualquier apertura vieja: nadie entra con lo de antes */
  try { localStorage.removeItem(LLAVE); } catch(e){}
  try { localStorage.removeItem('amo-dias'); } catch(e){}
  try { localStorage.removeItem('amo-ultimo'); } catch(e){}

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
    '.candado__icono{font-size:3.1rem;line-height:1;cursor:default;user-select:none;-webkit-user-select:none}',
    '.candado__estado{margin:.6rem 0 0;font-size:.78rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#FF8FA8}',
    '.candado__titulo{margin:.9rem 0 0;font-size:1.45rem;font-weight:800;color:#1E50C0;line-height:1.15;text-wrap:balance}',
    '.candado__texto{margin:.9rem 0 0;font-weight:600;color:#2F7FD8;text-wrap:balance}',
    '.candado__plazo{margin:1rem auto 0;display:inline-block;background:#EFF6FF;border:2px dashed #7DB9F3;border-radius:1rem;',
    'padding:.5rem .9rem;font-weight:800;color:#1E50C0;font-size:.95rem}',
    '.candado__firma{margin:1.2rem 0 0;font-size:.9rem;font-weight:700;color:#7DB9F3}',
    '.candado__puerta{display:none}',
    '.candado__puerta.visible{display:block}',
    '.candado__campo{display:block;width:100%;margin-top:1.3rem;padding:.85rem 1rem;text-align:center;',
    'font:inherit;font-weight:700;color:#0E2A5C;background:#F2F8FF;border:3px solid #CFE7FC;border-radius:1.1rem}',
    '.candado__campo:focus{outline:3px solid #FF8FA8;outline-offset:2px;border-color:#7DB9F3}',
    '.candado__boton{width:100%;margin-top:.7rem;padding:.9rem 1rem;font:inherit;font-weight:800;font-size:1.1rem;',
    'color:#fff;background:#1E50C0;border:0;border-radius:1.2rem;cursor:pointer;box-shadow:0 8px 18px rgba(14,42,92,.18);',
    'transition:transform .18s ease}',
    '.candado__boton:hover{transform:scale(1.03)}',
    '.candado__error{margin:.7rem 0 0;min-height:1.4rem;font-weight:700;color:#FF8FA8}',
    '.candado__idioma{margin-top:1.1rem;font:inherit;font-weight:700;font-size:.9rem;color:#2F7FD8;',
    'background:transparent;border:0;cursor:pointer;text-decoration:underline}',
    '.candado__tiembla{animation:candadoTiembla .3s}',
    '@keyframes candadoTiembla{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}',
    '@media (prefers-reduced-motion:reduce){.candado__tiembla{animation:none}}'
  ].join('');
  (document.head || raiz).appendChild(estilo);

  var texto = {
    es: {
      estado: 'Error de proyecto',
      titulo: 'Sitio en construcción',
      cuerpo: 'El sitio está temporalmente fuera de línea mientras se corrige una falla en el procesamiento de datos. Varias partes del sitio estaban intercambiando información de forma incorrecta, así que el contenido se tiene que reconstruir y verificar antes de volver a publicarse.',
      plazo: 'Entre 5 y 6 días',
      firma: 'Gracias por la paciencia. 💙',
      campo: 'la llave',
      boton: 'Abrir',
      error: 'Esa no es.',
      idioma: 'English'
    },
    en: {
      estado: 'Project error',
      titulo: 'Site under construction',
      cuerpo: 'This site is temporarily offline while a fault in data processing is corrected. Several parts of the site were passing information between each other incorrectly, so the content has to be rebuilt and verified before it is published again.',
      plazo: '5 to 6 days',
      firma: 'Thanks for your patience. 💙',
      campo: 'the key',
      boton: 'Open',
      error: 'Not that one.',
      idioma: 'Español'
    }
  };

  function enIngles(){
    try { return localStorage.getItem(IDIOMA) === '1'; } catch(e){ return false; }
  }

  function montar(){
    if (document.getElementById('candado')) return;

    var capa = document.createElement('div');
    capa.id = 'candado';
    capa.innerHTML = '<form class="candado__caja" novalidate>' +
      '<div class="candado__icono" aria-hidden="true">🚧</div>' +
      '<p class="candado__estado"></p>' +
      '<h1 class="candado__titulo"></h1>' +
      '<p class="candado__texto"></p>' +
      '<p class="candado__plazo"></p>' +
      '<p class="candado__firma"></p>' +
      '<div class="candado__puerta">' +
      '<input class="candado__campo" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">' +
      '<button class="candado__boton" type="submit"></button>' +
      '<p class="candado__error" role="alert" aria-live="polite"></p>' +
      '</div>' +
      '<button class="candado__idioma" type="button"></button>' +
      '</form>';
    raiz.appendChild(capa);

    var forma  = capa.querySelector('form');
    var icono  = capa.querySelector('.candado__icono');
    var estado = capa.querySelector('.candado__estado');
    var titulo = capa.querySelector('.candado__titulo');
    var cuerpo = capa.querySelector('.candado__texto');
    var plazo  = capa.querySelector('.candado__plazo');
    var firma  = capa.querySelector('.candado__firma');
    var puerta = capa.querySelector('.candado__puerta');
    var campo  = capa.querySelector('.candado__campo');
    var boton  = capa.querySelector('.candado__boton');
    var error  = capa.querySelector('.candado__error');
    var cambio = capa.querySelector('.candado__idioma');

    function pintar(){
      var t = enIngles() ? texto.en : texto.es;
      estado.textContent = t.estado;
      titulo.textContent = t.titulo;
      cuerpo.textContent = t.cuerpo;
      plazo.textContent = t.plazo;
      firma.textContent = t.firma;
      campo.placeholder = t.campo;
      campo.setAttribute('aria-label', t.campo);
      boton.textContent = t.boton;
      cambio.textContent = t.idioma;
      error.textContent = '';
    }
    pintar();

    /* puerta escondida: 5 toques seguidos en el 🚧 */
    var toques = 0, reloj = null;
    icono.addEventListener('click', function(){
      toques++;
      clearTimeout(reloj);
      reloj = setTimeout(function(){ toques = 0; }, 1600);
      if (toques >= 5){
        toques = 0;
        puerta.classList.add('visible');
        campo.focus();
      }
    });

    cambio.addEventListener('click', function(){
      var en = enIngles();
      try { localStorage.setItem(IDIOMA, en ? '0' : '1'); } catch(e){}
      raiz.lang = en ? 'es-CR' : 'en';
      pintar();
    });

    forma.addEventListener('submit', function(ev){
      ev.preventDefault();
      if (CLAVES.length && CLAVES.indexOf(limpiar(campo.value)) !== -1){
        try { localStorage.setItem(LLAVE, HOY); } catch(e){}
        raiz.removeAttribute('data-candado');
        capa.remove();
        estilo.remove();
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
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', montar);
  } else {
    montar();
  }
})();
