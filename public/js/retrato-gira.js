/* Retrato de la ficha que gira (idea de Mireia, 03-12-2026). Lo usan la ficha de la portada (js/ficha.js) y la página
   propia de cada mujer. La primera vez que se ve: a los 2 segundos enseña la foto real, 2 segundos después vuelve al
   dibujo y desde entonces solo gira al pulsarlo. */
(function () {
  window.retratoGira = function (boton) {
    var esperas = [];
    function girar(foto) { boton.setAttribute('aria-pressed', String(foto)); }
    // Si alguien pulsa antes de tiempo, se cancela el giro automático para que no se mueva solo mientras mira
    function parar() { esperas.forEach(clearTimeout); esperas = []; if (obs) { obs.disconnect(); } }
    var obs = null;
    boton.addEventListener('click', function () { parar(); girar(boton.getAttribute('aria-pressed') !== 'true'); });
    // Con «reducir movimiento» no gira solo
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { return; }
    obs = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) { return; }
      obs.disconnect();
      esperas = [setTimeout(function () { girar(true); }, 2000), setTimeout(function () { girar(false); }, 4600)]; // 0,6 s de giro + 2 s a la vista
    }, { threshold: 0.6 });
    obs.observe(boton);
  };
  // Los retratos que ya vienen escritos en la página (página propia de cada mujer)
  Array.prototype.forEach.call(document.querySelectorAll('.fa-giro'), window.retratoGira);
})();
