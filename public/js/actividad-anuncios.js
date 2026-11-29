/* Actividad «¿Qué anuncios te salen?» — PASOS 1 y 2: introducción, apuntar anuncios en los dos móviles y reloj de arena.
   Los resultados (gráficos y preguntas) se programan en el paso 3.
   El idioma (window.IDIOMA) y los textos (window.TXT) los pone la página (src/pages/[lang]/actividades/anuncios.astro).
   Etiquetas en /data/anuncios-categorias.json. No se envía nada a ningún sitio: lo apuntado solo se guarda en este navegador. */
(function () {
  'use strict';
  var LANG = window.IDIOMA || 'es', T = window.TXT || {};
  var CLAVE = 'feminist-anuncios';   // nombre con el que se guarda en localStorage
  function t(clave, datos) {
    var s = T[clave]; if (s === undefined) { return clave; }
    Object.keys(datos || {}).forEach(function (k) { s = s.replace('{' + k + '}', datos[k]); });
    return s;
  }
  function $(id) { return document.getElementById(id); }
  function el(tg, c, x) { var e = document.createElement(tg); if (c) { e.className = c; } if (x !== undefined) { e.textContent = x; } return e; }
  function L(o) { return (o && o[LANG]) || o.es; }

  var categorias = [];
  /* Estado: en qué ronda estamos (1 = su móvil, 2 = tu móvil, 3 = las dos completadas)
     y, por cada móvil, una lista de anuncios; cada anuncio es la lista de ids de etiquetas marcadas.
     «fin» = ya se ha acabado el tiempo en esta ronda (o se ha pulsado «Terminar el tiempo»): activa «Guardar resultados». */
  var estado = { ronda: 1, minutos: 1, fin: false, anuncios: { 1: [[]], 2: [[]] } };

  /* ---------- Guardar y recuperar (try/catch: en modo privado o con datos bloqueados puede fallar) ---------- */
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* sin guardar: la actividad sigue funcionando */ }
  }
  function recuperar() {
    try {
      var g = JSON.parse(localStorage.getItem(CLAVE));
      // solo se recupera si tiene la forma esperada; si no, se empieza de cero
      if (g && (g.ronda === 1 || g.ronda === 2) && g.anuncios && Array.isArray(g.anuncios[1]) && Array.isArray(g.anuncios[2])) {
        estado = g;
        if ([1, 2, 3].indexOf(estado.minutos) < 0) { estado.minutos = 1; }
        estado.fin = estado.fin === true;
      }
    } catch (e) { /* datos estropeados o sin acceso: se empieza de cero */ }
  }

  /* ---------- Los anuncios de un móvil ---------- */
  function hecho(m) { return estado.ronda > m; }   // ese móvil ya se ha completado

  /* Tarjeta de un anuncio: «Anuncio n», botón ✕ y una etiqueta (botón que se marca) por categoría */
  function tarjetaAnuncio(m, i) {
    var n = i + 1, marcadas = estado.anuncios[m][i];
    var li = el('li', 'anuncio'), cab = el('div', 'anuncio-cab'), ul = el('ul', 'etiquetas'), borrar = el('button', 'btn-borrar', '✕');
    cab.appendChild(el('h3', '', t('anuncio', { n: n })));
    borrar.type = 'button'; borrar.setAttribute('aria-label', t('borrar', { n: n })); borrar.disabled = hecho(m);
    borrar.addEventListener('click', function () { borrarAnuncio(m, i); });
    cab.appendChild(borrar);
    ul.setAttribute('aria-label', t('etiquetasAria', { n: n }));
    categorias.forEach(function (c) {
      var item = el('li'), b = el('button', 'etiqueta', L(c));
      b.type = 'button'; b.dataset.id = c.id; b.disabled = hecho(m);
      b.setAttribute('aria-pressed', marcadas.indexOf(c.id) >= 0 ? 'true' : 'false');
      b.addEventListener('click', function () {
        var pos = marcadas.indexOf(c.id);
        if (pos >= 0) { marcadas.splice(pos, 1); } else { marcadas.push(c.id); }
        b.setAttribute('aria-pressed', pos >= 0 ? 'false' : 'true');
        guardar();
      });
      item.appendChild(b); ul.appendChild(item);
    });
    li.appendChild(cab); li.appendChild(ul);
    return li;
  }

  /* Vuelve a dibujar la lista entera: así, al borrar uno, los demás se renumeran solos (Anuncio 1, 2, 3…) */
  function pintarLista(m) {
    var lista = $('lista' + m);
    lista.textContent = '';
    estado.anuncios[m].forEach(function (_, i) { lista.appendChild(tarjetaAnuncio(m, i)); });
  }

  function nuevoAnuncio(m) {
    estado.anuncios[m].push([]);
    guardar(); pintarLista(m);
    // baja la lista hasta el anuncio nuevo y pone el foco en su primera etiqueta, para seguir apuntando
    var lista = $('lista' + m), ultimo = lista.lastElementChild;
    lista.scrollTop = lista.scrollHeight;
    if (ultimo) { ultimo.querySelector('.etiqueta').focus({ preventScroll: true }); }
  }

  function borrarAnuncio(m, i) {
    estado.anuncios[m].splice(i, 1);
    guardar(); pintarLista(m);
    $('nuevo' + m).focus();   // el botón borrado ya no existe: el foco va a «+ Anuncio»
  }

  /* Aplica la ronda a los móviles: el de la ronda se puede usar; el siguiente espera; el anterior queda «hecho» */
  function pintarRonda() {
    [1, 2].forEach(function (m) {
      var movil = $('movil' + m);
      movil.classList.toggle('espera', estado.ronda < m);
      movil.classList.toggle('hecho', hecho(m));
      // un móvil que espera no se puede tocar ni con el teclado
      if (estado.ronda < m) { movil.querySelector('.pant').setAttribute('inert', ''); } else { movil.querySelector('.pant').removeAttribute('inert'); }
      pintarLista(m);
    });
    pintarGuardar();
  }

  /* «Guardar resultados» de la ronda: apagado (con su nota) hasta que acaba el tiempo */
  function pintarGuardar() {
    if (estado.ronda <= 2) {
      $('completar' + estado.ronda).disabled = !estado.fin;
      $('nota' + estado.ronda).hidden = estado.fin;
    }
    $('btnTerminar').disabled = estado.fin;
  }

  function completar(m) {
    estado.ronda = m + 1; estado.fin = false;
    guardar(); pintarRonda(); reiniciarReloj();
    if (m === 1) {
      // pasa a «Tu móvil»: se lleva la vista y el foco a su pantalla
      $('movil2').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      $('tit2').focus({ preventScroll: true });
    }
    // m === 2: los resultados llegan en el paso 3
  }

  /* ---------- Reloj de arena ---------- */
  var intervalo = null, finReloj = 0;
  var arenas = document.querySelectorAll('.arena-arriba, .arena-abajo');

  function formato(seg) { return Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0'); }

  /* Vuelve la arena arriba: se quita la animación, se obliga al navegador a «verlo» y se vuelve a poner */
  function reiniciarArena() {
    arenas.forEach(function (r) { r.style.animation = 'none'; });
    void $('reloj').offsetWidth;
    arenas.forEach(function (r) { r.style.animation = ''; });
  }

  function bloquearControles(si) {
    document.querySelectorAll('.btn-tiempo').forEach(function (b) { b.disabled = si; });
    $('btnReloj').disabled = si;
  }

  function reiniciarReloj() {
    clearInterval(intervalo); intervalo = null;
    $('reloj').classList.remove('corriendo', 'acabado');
    reiniciarArena();
    $('relojNum').textContent = formato(estado.minutos * 60);
    $('relojAviso').textContent = '';
    bloquearControles(false);
    pintarGuardar();
  }

  /* Se acaba el tiempo (solo o con «Terminar el tiempo»): arena abajo, «¡Tiempo!» y se activa «Guardar resultados».
     Se puede seguir apuntando anuncios y también volver a empezar el reloj. */
  function acabarTiempo() {
    clearInterval(intervalo); intervalo = null;
    $('reloj').classList.remove('corriendo');
    $('reloj').classList.add('acabado');
    $('relojNum').textContent = formato(0);
    $('relojAviso').textContent = t('tiempoFin');
    bloquearControles(false);
    estado.fin = true; guardar(); pintarGuardar();
  }

  function tic() {
    // se calcula con la hora real (no contando tics), así no se retrasa si la pestaña va lenta
    var quedan = Math.max(0, Math.ceil((finReloj - Date.now()) / 1000));
    $('relojNum').textContent = formato(quedan);
    if (quedan === 0) { acabarTiempo(); }
  }

  function empezarReloj() {
    reiniciarReloj();
    $('reloj').style.setProperty('--duracion', (estado.minutos * 60) + 's');
    finReloj = Date.now() + estado.minutos * 60000;
    $('reloj').classList.add('corriendo');
    bloquearControles(true);
    intervalo = setInterval(tic, 250);
  }

  /* Botones de 1, 2 o 3 minutos: solo uno marcado; el número del reloj enseña el tiempo elegido */
  function marcarMinutos() {
    document.querySelectorAll('.btn-tiempo').forEach(function (x) { x.setAttribute('aria-pressed', Number(x.dataset.min) === estado.minutos ? 'true' : 'false'); });
    $('relojNum').textContent = formato(estado.minutos * 60);
  }
  document.querySelectorAll('.btn-tiempo').forEach(function (b) {
    b.addEventListener('click', function () {
      estado.minutos = Number(b.dataset.min);
      guardar(); marcarMinutos(); reiniciarReloj();
    });
  });
  $('btnReloj').addEventListener('click', empezarReloj);
  $('btnTerminar').addEventListener('click', acabarTiempo);

  /* ---------- Botones de los móviles y de la introducción ---------- */
  [1, 2].forEach(function (m) {
    $('nuevo' + m).addEventListener('click', function () { nuevoAnuncio(m); });
    $('completar' + m).addEventListener('click', function () { completar(m); });
  });

  $('btnEmpezar').addEventListener('click', function () {
    $('pIntro').hidden = true; $('pJuego').hidden = false;
    $('pJuego').scrollIntoView({ block: 'start' });
  });

  fetch('/data/anuncios-categorias.json')
    .then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); })
    .then(function (d) {
      categorias = d.categorias;
      recuperar(); marcarMinutos(); pintarRonda();
      if (estado.fin) { acabarTiempo(); }   // al volver, el reloj se ve como se dejó: acabado
      $('btnEmpezar').textContent = t('empezar'); $('btnEmpezar').disabled = false;
    })
    .catch(function () { $('msgError').textContent = t('errorCarga'); $('msgError').hidden = false; $('btnEmpezar').hidden = true; });
})();
