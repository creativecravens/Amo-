/* idioma compartido entre las páginas */
(function(){
  "use strict";
  var EN = 'amo-en';
  try { if (localStorage.getItem(EN) === '1') document.documentElement.lang = 'en'; } catch(e){}

  document.addEventListener('DOMContentLoaded', function(){
    var bot = document.getElementById('idioma');
    if (!bot) return;
    function pintar(){
      var en = document.documentElement.lang === 'en';
      bot.textContent = en ? 'ES' : 'EN';
      bot.setAttribute('aria-label', en ? 'Cambiar a español' : 'Switch to English');
    }
    pintar();
    bot.addEventListener('click', function(){
      var en = document.documentElement.lang === 'en';
      document.documentElement.lang = en ? 'es-CR' : 'en';
      try { localStorage.setItem(EN, en ? '0' : '1'); } catch(e){}
      pintar();
      document.dispatchEvent(new CustomEvent('idioma'));
    });
  });
})();
