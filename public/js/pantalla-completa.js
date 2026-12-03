// Botón de pantalla completa de las actividades. Solo aparece en pantallas táctiles y si el navegador lo permite
// (en iPhone no se puede, así que allí no se enseña un botón que no haría nada).
(function () {
  var boton = document.querySelector('.btn-pantalla');
  if (!boton || !document.fullscreenEnabled || !window.matchMedia('(pointer: coarse)').matches) return;
  boton.hidden = false;
  boton.addEventListener('click', function () {
    var cambio = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    // Si el navegador se niega, se deja todo como estaba
    if (cambio && cambio.catch) cambio.catch(function () {});
  });
  // También cambia si se sale con el gesto de «atrás» o con una tecla
  document.addEventListener('fullscreenchange', function () {
    var activa = !!document.fullscreenElement;
    boton.classList.toggle('activa', activa);
    boton.setAttribute('aria-label', activa ? boton.dataset.salir : boton.dataset.entrar);
  });
})();
