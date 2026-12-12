/* candado compartido: pide el nombre antes de mostrar la cartica */
(function(){
  "use strict";
  var LLAVE = 'amo-abierto';
  var IDIOMA = 'amo-en';
  var CLAVE = 'carolina';

  function limpiar(t){
    return (t || '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/\s+/g, '')
      .toLowerCase();
  }

  var abierto = false;
  try { abierto = localStorage.getItem(LLAVE) === '1'; } catch(e){}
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
    '@media (prefers-reduced-motion:reduce){.candado__icono,.candado__tiembla{animation:none}}'
  ].join('');
  (document.head || raiz).appendChild(estilo);

  var texto = {
    es: {
      titulo: 'Esta cartica tiene candado',
      pie: 'Pon\u00e9 mi nombre para entrar, mi amor.',
      campo: 'mi nombre',
      boton: 'Entrar',
      error: 'Mmm, ese no es. Prob\u00e1 otra vez. 💙',
      idioma: 'English',
      etiqueta: 'La llave es mi nombre'
    },
    en: {
      titulo: 'This little letter is locked',
      pie: 'Type my name to come in, my love.',
      campo: 'my name',
      boton: 'Come in',
      error: 'Mmm, not that one. Try again. 💙',
      idioma: 'Espa\u00f1ol',
      etiqueta: 'The key is my name'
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
      '<div class="candado__icono" aria-hidden="true">🔒💙</div>' +
      '<h1 class="candado__titulo"></h1>' +
      '<p class="candado__pie"></p>' +
      '<input class="candado__campo" type="password" autocomplete="off" autocapitalize="off" spellcheck="false">' +
      '<button class="candado__boton" type="submit"></button>' +
      '<p class="candado__error" role="alert" aria-live="polite"></p>' +
      '<button class="candado__idioma" type="button"></button>' +
      '</form>';
    raiz.appendChild(capa);

    var forma  = capa.querySelector('form');
    var titulo = capa.querySelector('.candado__titulo');
    var pie    = capa.querySelector('.candado__pie');
    var campo  = capa.querySelector('.candado__campo');
    var boton  = capa.querySelector('.candado__boton');
    var error  = capa.querySelector('.candado__error');
    var cambio = capa.querySelector('.candado__idioma');

    function pintar(){
      var t = enIngles() ? texto.en : texto.es;
      titulo.textContent = t.titulo;
      pie.textContent = t.pie;
      campo.placeholder = t.campo;
      campo.setAttribute('aria-label', t.etiqueta);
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
      if (limpiar(campo.value) === CLAVE){
        try { localStorage.setItem(LLAVE, '1'); } catch(e){}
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

    campo.focus();
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', montar);
  } else {
    montar();
  }
})();
