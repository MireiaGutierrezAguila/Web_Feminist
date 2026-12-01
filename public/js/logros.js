/* Sistema de logros (idea de Mireia): el camino de neuronas de la cabecera y las medallas de las tarjetas de la portada.
   Lo hecho se guarda solo en este navegador (localStorage «feminist-logros» = { hechas: ['anuncios', …] }), siempre con try/catch.
   Cada actividad, al terminar, llama a window.FeministLogros.marcar('su-ruta') (la ruta es la de src/data/portada.json).
   Cada actividad cuenta una sola vez, y los puntos no cambian cuánto se avanza.
   Pendiente: el viento de polvo dorado (paso 3) y la sinapsis final con su cartel (paso 4). */
(function () {
  'use strict';
  var CLAVE = 'feminist-logros';

  function leer() {
    try {
      var d = JSON.parse(localStorage.getItem(CLAVE));
      if (d && Array.isArray(d.hechas)) { return d; }
    } catch (e) { /* sin acceso o datos estropeados: como si no hubiera nada hecho */ }
    return { hechas: [] };
  }

  function pintar() {
    var hechas = leer().hechas;
    // el camino: la neurona avanza un trozo igual por cada actividad hecha
    document.querySelectorAll('.logros-camino').forEach(function (c) {
      var acts = JSON.parse(c.dataset.actividades || '[]');
      // solo cuentan las actividades que existen ahora (si se quita alguna, no se pasa del final)
      var n = acts.filter(function (id) { return hechas.indexOf(id) >= 0; }).length, total = acts.length;
      c.style.setProperty('--pos', total ? n / total : 0);
      c.classList.toggle('completo', total > 0 && n === total);
      c.querySelector('.logros-txt').textContent = c.dataset.plantilla.replace('{n}', n).replace('{t}', total);
    });
    // las medallas de las tarjetas de la portada (y lo que dicen a los lectores de pantalla)
    document.querySelectorAll('[data-logro]').forEach(function (a) {
      var hecha = hechas.indexOf(a.dataset.logro) >= 0;
      a.classList.toggle('hecha', hecha);
      a.setAttribute('aria-label', a.dataset.etiqueta + (hecha ? ' · ' + a.dataset.hecha : ''));
    });
  }

  /* Marca una actividad como hecha. Devuelve true si es la primera vez (para que el paso 3 sepa si debe soplar el viento). */
  function marcar(id) {
    var d = leer();
    if (d.hechas.indexOf(id) >= 0) { return false; }
    d.hechas.push(id);
    try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) { /* sin guardar: la actividad sigue igual */ }
    pintar();
    return true;
  }

  window.FeministLogros = { marcar: marcar };
  pintar();
  // este script va en la cabecera: las tarjetas de la portada aún no existen, así que se repinta cuando ya está todo
  document.addEventListener('DOMContentLoaded', pintar);
  // las actividades se abren en otra pestaña: cuando allí se guarda algo, esta pestaña se pone al día sola
  window.addEventListener('storage', function (e) { if (e.key === CLAVE) { pintar(); } });
})();
