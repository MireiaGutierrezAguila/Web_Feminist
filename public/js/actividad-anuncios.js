/* Actividad «¿Qué anuncios te salen?» — PASO 1 (solo diseño): introducción, los dos móviles con «Anuncio 1» y el reloj quieto.
   Los botones «+ Anuncio», «Completar» y el reloj se programan en el paso 2; los resultados, en el paso 3.
   El idioma (window.IDIOMA) y los textos (window.TXT) los pone la página (src/pages/[lang]/actividades/anuncios.astro).
   Etiquetas en /data/anuncios-categorias.json. No se envía nada a ningún sitio. */
(function () {
  'use strict';
  var LANG = window.IDIOMA || 'es', T = window.TXT || {};
  function t(clave, datos) {
    var s = T[clave]; if (s === undefined) { return clave; }
    Object.keys(datos || {}).forEach(function (k) { s = s.replace('{' + k + '}', datos[k]); });
    return s;
  }
  function $(id) { return document.getElementById(id); }
  function el(tg, c, x) { var e = document.createElement(tg); if (c) { e.className = c; } if (x !== undefined) { e.textContent = x; } return e; }
  function L(o) { return (o && o[LANG]) || o.es; }

  var categorias = [];

  /* Tarjeta de un anuncio: «Anuncio n», botón ✕ y una etiqueta (botón que se marca) por categoría */
  function tarjetaAnuncio(n) {
    var li = el('li', 'anuncio'), cab = el('div', 'anuncio-cab'), ul = el('ul', 'etiquetas'), borrar = el('button', 'btn-borrar', '✕');
    cab.appendChild(el('h3', '', t('anuncio', { n: n })));
    borrar.type = 'button'; borrar.setAttribute('aria-label', t('borrar', { n: n }));
    cab.appendChild(borrar);
    ul.setAttribute('aria-label', t('etiquetasAria', { n: n }));
    categorias.forEach(function (c) {
      var item = el('li'), b = el('button', 'etiqueta', L(c));
      b.type = 'button'; b.dataset.id = c.id; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); });
      item.appendChild(b); ul.appendChild(item);
    });
    li.appendChild(cab); li.appendChild(ul);
    return li;
  }

  /* Botones de 1, 2 o 3 minutos: solo uno marcado; el número del reloj enseña el tiempo elegido */
  document.querySelectorAll('.btn-tiempo').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.btn-tiempo').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      $('relojNum').textContent = b.dataset.min + ':00';
    });
  });

  $('btnEmpezar').addEventListener('click', function () {
    $('pIntro').hidden = true; $('pJuego').hidden = false;
    $('pJuego').scrollIntoView({ block: 'start' });
  });

  fetch('/data/anuncios-categorias.json')
    .then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); })
    .then(function (d) {
      categorias = d.categorias;
      $('lista1').appendChild(tarjetaAnuncio(1));
      $('lista2').appendChild(tarjetaAnuncio(1));
      $('btnEmpezar').textContent = t('empezar'); $('btnEmpezar').disabled = false;
    })
    .catch(function () { $('msgError').textContent = t('errorCarga'); $('msgError').hidden = false; $('btnEmpezar').hidden = true; });
})();
