/* Sistema de logros — PASO 1: coloca la neurona del camino según las actividades hechas.
   Lo hecho se guarda solo en este navegador (localStorage «feminist-logros» = { hechas: ['anuncios', …] }), siempre con try/catch.
   Marcar una actividad como hecha, las medallas, el viento de polvo dorado y la sinapsis llegan en los pasos 2, 3 y 4. */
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
    document.querySelectorAll('.logros-camino').forEach(function (c) {
      var acts = JSON.parse(c.dataset.actividades || '[]');
      // solo cuentan las actividades que existen ahora (si se quita alguna, no se pasa del final)
      var n = acts.filter(function (id) { return hechas.indexOf(id) >= 0; }).length, total = acts.length;
      c.style.setProperty('--pos', total ? n / total : 0);
      c.classList.toggle('completo', total > 0 && n === total);
      c.querySelector('.logros-txt').textContent = c.dataset.plantilla.replace('{n}', n).replace('{t}', total);
    });
  }

  pintar();
  // las actividades se abren en otra pestaña: cuando allí se guarda algo, esta pestaña se pone al día sola
  window.addEventListener('storage', function (e) { if (e.key === CLAVE) { pintar(); } });
})();
