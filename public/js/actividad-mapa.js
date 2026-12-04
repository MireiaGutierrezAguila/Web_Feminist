/* Actividad «La mujer en el mundo» (copiada de design-ejemplos/actividad-mapa-boceto.html para Astro).
   Mapamundi en proyección Equal Earth con los países de Natural Earth (/data/mapa-paises.json) y un archivo por tema (/data/mapa-*.json).
   Cambios respecto al boceto: textos desde src/i18n/ (window.TXT), nombres de países y datos de los temas en el idioma de la página (L()),
   rutas desde la raíz y enlaces a la página de referencias del idioma; el título, el pie y las espirales de fondo los pone la página.
   Las notas y los cargos de los temas tienen versión ca/en (traducción de Claude, 28-11-2026; el catalán, pendiente de revisión de Mireia). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, t) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (t) { e.textContent = t; } return e; }
  var SVGNS = 'http://www.w3.org/2000/svg';
  /* Idioma y textos: los pone la página (src/pages/[lang]/actividades/mapa.astro) en window.IDIOMA y window.TXT
     (sección «actividadMapa» de src/i18n/). Aquí se envuelven en funciones con la misma forma que tenían en el boceto. */
  var LANG = window.IDIOMA || 'es', T0 = window.TXT || {};
  function tt(clave, datos) { var s = T0[clave]; if (s === undefined) { return clave; } Object.keys(datos || {}).forEach(function (k) { s = s.split('{' + k + '}').join(datos[k]); }); return s; }
  /* Dato con un campo por idioma ({ es, ca, en }): el del idioma de la página o, si falta o está sin traducir, el castellano.
     Si un texto es solo una cadena (sin idiomas), se muestra tal cual. */
  function L(o) { if (!o) { return ''; } if (typeof o === 'string') { return o; } return window.elegirIdioma(o) || ''; }   // idioma de la página, sus respaldos o el castellano (TextosScripts.astro)
  var FUENTES_MAPA = '/' + LANG + '/fuentes/?tipo=actividad&actividad=mapa';   // página de referencias, ya filtrada por esta actividad
  /* elemento con el texto de una categoría y, delante, su emoticono en grande (si lo tiene) */
  function etiquetaCat(tag, clase, c) {
    var e = el(tag, clase);
    if (c.icono) { e.appendChild(el('span', 'ico-cat', c.icono)); }
    e.appendChild(document.createTextNode(L(c.texto))); return e;
  }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var TXT = {
    hIntro: tt('hIntro'), entendido: tt('entendido'), infoBoton: tt('infoBoton'), intro: tt('intro'),
    rotDemo: tt('rotDemo'), sinTema: tt('sinTema'), saberMas: tt('saberMas'), si: tt('si'), no: tt('no'), sinDatosFicha: tt('sinDatosFicha'),
    fuenteTemaAntes: tt('fuenteTemaAntes'), fuenteTemaEnlace: tt('fuenteTemaEnlace'), fuenteTemaDespues: tt('fuenteTemaDespues'), rotBuscar: tt('rotBuscar'), sinDatosLey: tt('sinDatosLey'),
    volverMapa: tt('volverMapa'), verFuentesPais: tt('verFuentesPais'), elegir: tt('elegir'), zoomMas: tt('zoomMas'), zoomMenos: tt('zoomMenos'), reset: tt('reset'),
    mapaTit: tt('mapaTit'),
    leyendaTit: tt('leyendaTit'), leyendaVacia: tt('leyendaVacia'), preguntaNum: function (a, b) { return tt('preguntaNum', { a: a, b: b }); }, siguientePregunta: tt('siguientePregunta'), jugarOtra: tt('jugarOtra'), jugar: tt('jugar'), saltar: tt('saltar'), todosColores: tt('todosColores'), porEjemplo: tt('porEjemplo'),
    paisesTerritorios: function (n) { return tt(n === 1 ? 'paisesTerritorios1' : 'paisesTerritoriosN', { n: n }); }, resumenJuego: function (a, b) { return tt('resumenJuego', { a: a, b: b }); }, fichaOculta: tt('fichaOculta'), y: tt('y'),
    ayuda: tt('ayuda'), fichaVacia: tt('fichaVacia'), continente: tt('continente'), de: tt('de'),
    efectosOn: tt('efectosOn'), efectosOff: tt('efectosOff'), nuevaPestana: tt('nuevaPestana'), carga: tt('carga')
  };
  var CONT = { 'Africa': tt('contAfrica'), 'Asia': tt('contAsia'), 'Europe': tt('contEuropa'), 'North America': tt('contAmericaNorte'), 'South America': tt('contAmericaSur'), 'Oceania': tt('contOceania'), 'Seven seas (open ocean)': tt('contAltaMar') };
  var TIPO = { 'Sovereign country': tt('tipoSoberano'), 'Country': tt('tipoPais'), 'Sovereignty': tt('tipoPais'), 'Dependency': tt('tipoDependiente'), 'Disputed': tt('tipoDisputa'), 'Indeterminate': tt('tipoIndeterminado') };
  var TEMAS_ARCHIVOS = ['/data/mapa-matrimonio-ley.json', '/data/mapa-mujeres-gobierno.json', '/data/mapa-aborto-ley.json'];   // un archivo por tema; cada uno trae título, categorías con color, países y fuente
  var temas = [], tema = null;

  /* ---------- botón «Parar efectos» (las espirales del fondo las dibuja js/fondo-espirales.js) ---------- */
  var sinEfectos = reduce;
  try { var gE = localStorage.getItem('feminist-sin-efectos'); if (gE !== null) { sinEfectos = gE === '1'; } } catch (e) { /* sin almacenamiento */ }
  function pintarEfectos() { document.body.classList.toggle('sin-efectos', sinEfectos); $('btnEfectos').textContent = sinEfectos ? TXT.efectosOff : TXT.efectosOn; $('btnEfectos').setAttribute('aria-pressed', sinEfectos ? 'true' : 'false'); }
  pintarEfectos();
  $('btnEfectos').addEventListener('click', function () { sinEfectos = !sinEfectos; try { localStorage.setItem('feminist-sin-efectos', sinEfectos ? '1' : '0'); } catch (e) { /* sin almacenamiento */ } pintarEfectos(); });
  /* ---------- proyección Equal Earth (Šavrič, Patterson y Jenny): igual área, fórmula directa ---------- */
  var A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2, ESC = 300;
  function proyecta(lon, lat) {
    var l = lon * Math.PI / 180, f = lat * Math.PI / 180, th = Math.asin(M * Math.sin(f)), t2 = th * th, t6 = t2 * t2 * t2;
    var x = (2 * Math.sqrt(3) * l * Math.cos(th)) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1));
    var y = th * (A1 + A2 * t2 + t6 * (A3 + A4 * t2));
    return [x * ESC, -y * ESC];   // y hacia abajo, como en SVG
  }

  /* ---------- datos ---------- */
  var paises = [], porId = {}, base = null, vista = null, selId = null, mapa = $('mapa'), aspecto = 2, estrecha = window.matchMedia('(max-width: 700px)');
  function fijaAspecto() { aspecto = estrecha.matches ? 0.95 : base.w / base.h; mapa.style.aspectRatio = String(aspecto); }   // ancho / alto de la caja
  function ringPath(r) { var d = ''; for (var i = 0; i < r.length; i++) { d += (i ? 'L' : 'M') + r[i][0].toFixed(1) + ' ' + r[i][1].toFixed(1); } return d + 'Z'; }
  function areaRing(r) { var a = 0; for (var i = 0, n = r.length; i < n; i++) { var p = r[i], q = r[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
  function dentro(pt, r) { var c = false, x = pt[0], y = pt[1]; for (var i = 0, j = r.length - 1; i < r.length; j = i++) { if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) { c = !c; } } return c; }

  fetch('/data/mapa-paises.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    var minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
    d.features.forEach(function (f) {
      var p = f.properties, polys = f.geometry.coordinates.map(function (poly) { return poly.map(function (ring) { return ring.map(function (c) { return proyecta(c[0], c[1]); }); }); });
      var mayor = 0, cen = [0, 0], areaTot = 0;
      polys.forEach(function (poly) {
        var a = Math.abs(areaRing(poly[0])); areaTot += a;
        var bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; poly[0].forEach(function (c) { bx0 = Math.min(bx0, c[0]); bx1 = Math.max(bx1, c[0]); by0 = Math.min(by0, c[1]); by1 = Math.max(by1, c[1]); }); poly.caja = [bx0, by0, bx1, by1]; poly.area = a;
        poly[0].forEach(function (c) { minx = Math.min(minx, c[0]); maxx = Math.max(maxx, c[0]); miny = Math.min(miny, c[1]); maxy = Math.max(maxy, c[1]); });
        if (a > mayor) { mayor = a; var sx = 0, sy = 0, n = poly[0].length; poly[0].forEach(function (c) { sx += c[0]; sy += c[1]; }); cen = [sx / n, sy / n]; }
      });
      var pais = { id: p.id, es: p.es, en: p.en, nombre: L(p), cont: p.cont, tipo: p.tipo, sob: p.sob, polys: polys, area: areaTot, anclas: [], el: null };
      if (p.lx != null && p.ly != null) { pais.anclas.push(proyecta(p.lx, p.ly)); }
      pais.anclas.push(cen);
      paises.push(pais); porId[p.id] = pais;
    });
    var pad = 14; base = { x: minx - pad, y: miny - pad, w: maxx - minx + 2 * pad, h: maxy - miny + 2 * pad };
    fijaAspecto(); vista = { x: base.x, y: base.y, w: base.w, h: base.h };
    paises.sort(function (a, b) { return b.area - a.area; });   // los grandes primero: tienen prioridad para el nombre
    var g = $('paises');
    paises.slice().reverse().forEach(function (p) {      // los pequeños se dibujan encima de los grandes
      var path = document.createElementNS(SVGNS, 'path'); path.setAttribute('class', 'pais'); path.setAttribute('data-id', p.id);
      var dd = ''; p.polys.forEach(function (poly) { poly.forEach(function (ring) { dd += ringPath(ring); }); }); path.setAttribute('d', dd);
      var t = document.createElementNS(SVGNS, 'title'); t.textContent = p.nombre; path.appendChild(t);
      p.el = path; g.appendChild(path);
    });
    iniciar();
  }).catch(function () { $('ficha').textContent = TXT.carga; });

  /* ---------- vista: zoom y desplazamiento (se cambia el viewBox) ---------- */
  function pxAncho() { return mapa.getBoundingClientRect().width || 1; }
  function aplicarVista() {
    mapa.setAttribute('viewBox', vista.x.toFixed(1) + ' ' + vista.y.toFixed(1) + ' ' + vista.w.toFixed(1) + ' ' + vista.h.toFixed(1));
    pedirEtiquetas();
  }
  function limitar() {
    var maxW = base.w, minW = base.w / 14; vista.w = Math.max(minW, Math.min(maxW, vista.w)); vista.h = vista.w / aspecto;
    /* en cada eje: si la vista es mayor que el mapa se centra; si no, no se sale de él */
    vista.x = vista.w >= base.w ? base.x + (base.w - vista.w) / 2 : Math.max(base.x, Math.min(base.x + base.w - vista.w, vista.x));
    vista.y = vista.h >= base.h ? base.y + (base.h - vista.h) / 2 : Math.max(base.y, Math.min(base.y + base.h - vista.h, vista.y));
  }
  function zoom(factor, cx, cy) {   // cx, cy: punto fijo en coordenadas del mapa (por defecto el centro de la vista)
    if (cx === undefined) { cx = vista.x + vista.w / 2; cy = vista.y + vista.h / 2; }
    var nw = vista.w / factor, k = nw / vista.w; vista.x = cx - (cx - vista.x) * k; vista.y = cy - (cy - vista.y) * k; vista.w = nw; vista.h = nw / aspecto; limitar(); aplicarVista();
  }
  function aMapa(clientX, clientY) { var r = mapa.getBoundingClientRect(); return [vista.x + (clientX - r.left) / r.width * vista.w, vista.y + (clientY - r.top) / r.height * vista.h]; }

  var punteros = {}, arr = null;
  var caja = $('mapaCaja');
  caja.addEventListener('pointerdown', function (e) {
    punteros[e.pointerId] = { x: e.clientX, y: e.clientY }; try { caja.setPointerCapture(e.pointerId); } catch (x) { /* ya capturado */ }
    var ids = Object.keys(punteros);
    arr = { n: ids.length, x0: e.clientX, y0: e.clientY, movido: false, vx: vista.x, vy: vista.y, d0: ids.length === 2 ? dist() : 0, w0: vista.w, objetivo: e.target };
  });
  caja.addEventListener('pointermove', function (e) {
    if (!punteros[e.pointerId]) { return; }
    punteros[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(punteros);
    if (ids.length === 2) {   // pellizco: cambia el zoom según cuánto se separan los dedos
      if (!arr || arr.d0 === 0) { arr = { n: 2, d0: dist(), w0: vista.w, movido: true, vx: vista.x, vy: vista.y }; }
      var a = punteros[ids[0]], b = punteros[ids[1]], c = aMapa((a.x + b.x) / 2, (a.y + b.y) / 2), nw = arr.w0 * arr.d0 / dist();
      zoom(vista.w / nw, c[0], c[1]); arr.movido = true; caja.classList.add('arrastrando'); return;
    }
    if (!arr) { return; }
    var dx = e.clientX - arr.x0, dy = e.clientY - arr.y0;
    if (!arr.movido && Math.hypot(dx, dy) > 5) { arr.movido = true; caja.classList.add('arrastrando'); }
    if (arr.movido) { var k = vista.w / pxAncho(); vista.x = arr.vx - dx * k; vista.y = arr.vy - dy * k; limitar(); aplicarVista(); }
  });
  function dist() { var ids = Object.keys(punteros), a = punteros[ids[0]], b = punteros[ids[1]]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; }
  function suelta(e) {
    var fueTap = arr && !arr.movido && arr.n === 1; delete punteros[e.pointerId]; caja.classList.remove('arrastrando');
    if (fueTap && e.type === 'pointerup') { var t = document.elementFromPoint(e.clientX, e.clientY); var path = t && t.closest ? t.closest('.pais') : null; elegir(path ? path.getAttribute('data-id') : null, false, true); }
    if (!Object.keys(punteros).length) { arr = null; } else { arr = { n: Object.keys(punteros).length, d0: 0, movido: true, w0: vista.w, vx: vista.x, vy: vista.y, x0: e.clientX, y0: e.clientY }; }
  }
  caja.addEventListener('pointerup', suelta); caja.addEventListener('pointercancel', suelta);
  caja.addEventListener('wheel', function (e) { e.preventDefault(); var c = aMapa(e.clientX, e.clientY); zoom(e.deltaY < 0 ? 1.25 : 0.8, c[0], c[1]); }, { passive: false });

  /* ---------- nombres: solo los que caben dentro del país, con el tamaño actual en pantalla ---------- */
  var ctx = document.createElement('canvas').getContext('2d'), tmrE = 0;
  function fontPx() { return window.innerWidth >= 1000 ? 10 : 11; }   // letra algo menor donde hay sitio y se lee bien; en móvil se queda en 11
  /* se recalculan cuando la vista se queda quieta un momento: mientras se arrastra, los nombres se mueven con el mapa */
  function pedirEtiquetas() { clearTimeout(tmrE); tmrE = setTimeout(pintarEtiquetas, 120); }
  function cabe(p, ancla, w, h) {   // el rectángulo del texto, centrado en el ancla, tiene que quedar entero dentro de un polígono del país
    var pts = [[0, 0], [-w / 2, -h / 2], [w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2], [-w / 4, 0], [w / 4, 0], [0, -h / 2], [0, h / 2]];
    for (var i = 0; i < p.polys.length; i++) {
      var poly = p.polys[i], ok = true, cj = poly.caja;
      if (a0(ancla, cj, w, h)) { continue; }
      for (var k = 0; k < pts.length && ok; k++) {
        var q = [ancla[0] + pts[k][0], ancla[1] + pts[k][1]], en = dentro(q, poly[0]);
        for (var h2 = 1; h2 < poly.length && en; h2++) { if (dentro(q, poly[h2])) { en = false; } }
        if (!en) { ok = false; }
      }
      if (ok) { return true; }
    }
    return false;
  }
  function a0(a, cj, w, h) { return a[0] - w / 2 < cj[0] || a[0] + w / 2 > cj[2] || a[1] - h / 2 < cj[1] || a[1] + h / 2 > cj[3]; }   // el rectángulo se sale de la caja del polígono: no cabe
  /* puntos de prueba de un país: los de Natural Earth, el centro del polígono mayor y una cuadrícula dentro de su caja (ordenados desde el centro) */
  function candidatos(p, w, h) {
    var l = p.anclas.slice(), mayor = null; p.polys.forEach(function (q) { if (!mayor || q.area > mayor.area) { mayor = q; } });
    var cj = mayor.caja, N = 9, cx = (cj[0] + cj[2]) / 2, cy = (cj[1] + cj[3]) / 2, g = [];
    if (cj[2] - cj[0] >= w && cj[3] - cj[1] >= h) { for (var i = 0; i < N; i++) { for (var j = 0; j < N; j++) { g.push([cj[0] + w / 2 + (cj[2] - cj[0] - w) * (i / (N - 1)), cj[1] + h / 2 + (cj[3] - cj[1] - h) * (j / (N - 1))]); } } }
    g.sort(function (u, v) { return Math.hypot(u[0] - cx, u[1] - cy) - Math.hypot(v[0] - cx, v[1] - cy); });
    return l.concat(g);
  }
  /* parte un nombre en dos líneas por el espacio que deje las líneas más parecidas (null si es una sola palabra) */
  function dividir(nombre) {
    var pal = nombre.split(' '); if (pal.length < 2) { return null; }
    var mejor = null, mw = 1e9;
    for (var i = 1; i < pal.length; i++) { var a = pal.slice(0, i).join(' '), b = pal.slice(i).join(' '), w = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (w < mw) { mw = w; mejor = [a, b]; } }
    return mejor;
  }
  function pintarEtiquetas() {
    if (!base) { return; }
    var g = $('etiquetas'); g.textContent = '';
    var px = fontPx(), u = vista.w / pxAncho(), tam = px * u, hTxt = tam * 1.15, cajas = [];
    ctx.font = '700 ' + px + 'px "Atkinson Hyperlegible Next", system-ui, sans-serif';
    paises.forEach(function (p) {
      var dos = dividir(p.nombre), variantes = [[p.nombre]]; if (dos) { variantes.push(dos); }   // primero una línea; si no cabe, dos
      for (var v = 0; v < variantes.length; v++) {
        var lineas = variantes[v], wTxt = Math.max.apply(null, lineas.map(function (l) { return ctx.measureText(l).width; })) * u + tam * 0.3, hh = hTxt * lineas.length;
        var cands = candidatos(p, wTxt, hh), puesto = false;
        for (var i = 0; i < cands.length && !puesto; i++) {
          var a = cands[i];
          if (a[0] - wTxt / 2 < vista.x || a[0] + wTxt / 2 > vista.x + vista.w || a[1] - hh / 2 < vista.y || a[1] + hh / 2 > vista.y + vista.h) { continue; }   // el nombre tiene que verse entero
          if (!cabe(p, a, wTxt, hh)) { continue; }
          var caja = [a[0] - wTxt / 2, a[1] - hh / 2, a[0] + wTxt / 2, a[1] + hh / 2], choca = false;
          for (var c = 0; c < cajas.length && !choca; c++) { var o = cajas[c]; if (caja[0] < o[2] && caja[2] > o[0] && caja[1] < o[3] && caja[3] > o[1]) { choca = true; } }
          if (choca) { continue; }
          cajas.push(caja); puesto = true;
          lineas.forEach(function (l, k) {
            var t = document.createElementNS(SVGNS, 'text'); t.setAttribute('class', 'etiqueta'); t.setAttribute('x', a[0].toFixed(1)); t.setAttribute('y', (a[1] + (k - (lineas.length - 1) / 2) * hTxt).toFixed(1));
            t.setAttribute('font-size', tam.toFixed(2)); t.setAttribute('stroke-width', (tam * 0.22).toFixed(2)); t.textContent = l; g.appendChild(t);
          });
        }
        if (puesto) { break; }
      }
    });
    if (cajas.length < 5 && vista.w > base.w / 2.2) { g.textContent = ''; }   // en la vista general, si solo cabe un nombre o dos (móvil), mejor ninguno hasta acercar
  }

  /* ---------- seleccionar un país y pintar un continente (demostración) ---------- */
  function elegir(id, ir, avisar) {
    if (selId && porId[selId]) { porId[selId].el.classList.remove('sel'); }
    selId = id && porId[id] ? id : null; var f = $('ficha'); f.textContent = ''; $('selPais').value = selId || '';
    if (!selId) { f.textContent = TXT.fichaVacia; return; }
    var p = porId[selId]; p.el.classList.add('sel'); p.el.parentNode.appendChild(p.el);   // encima de sus vecinos para que se vea el borde dorado
    f.appendChild(el('h3', '', p.nombre)); if (LANG !== 'en') { f.appendChild(el('p', 'en', p.en)); }   // debajo, el nombre en inglés (salvo en la página en inglés)
    if (tema && est.modo === 'juego' && !(tema.paises[selId] && est.reveladas[tema.paises[selId].cat])) { f.appendChild(el('p', 'res-tema', TXT.fichaOculta)); }   // sin desvelar la respuesta durante el juego
    else if (tema) {   // lo que dice el tema activo sobre este país: su categoría y, si la hay, el detalle
      var d = tema.paises[selId], cat = d ? categoriaDe(d.cat) : null, r = cat ? etiquetaCat('p', 'res-tema', cat) : el('p', 'res-tema', TXT.sinDatosFicha);
      r.style.borderLeftColor = cat ? cat.color : tema.sinDatos.color; f.appendChild(r);
      var hayDetalle = d && !tema.sinDetalle && (   // un tema puede ir sin detalle por país (matrimonio infantil)
        tema.detalleModo !== 'mujeres' || (d.mujeres && d.mujeres.length) || d.nota);
      if (hayDetalle) {
        var det = el('details'), sm = el('summary', '', TXT.saberMas), ul = el('ul', 'detalle'); det.appendChild(sm);
        if (tema.detalleModo === 'mujeres') {   // tema «mujeres al frente del país»: quién mandó y una nota, sin sí/no
          (d.mujeres || []).forEach(function (m) { var li = el('li'); li.style.gridTemplateColumns = '1fr'; li.appendChild(el('span', '', L(m))); ul.appendChild(li); });
          if (d.nota) { var ln = el('li'); ln.style.gridTemplateColumns = '1fr'; ln.appendChild(el('span', 'en', L(d.nota))); ul.appendChild(ln); }
          var lf = el('li'); lf.style.gridTemplateColumns = '1fr'; var af = el('a', '', TXT.verFuentesPais); af.href = FUENTES_MAPA; af.target = '_blank'; af.rel = 'noopener'; lf.appendChild(af); ul.appendChild(lf);
        } else {
          (tema.detalleClaves || ['edad18', 'sinExcepcionPadres', 'anula', 'castiga']).forEach(function (k) { var li = el('li'); li.appendChild(el('span', '', L(tema.detalle[k]))); li.appendChild(el('b', '', d[k] === true ? TXT.si : d[k] === false ? TXT.no : L(tema.detalleSinDato) || '—')); ul.appendChild(li); });   // «sí», «no» o «no especificado»
          if (d.nota) { var lnn = el('li'); lnn.style.gridTemplateColumns = '1fr'; lnn.appendChild(el('span', 'en', L(d.nota))); ul.appendChild(lnn); }
        }
        det.appendChild(ul); f.appendChild(det);
      }
    }
    f.appendChild(el('p', 'en', TXT.continente + ': ' + (CONT[p.cont] || p.cont) + ' · ' + (TIPO[p.tipo] || p.tipo) + (p.tipo === 'Dependency' ? TXT.de + (porSob(p.sob) || p.sob) : '')));
    var vm = el('button', 'volver', TXT.volverMapa); vm.type = 'button'; vm.addEventListener('click', function () { $('mapaCaja').scrollIntoView({ behavior: sinEf() ? 'auto' : 'smooth', block: 'center' }); }); f.appendChild(vm);
    if (ir) { irA(p); }
    if (avisar) {   // KAN-2 2.4: la ficha está bajo el mapa; se resalta y, si no se ve, la página baja hasta ella
      f.classList.remove('nueva'); void f.offsetWidth; f.classList.add('nueva');
      var r = f.getBoundingClientRect(); if (r.bottom > window.innerHeight || r.top < 0) { f.scrollIntoView({ behavior: sinEf() ? 'auto' : 'smooth', block: 'nearest' }); }
    }
  }
  function porSob(nombre) { for (var i = 0; i < paises.length; i++) { if (paises[i].en === nombre || paises[i].es === nombre) { return paises[i].nombre; } } return ''; }
  function irA(p) {   // acerca la vista al país más grande de sus polígonos
    var mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9, mayor = null, a0 = 0;
    p.polys.forEach(function (poly) { var a = Math.abs(areaRing(poly[0])); if (a > a0) { a0 = a; mayor = poly[0]; } });
    mayor.forEach(function (c) { mx = Math.min(mx, c[0]); Mx = Math.max(Mx, c[0]); my = Math.min(my, c[1]); My = Math.max(My, c[1]); });
    var w = Math.max((Mx - mx) * 2.2, base.w / 14), cx = (mx + Mx) / 2, cy = (my + My) / 2;
    vista.w = Math.min(w, base.w); vista.h = vista.w / aspecto; vista.x = cx - vista.w / 2; vista.y = cy - vista.h / 2; limitar(); aplicarVista();
  }
  function categoriaDe(id) { for (var i = 0; i < tema.categorias.length; i++) { if (tema.categorias[i].id === id) { return tema.categorias[i]; } } return null; }
  var AZUL = '#3f7bff';
  /* estado del tema: modo «juego» (se va descubriendo) o «explorar» (todo descubierto, con interruptores por color) */
  var est = { modo: 'explorar', reveladas: {}, enc: {}, actual: null, orden: [], paso: 0, aciertos: 0, respondida: false, ultimo: null, fin: false, tmr: 0 };
  function nPreguntas() { return tema.categorias.length - 1; }   // la última categoría se deduce, no se pregunta
  function mezclar(a) { var x = a.slice(); for (var i = x.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = x[i]; x[i] = x[j]; x[j] = t; } return x; }
  function sinEf() { return sinEfectos || reduce; }

  /* pinta cada país según el estado: color de su categoría (si está descubierta y encendida), azul (si es la pregunta actual) o neutro */
  function repintar() {
    paises.forEach(function (p) {
      var d = tema && tema.paises[p.id], cat = d ? d.cat : '_sd', c = d ? categoriaDe(cat) : null, color = null, pista = false, titulo = p.nombre;
      if (tema) {
        var visible = est.modo === 'explorar' ? !!est.enc[cat] : (!!est.reveladas[cat] && !!est.enc[cat]);
        if (visible) { color = c ? c.color : tema.sinDatos.color; }
        else if (est.modo === 'juego' && cat === est.actual) { color = AZUL; pista = true; }
        if (est.modo === 'explorar' || est.reveladas[cat]) { titulo += ': ' + L(c ? c.texto : tema.sinDatos.texto); }   // en el juego no se desvela antes de tiempo
      }
      p.el.style.fill = color || ''; p.el.classList.toggle('tema', !!color && !pista); p.el.classList.toggle('pista', pista);
      p.el.firstChild.textContent = titulo;
    });
  }
  /* leyenda: en el juego solo salen las categorías ya descubiertas; todas son interruptores */
  function pintarLeyenda() {
    var l = $('leyenda'), gc = $('leyendaGen'); l.textContent = ''; gc.textContent = ''; $('leyendaCaja').hidden = !tema;
    if (!tema) { return; }
    $('leyendaTit').textContent = TXT.leyendaTit;
    var items = tema.categorias.slice().sort(function (a, b) { return a.orden - b.orden; }).map(function (c) { return { id: c.id, color: c.color, texto: c.texto, icono: c.icono }; });
    if (est.modo === 'explorar') { items.push({ id: '_sd', color: tema.sinDatos.color, texto: tema.sinDatos.texto }); }
    var gen = null;
    function estadoGeneral() { var n = items.filter(function (c) { return est.enc[c.id]; }).length; return n === items.length ? 'true' : (n === 0 ? 'false' : 'mixed'); }
    function actualizarGeneral() { if (gen) { gen.setAttribute('aria-checked', estadoGeneral()); } }
    if (est.modo === 'explorar' && items.length > 1) {   // interruptor general (lila): enciende o apaga todos los colores de una vez
      gen = el('button', 'ley-general'); gen.type = 'button'; gen.setAttribute('role', 'switch'); gen.setAttribute('aria-checked', estadoGeneral()); gen.setAttribute('aria-label', TXT.todosColores); gen.title = TXT.todosColores;
      var sg = el('span', 'sw'); sg.setAttribute('aria-hidden', 'true'); gen.appendChild(sg);
      gen.addEventListener('click', function () { var nuevo = estadoGeneral() !== 'true'; items.forEach(function (c) { est.enc[c.id] = nuevo; }); Array.prototype.forEach.call(l.querySelectorAll('.ley-item'), function (b) { b.setAttribute('aria-checked', nuevo ? 'true' : 'false'); }); actualizarGeneral(); repintar(); });
    }
    var n = 0, fila = null;
    items.forEach(function (c) {
      if (est.modo === 'juego' && !est.reveladas[c.id]) { return; }
      n++;
      var b = el('button', 'ley-item'); b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', est.enc[c.id] ? 'true' : 'false');
      var sw = el('span', 'sw'); sw.style.setProperty('--c', c.color); sw.setAttribute('aria-hidden', 'true'); b.appendChild(sw); b.appendChild(c.id === '_sd' ? el('span', '', TXT.sinDatosLey) : etiquetaCat('span', '', c));
      b.addEventListener('click', function () { est.enc[c.id] = !est.enc[c.id]; b.setAttribute('aria-checked', est.enc[c.id] ? 'true' : 'false'); actualizarGeneral(); repintar(); });
      if (c.id === '_sd') { fila = el('div', 'ley-fila'); fila.appendChild(b); } else { l.appendChild(b); }
    });
    if (fila) { if (gen) { fila.appendChild(gen); } l.appendChild(fila); }
    else if (gen) { l.appendChild(gen); }
    if (!n) { l.appendChild(el('p', 'vacia', TXT.leyendaVacia)); }
  }
  /* panel del juego */
  function ejemplos(cat) {
    var l = paises.filter(function (p) { var d = tema.paises[p.id]; return d && d.cat === cat && p.tipo !== 'Dependency'; }).slice(0, 4).map(function (p) { return p.nombre; });   // los grandes primero (la lista está ordenada por superficie)
    return l.length > 1 ? l.slice(0, -1).join(', ') + TXT.y + l[l.length - 1] : l.join('');
  }
  function totalCat(cat) { var n = 0; for (var k in tema.paises) { if (tema.paises[k].cat === cat) { n++; } } return n; }
  function pintarJuego() {
    var j = $('juego'); j.textContent = '';
    if (!tema || !tema.juego) { j.hidden = true; return; }
    j.hidden = false; var J = tema.juego;
    function explicacion(cat) {
      var c = categoriaDe(cat); j.appendChild(el('p', '', L(J.explicaciones[cat])));
      j.appendChild(el('p', '', TXT.paisesTerritorios(totalCat(cat)) + TXT.porEjemplo + ejemplos(cat) + '.'));
    }
    var ac = el('div', 'j-acciones');
    if (est.modo === 'juego' && !est.respondida) {   // pregunta con las categorías que aún no se han descubierto
      j.appendChild(el('p', 'j-num', TXT.preguntaNum(est.paso + 1, nPreguntas()))); j.appendChild(el('p', 'j-pregunta', L(J.pregunta)));
      var op = el('div', 'j-opciones'); op.setAttribute('role', 'group'); op.setAttribute('aria-label', L(J.pregunta));
      tema.categorias.slice().sort(function (a, b) { return a.orden - b.orden; }).forEach(function (c) {
        if (est.reveladas[c.id]) { return; }
        var b = etiquetaCat('button', 'opcion', c); b.type = 'button'; b.addEventListener('click', function () { responder(c.id); }); op.appendChild(b);
      });
      j.appendChild(op);
      var sk = el('button', 'j-saltar', TXT.saltar); sk.type = 'button'; sk.addEventListener('click', function () { terminarExplorar(false); }); ac.appendChild(sk);
    } else if (est.modo === 'juego') {   // respuesta de la pregunta (no es la última)
      j.appendChild(el('p', 'j-fb', est.ultimo.ok ? L(J.acierto) : L(J.fallo))); explicacion(est.ultimo.cat);
      var sg = el('button', 'btn', TXT.siguientePregunta); sg.type = 'button'; sg.addEventListener('click', siguiente); ac.appendChild(sg);
    } else if (est.fin) {   // acabó el juego: última respuesta, la categoría que quedaba y el resumen
      if (est.ultimo) { j.appendChild(el('p', 'j-fb', est.ultimo.ok ? L(J.acierto) : L(J.fallo))); explicacion(est.ultimo.cat); }
      var resto = est.orden[est.orden.length - 1]; j.appendChild(el('p', '', L(J.finalFrase).replace('{texto}', L(categoriaDe(resto).texto))));
      if (est.ultimo) { j.appendChild(el('p', 'j-fb', TXT.resumenJuego(est.aciertos, nPreguntas()))); }
      var otra = el('button', 'btn', TXT.jugarOtra); otra.type = 'button'; otra.addEventListener('click', empezarJuego); ac.appendChild(otra);
      ac.appendChild(document.getElementById('tMasActividades').content.cloneNode(true));
      // logros: basta con terminar el juego de un tema (Mireia); el viento dorado sale del resumen
      if (window.FeministLogros) { window.FeministLogros.marcar('mapa', { origen: j.lastChild }); }
    } else {   // se saltó el juego: el mapa completo y la opción de jugar
      var ju = el('button', 'btn', TXT.jugar); ju.type = 'button'; ju.addEventListener('click', empezarJuego); ac.appendChild(ju);
    }
    j.appendChild(ac);
  }
  function responder(id) {
    var cat = est.actual, ok = id === cat; if (ok) { est.aciertos++; }
    est.reveladas[cat] = true; est.enc[cat] = true; est.respondida = true; est.ultimo = { ok: ok, id: id, cat: cat };
    if (est.paso === nPreguntas() - 1) {   // era la última pregunta: la categoría que queda se deduce y se pinta todo el mapa
      pintarJuego(); repintar(); pintarLeyenda();
      est.tmr = setTimeout(function () { terminarExplorar(true); }, sinEf() ? 0 : 900);
    } else { repintar(); pintarLeyenda(); pintarJuego(); }
  }
  function siguiente() { est.paso++; est.actual = est.orden[est.paso]; est.respondida = false; est.ultimo = null; repintar(); pintarLeyenda(); pintarJuego(); }
  function terminarExplorar(desdeJuego) {   // todo descubierto: se pinta el mapa entero, con interruptores
    clearTimeout(est.tmr); est.modo = 'explorar'; est.fin = !!desdeJuego; if (!desdeJuego) { est.ultimo = null; }
    tema.categorias.forEach(function (c) { est.reveladas[c.id] = true; est.enc[c.id] = true; }); est.reveladas._sd = true; est.enc._sd = true;
    repintar(); pintarLeyenda(); pintarJuego();
  }
  function empezarJuego() {
    clearTimeout(est.tmr); est.modo = 'juego'; est.reveladas = {}; est.enc = {}; est.paso = 0; est.aciertos = 0; est.respondida = false; est.ultimo = null; est.fin = false;
    est.orden = mezclar(tema.categorias.map(function (c) { return c.id; })); est.actual = est.orden[0];
    vista = { x: base.x, y: base.y, w: base.w, h: base.h }; limitar(); aplicarVista();   // mundo entero, para que se vean todos los países iluminados
    repintar(); pintarLeyenda(); pintarJuego(); pedirEtiquetas();
    ensenarMapa();
  }
  // En móvil el panel de la pregunta va fijo abajo y taparía el mapa: se sube la página para dejar el mapa arriba, a la vista
  function ensenarMapa() {
    if (!window.matchMedia('(max-width: 700px)').matches) { return; }
    setTimeout(function () { $('mapaCaja').scrollIntoView({ behavior: sinEf() ? 'auto' : 'smooth', block: 'start' }); }, 60);
  }

  /* aplica un tema al mapa (o lo quita con null) */
  function aplicarTema(t) {
    tema = t; clearTimeout(est.tmr);
    $('selTema').value = t ? t.id : '';   // el selector de tema refleja el tema activo
    var cab = $('temaCab'), av = $('avisoTema'), fu = $('fuenteTema'); av.textContent = ''; fu.textContent = '';
    cab.hidden = av.hidden = fu.hidden = !t;
    if (t) {
      $('temaTit').textContent = L(t.titulo); $('temaSub').textContent = L(t.subtitulo);
      av.appendChild(el('p', '', L(t.avisoLeyes))); av.appendChild(el('p', '', L(t.avisoRegiones)));
      var a = el('a', '', t.fuenteCorta ? L(t.fuenteCorta) : TXT.fuenteTemaEnlace); a.href = FUENTES_MAPA; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', a.textContent + TXT.nuevaPestana);
      fu.appendChild(document.createTextNode(TXT.fuenteTemaAntes)); fu.appendChild(a); fu.appendChild(document.createTextNode(TXT.fuenteTemaDespues));
      if (t.juego) { empezarJuego(); }
      else { est.modo = 'explorar'; est.fin = false; est.reveladas = {}; est.enc = {}; terminarExplorar(false); }
    } else { est.modo = 'explorar'; est.enc = {}; repintar(); pintarLeyenda(); pintarJuego(); }
    pedirEtiquetas(); elegir(selId, false);
  }

  function iniciar() {
    /* (título, subtítulo y pie con las referencias: los pone la página) */
    $('mapaTit').textContent = TXT.mapaTit;
    $('introTitulo').textContent = TXT.hIntro; $('introTxt').appendChild(el('p', '', TXT.intro)); $('introCerrar').textContent = TXT.entendido; $('btnInfo').setAttribute('aria-label', TXT.infoBoton); $('btnInfo').title = TXT.infoBoton;
    $('introCerrar').addEventListener('click', function () { $('intro').close(); });
    $('btnInfo').addEventListener('pointerdown', function (e) { e.stopPropagation(); }); $('btnInfo').addEventListener('click', function () { if ($('intro').showModal) { $('intro').showModal(); } });
    $('rotDemo').textContent = TXT.rotDemo; $('rotBuscar').textContent = TXT.rotBuscar; $('ayudaMapa').textContent = TXT.ayuda;
    $('zMas').setAttribute('aria-label', TXT.zoomMas); $('zMenos').setAttribute('aria-label', TXT.zoomMenos); $('zReset').textContent = TXT.reset;
    var selT = $('selTema'); selT.appendChild(new Option(TXT.sinTema, '')); selT.addEventListener('change', function () { var t = temas.filter(function (x) { return x.id === selT.value; })[0]; aplicarTema(t || null); });
    var s = $('selPais'); s.appendChild(new Option(TXT.elegir, ''));
    paises.slice().sort(function (a, b) { return a.nombre.localeCompare(b.nombre, LANG); }).forEach(function (p) { s.appendChild(new Option(p.nombre, p.id)); });
    s.addEventListener('change', function () { elegir(s.value, true, true); });
    ['pointerdown', 'pointerup', 'wheel'].forEach(function (ev) { $('zoomGrupo').addEventListener(ev, function (e) { e.stopPropagation(); }); });   // los botones no arrastran ni hacen zoom con la rueda del mapa
    $('zMas').addEventListener('click', function () { zoom(1.5); }); $('zMenos').addEventListener('click', function () { zoom(1 / 1.5); });
    $('zReset').addEventListener('click', function () { vista = { x: base.x, y: base.y, w: base.w, h: base.h }; limitar(); aplicarVista(); });
    elegir(null);
    if (estrecha.matches) { vista.w = base.w / 2.6; vista.x = base.x + base.w * 0.32; vista.y = base.y + base.h * 0.18; }   // móvil: empieza acercado hacia África y Europa
    limitar(); aplicarVista();
    function alCambiarAncho() { var w0 = vista.w, cx = vista.x + vista.w / 2, cy = vista.y + vista.h / 2; fijaAspecto(); vista.w = w0; vista.x = cx - vista.w / 2; vista.y = cy - w0 / aspecto / 2; limitar(); aplicarVista(); }
    if (estrecha.addEventListener) { estrecha.addEventListener('change', alCambiarAncho); }
    window.addEventListener('resize', pedirEtiquetas);
    aplicarTema(null);
    if ($('intro').showModal) { $('intro').showModal(); }   /* la explicación sale al entrar; después queda el botón «i» sobre el mapa para volver a verla */
    Promise.all(TEMAS_ARCHIVOS.map(function (u) { return fetch(u, { cache: 'no-store' }).then(function (r) { return r.json(); }); })).then(function (lista) {
      temas = lista;
      temas.forEach(function (t) { $('selTema').appendChild(new Option(L(t.chip || t.titulo), t.id)); });
    }).catch(function () { $('ficha').textContent = TXT.carga; });
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(pedirEtiquetas); }
  }
})();
