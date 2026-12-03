/* Actividad «La línea del tiempo» (copiada de design-ejemplos/actividad-timeline-boceto.html para Astro).
   Cambios respecto al boceto: textos desde src/i18n/ (window.TXT), datos en el idioma de la página (L()), rutas desde la raíz;
   el título, el pie con las referencias y las espirales de fondo los pone la página. */
(function () {
  'use strict';
  /* Idioma y textos: los pone la página (src/pages/[lang]/actividades/linea-del-tiempo.astro) en window.IDIOMA y window.TXT
     (sección «actividadTimeline» de src/i18n/). Aquí se envuelven en funciones con la misma forma que tenían en el boceto. */
  var LANG = window.IDIOMA || 'es', T0 = window.TXT || {};
  function tt(clave, datos) { var s = T0[clave]; if (s === undefined) { return clave; } Object.keys(datos || {}).forEach(function (k) { s = s.split('{' + k + '}').join(datos[k]); }); return s; }
  function anios1(n) { return tt(n === 1 ? 'anio1' : 'anioN', { n: n }); }
  var TXT = {
    hIntro: tt('hIntro'), entendido: tt('entendido'), intro: tt('intro'),
    ronda: function (i, n) { return tt('ronda', { i: i, n: n }); },
    ayudaArrastra: tt('ayudaArrastra'),
    antes: function (a) { return tt('antes', { a: a }); }, verExplicacion: tt('verExplicacion'), girar: tt('girar'), difAnios: function (n) { return tt('difAnios', { anios: anios1(n) }); },
    sueltaEnCamino: tt('sueltaEnCamino'),
    colocarEn: function (a) { return tt('colocarEn', { a: a }); }, siguiente: tt('siguiente'), verResumen: tt('verResumen'), jugarOtra: tt('jugarOtra'),
    tuAnioReal: function (g, r) { return tt('tuAnioReal', { g: g, r: r }); }, exacto: tt('exacto'),
    punteroDe: function (t) { return tt('punteroDe', { t: t }); },
    resumen: tt('resumen'), finalTexto: function (n, m) { return tt('finalTexto', { n: n, anios: anios1(m) }); },
    finalMensaje: tt('finalMensaje'),
    verVideo: tt('verVideo'), avisoVideo: tt('avisoVideo'), videoTit: function (t) { return tt('videoTit', { t: t }); },
    anio: function (a) { return '≈ ' + a; },
    anios: function (a, b) { return a === b ? String(a) : a + ' – ' + b; }, aproxima: tt('aproxima'),
    cerrar: tt('cerrar'), unos: tt('unos'), colocado: tt('colocado'),
    efectosOn: tt('efectosOn'), efectosOff: tt('efectosOff')
  };
  /* Dato con un campo por idioma ({ es, ca, en }): el del idioma de la página o, si falta o está sin traducir, el castellano */
  function L(o) { if (!o) { return ''; } return window.elegirIdioma(o); }   // idioma de la página, sus respaldos o el castellano (TextosScripts.astro)
  /* Las imágenes de los datos están escritas sin la barra inicial («img/opt/…»): se sirven desde la raíz */
  function ruta(p) { return p ? '/' + String(p).replace(/^\//, '') : p; }
  var $ = function (id) { return document.getElementById(id); };
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, clase, texto) { var n = document.createElement(tag); if (clase) { n.className = clase; } if (texto !== undefined) { n.textContent = texto; } return n; }
  function svg(tag, attrs) { var n = document.createElementNS(NS, tag); for (var k in attrs) { n.setAttribute(k, attrs[k]); } return n; }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sinEfectos = reduce;
  try { var gE = localStorage.getItem('feminist-sin-efectos'); if (gE !== null) { sinEfectos = gE === '1'; } } catch (e) { /* sin almacenamiento: valor por defecto */ }
  function pintarEfectos() { document.body.classList.toggle('sin-efectos', sinEfectos); $('btnEfectos').textContent = sinEfectos ? TXT.efectosOff : TXT.efectosOn; $('btnEfectos').setAttribute('aria-pressed', sinEfectos ? 'true' : 'false'); }
  $('btnEfectos').addEventListener('click', function () { sinEfectos = !sinEfectos; try { localStorage.setItem('feminist-sin-efectos', sinEfectos ? '1' : '0'); } catch (e) { /* sin almacenamiento */ } pintarEfectos(); });
  pintarEfectos();

  /* (las espirales de fondo las dibuja js/fondo-espirales.js) */

  $('introTitulo').textContent = TXT.hIntro; $('introTxt').appendChild(el('p', '', TXT.intro)); $('introCerrar').textContent = TXT.entendido;
  $('introCerrar').addEventListener('click', function () { $('intro').close(); });
  $('intro').addEventListener('close', function () { esperandoIntro = false; if (ctxPendiente) { var pa = ctxPendiente; ctxPendiente = null; mostrarContexto(pa); } });   /* se cierre con el botón o con Esc */
  $('infoCerrar').textContent = TXT.cerrar;

  var datos = null, geo = null, anioGuia = null;
  var COLORES = ['#8b4cc0', '#C9A24B', '#b9b1c9'];  /* violeta, oro y plata: la paleta de efectos de las actividades */
  var PASO = 4;                                      /* separación (px) de las muestras con que se mide el camino */

  /* ---------- El camino: una curva muestreada (año ↔ posición) que sirve para los dos formatos ----------
     · móvil: camino sinuoso vertical.
     · escritorio: serpiente de 4 filas horizontales unidas por curvas en U, como el ejemplo, a todo el ancho. */
  function medir() {
    var linea = $('linea'), W = linea.clientWidth, e = datos.escala, serp = window.innerWidth >= 900;
    var g = { W: W, serp: serp, pts: [], filas: 4 };
    function meter(x, y, fila) { g.pts.push({ x: x, y: y, fila: fila }); }
    if (!serp) {
      g.px = 10; g.top = 56; g.amp = 10; g.per = 820; g.maxH = 135; g.cx = Math.round(W / 2);
      g.gap = g.amp + 40; g.colW = g.cx - g.gap;
      var yFin = g.top + (e.fin - e.inicio) * g.px;
      for (var y = g.top; y <= yFin + 0.1; y += PASO) { meter(g.cx + g.amp * Math.sin(2 * Math.PI * y / g.per), y, 0); }
      g.alto = yFin + 90;
    } else {
      var topLinea = linea.getBoundingClientRect().top + window.pageYOffset;
      var disp = window.innerHeight - topLinea - $('bandeja').offsetHeight - 14;   /* que quepa en una pantalla */
      var H = Math.max(480, disp), R = H / 4, r = R / 2, pad = 30;
      g.R = R; g.alto = H; g.maxH = 190;
      var xL = pad + r, xR = W - pad - r, L = xR - xL; g.xL = xL; g.xR = xR;
      var yf = function (i) { return R * (i + 1) - 18; };   /* altura del camino de cada fila: arriba queda sitio para las islas */
      for (var i = 0; i < 4; i++) {
        var dir = i % 2 === 0 ? 1 : -1;
        for (var t = 0; t < L; t += PASO) { meter(dir > 0 ? xL + t : xR - t, yf(i), i); }
        if (i < 3) {
          var cxb = dir > 0 ? xR : xL, cyb = (yf(i) + yf(i + 1)) / 2;
          for (var f = 0; f < Math.PI; f += PASO / r) { meter(cxb + dir * r * Math.sin(f), cyb - r * Math.cos(f), i); }
        }
      }
      meter(xR - L, yf(3), 3);   /* la última fila va de derecha a izquierda: acaba en el borde izquierdo */
      g.yf = yf;
    }
    var n = g.pts.length; g.pts.forEach(function (q, k) { q.a = e.inicio + (e.fin - e.inicio) * k / (n - 1); });
    g.pxAnio = (n - 1) * PASO / (e.fin - e.inicio);
    g.punto = function (a) {   /* posición del año a en el camino */
      var k = (a - e.inicio) / (e.fin - e.inicio) * (n - 1); k = Math.max(0, Math.min(n - 1, k));
      var i0 = Math.floor(k), i1 = Math.min(n - 1, i0 + 1), f = k - i0;
      return { x: g.pts[i0].x + (g.pts[i1].x - g.pts[i0].x) * f, y: g.pts[i0].y + (g.pts[i1].y - g.pts[i0].y) * f, fila: g.pts[i0].fila };
    };
    g.cerca = function (x, y) {   /* año del punto del camino más cercano a (x, y) */
      var mejor = 1e12, ma = e.inicio;
      g.pts.forEach(function (q) { var d = (q.x - x) * (q.x - x) + (q.y - y) * (q.y - y); if (d < mejor) { mejor = d; ma = q.a; } });
      return ma;
    };
    return g;
  }
  function trazo(a1, a2, dx, dy) {   /* tramo del camino entre dos años, desplazado dx, dy */
    var p = [];
    geo.pts.forEach(function (q) { if (q.a >= a1 && q.a <= a2) { p.push((q.x + dx).toFixed(1) + ' ' + (q.y + dy).toFixed(1)); } });
    return p.length > 1 ? 'M' + p.join(' L') : '';
  }

  function dibujar() {
    var linea = $('linea'), cam = $('camino'), con = $('conectores');
    geo = medir();
    Array.prototype.slice.call(linea.querySelectorAll('.isla, .marca, .pin, .dif')).forEach(function (n) { n.remove(); });
    cam.textContent = ''; con.textContent = '';
    var e = datos.escala, serp = geo.serp;
    var alto = geo.alto;
    cam.appendChild(svg('path', { 'class': 'via', d: trazo(e.inicio, e.fin, 0, 0) }));
    cam.appendChild(svg('path', { 'class': 'via-luz', d: trazo(e.inicio, e.fin, 0, 0) }));

    /* marcas de año cada 25 años (cada 100 destacada) */
    for (var a = e.inicio; a <= e.fin; a += 25) {
      var q = geo.punto(a), m = el('div', 'marca' + (a % 100 === 0 ? ' siglo' : ''), String(a));
      m.style.left = q.x + 'px'; m.style.top = q.y + 'px'; linea.appendChild(m);
    }

    var minLong = 9 / geo.pxAnio / 2;   /* un tramo de un solo año se ve al menos con unos 9 px */
    var finCarril = { r: [], l: [], s: [] }, libre = { r: 0, l: 0 }, filas = [[], [], [], []];
    datos.islas.forEach(function (isl, i) {
      var col = COLORES[i % 3], mid = (isl.inicio + isl.fin) / 2, pm = geo.punto(mid);
      var h, w, lado;
      if (!serp) { h = Math.min(geo.maxH, geo.colW / isl.ratio); w = Math.min(h * isl.ratio, geo.colW); }
      else { h = Math.min(geo.maxH, geo.R - 34); w = h * isl.ratio; if (w > 170 + h * 0.4) { w = 170 + h * 0.4; h = w / isl.ratio; } }
      var info = { isl: isl, i: i, col: col, mid: mid, pm: pm, h: h, w: w };
      if (!serp) {
        /* móvil: la isla va al lado con más sitio libre cerca de su año; su tramo de años va junto al camino, en su carril */
        var alto2 = h + 44, ideal = Math.max(pm.y - h / 2, 6), tr = Math.max(ideal, libre.r), tl = Math.max(ideal, libre.l);
        lado = tl < tr ? 'l' : 'r'; var sg = lado === 'r' ? 1 : -1, top = lado === 'r' ? tr : tl; libre[lado] = top + alto2 + 10;
        var c = 0; while (finCarril[lado][c] !== undefined && finCarril[lado][c] >= isl.inicio) { c++; }
        finCarril[lado][c] = Math.max(isl.fin, isl.inicio + 1);
        cam.appendChild(svg('path', { 'class': 'tramo', d: trazo(isl.inicio - minLong, isl.fin + minLong, sg * (10 + c * 8), 0), stroke: col }));
        var bx0 = lado === 'r' ? geo.cx + geo.gap : geo.cx - geo.gap - geo.colW;
        var b = crearIsla(info, 0); b.style.left = bx0 + 'px'; b.style.top = top + 'px'; b.style.width = geo.colW + 'px';
        var bx = pm.x + sg * (13 + c * 8), ex = geo.cx + sg * (geo.amp + 31 + (i % 3) * 4), yi = top + h / 2, fin = lado === 'r' ? bx0 - 3 : bx0 + geo.colW + 3;
        con.appendChild(svg('path', { stroke: col, d: 'M' + bx + ' ' + pm.y + ' L' + ex + ' ' + pm.y + ' L' + ex + ' ' + yi + ' L' + fin + ' ' + yi }));
        alto = Math.max(alto, top + alto2 + 30);
      } else {
        /* escritorio: la isla va encima del camino de su fila; su tramo se dibuja sobre el camino, en un carril si se solapa */
        var c2 = 0; while (finCarril.s[c2] !== undefined && finCarril.s[c2] >= isl.inicio) { c2++; }
        finCarril.s[c2] = Math.max(isl.fin, isl.inicio + 1); info.c = c2;
        cam.appendChild(svg('path', { 'class': 'tramo', d: trazo(isl.inicio - minLong, isl.fin + minLong, 0, -(7 + c2 * 7)), stroke: col }));
        info.fila = Math.min(3, pm.fila); info.x = pm.x; filas[info.fila].push(info);
      }
    });
    if (serp) {
      filas.forEach(function (lista, f) {
        lista.sort(function (u, v) { return u.x - v.x; });
        var sep = 12, min = 8 + 0, max = geo.W - 8;
        lista.forEach(function (it, k) { var prev = lista[k - 1]; it.x = Math.max(it.x, prev ? prev.x + (prev.w + it.w) / 2 + sep : it.w / 2 + min); });
        for (var k = lista.length - 1; k >= 0; k--) { var it = lista[k], sig = lista[k + 1]; it.x = Math.min(it.x, sig ? sig.x - (sig.w + it.w) / 2 - sep : max - it.w / 2); }
        lista.forEach(function (it) {
          var yRoad = geo.yf(f), top = yRoad - 20 - it.h;
          var b = crearIsla(it, 1); b.style.left = (it.x - it.w / 2) + 'px'; b.style.top = top + 'px'; b.style.width = it.w + 'px'; b.style.height = it.h + 'px';
          con.appendChild(svg('path', { stroke: it.col, d: 'M' + it.x + ' ' + (top + it.h) + ' L' + it.pm.x + ' ' + (it.pm.y - (7 + it.c * 7) - 3) }));
        });
      });
    }
    linea.style.height = alto + 'px'; linea.style.setProperty('--pw', tamPin() + 'px');
    puestos.forEach(function (pp) { colocarPin(pinLinea(pp), pp.real); });
    if (anioGuia !== null) { ponerGuia(anioGuia); }
  }

  /* botón de una isla: imagen + leyenda (nombre y años) */
  function crearIsla(it, serp) {
    var isl = it.isl, b = el('button', 'isla' + (serp ? ' serp' : '')); b.type = 'button';
    var img = el('img'); img.src = ruta(isl.imagen); img.alt = ''; img.style.width = it.w + 'px'; img.style.margin = '0 auto'; img.width = Math.round(it.w); img.height = Math.round(it.h); img.decoding = 'async';
    var nom = el('span', 'nombre', L(isl.nombre)), an = el('span', 'anios', (isl.id === 'industrial' ? TXT.aproxima : '') + TXT.anios(isl.inicio, isl.fin));
    b.appendChild(img);
    /* isla con vídeo: símbolo de play en el centro de la imagen, que solo se ve al ampliarse (ratón o teclado; Mireia, 01-12-2026) */
    if (isl.video && isl.video.youtube) {
      var play = el('span', 'play'); play.setAttribute('aria-hidden', 'true'); play.style.top = Math.round(it.h / 2) + 'px'; b.appendChild(play);
    }
    if (serp) { var ley = el('span', 'leyenda'); ley.appendChild(nom); ley.appendChild(an); b.appendChild(ley); } else { b.appendChild(nom); b.appendChild(an); }
    b.setAttribute('aria-label', L(isl.nombre) + ', ' + TXT.anios(isl.inicio, isl.fin));
    b.addEventListener('click', function (ev) { ev.stopPropagation(); abrirInfo(isl); });
    if (serp) { b.style.transformOrigin = it.x < geo.W * 0.15 ? '0% 100%' : (it.x > geo.W * 0.85 ? '100% 100%' : '50% 100%'); }
    $('linea').appendChild(b);
    return b;
  }

  /* ---------- Línea guía: se marca un año tocando el camino ---------- */
  function ponerGuia(a) {
    var e = datos.escala; a = Math.max(e.inicio, Math.min(e.fin, Math.round(a))); anioGuia = a;
    var q = geo.punto(a), g = $('guia'), an = $('guiaAnio'); g.hidden = false;
    if (!geo.serp) { g.className = 'guia hor'; g.style.cssText = 'top:' + q.y + 'px'; an.style.left = q.x + 'px'; an.style.top = ''; }
    else { var hh = geo.R * 0.8; g.className = 'guia ver'; g.style.cssText = 'left:' + q.x + 'px;top:' + (q.y - hh / 2) + 'px;height:' + hh + 'px'; an.style.left = '0'; an.style.top = '-24px'; }
    an.textContent = TXT.anio(a);
  }
  /* si el año de la guía queda debajo de la imagen de contexto, se repite por encima de ella */
  function sincGuiaTop() {
    var g = $('guia'), top = $('guiaTop'), c = $('contexto');
    if (g.hidden || c.hidden) { top.hidden = true; return; }
    var a = $('guiaAnio').getBoundingClientRect(), r = c.getBoundingClientRect();
    var tapa = a.right > r.left && a.left < r.right && a.bottom > r.top && a.top < r.bottom;
    top.hidden = !tapa; if (!tapa) { return; }
    top.textContent = $('guiaAnio').textContent; top.style.left = (a.left + a.width / 2) + 'px'; top.style.top = a.top + 'px';
  }
  new MutationObserver(sincGuiaTop).observe($('guia'), { attributes: true, attributeFilter: ['hidden', 'style', 'class'] });
  new MutationObserver(sincGuiaTop).observe($('guiaAnio'), { characterData: true, childList: true, attributes: true, attributeFilter: ['style'] });
  window.addEventListener('scroll', sincGuiaTop, { passive: true });
  $('linea').addEventListener('click', function (ev) {
    if (arr) { return; }
    var r = $('linea').getBoundingClientRect(); ponerGuia(geo.cerca(ev.clientX - r.left, ev.clientY - r.top)); actualizarAcc();
  });

  /* ---------- Cuadro de información de una isla ---------- */
  function abrirInfo(isl) {
    $('infoImg').src = ruta(isl.imagen); $('infoTitulo').textContent = L(isl.nombre); $('infoAnios').textContent = TXT.anios(isl.inicio, isl.fin);
    $('infoNota').textContent = isl.descripcion ? L(isl.descripcion) : '';   /* solo texto pensado para el público; la «nota» de los datos es interna */
    $('infoNota').hidden = !isl.descripcion; $('infoNota').style.textAlign = 'center'; $('infoFrase').textContent = isl.frase ? L(isl.frase) : ''; $('infoFrase').hidden = !isl.frase;
    prepararVideo(isl);
    $('info').showModal();
  }
  /* Vídeo de la isla (canal de YouTube «Memorias de Pez», idea de Mireia 01-12-2026). Hasta que se pulsa el botón no se
     carga nada de YouTube (ni la miniatura): así no se conecta con YouTube ni guarda cookies sin que la persona lo pida.
     Se usa youtube-nocookie.com y rel=0 (al acabar, solo sugiere vídeos del mismo canal). Pez provisional: emoticono 🐡,
     hasta tener permiso para usar el logo del canal. */
  function prepararVideo(isl) {
    var caja = $('infoVideo'); caja.textContent = ''; $('info').classList.remove('con-video');
    var v = isl.video; caja.hidden = !(v && v.youtube); if (caja.hidden) { return; }
    var b = el('button', 'btn-video'); b.type = 'button';
    var pez = el('span', 'pez', '🐡'); pez.setAttribute('aria-hidden', 'true'); b.appendChild(pez); b.appendChild(el('span', '', TXT.verVideo));
    caja.appendChild(b); caja.appendChild(el('p', 'aviso-video', TXT.avisoVideo));
    b.addEventListener('click', function () {
      var marco = el('div', 'marco-video'), f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.youtube) + '?autoplay=1&rel=0';
      f.title = TXT.videoTit(L(isl.nombre)); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      marco.appendChild(f); caja.textContent = ''; caja.appendChild(marco);
      $('info').classList.add('con-video');   /* la imagen de la isla se esconde para que el vídeo quepa sin bajar */
      $('infoCerrar').focus();   /* no en el vídeo: dentro del reproductor, Escape ya no cerraría la ventana (se llega con Mayús+Tab) */
    });
  }
  /* al cerrar la ventana se quita el vídeo (si no, seguiría sonando) */
  $('info').addEventListener('close', function () { $('infoVideo').textContent = ''; $('info').classList.remove('con-video'); });
  $('infoCerrar').addEventListener('click', function () { $('info').close(); });
  $('info').addEventListener('click', function (ev) { if (ev.target === $('info')) { $('info').close(); } });

  /* ---------- El juego: parejas de cartas y punteros ----------
     Fases de cada ronda: «juego» (se colocan los dos punteros) → «listo» (se ilumina el recorrido y la diferencia; botón «Ver explicación»)
     → «explicado» (las cartas pasan de pregunta a explicación) → siguiente pareja. */
  var IMG_REL = '/img/opt/puntero-relieve.webp', IMG_LISO = '/img/opt/puntero-liso.webp', RATIO_PIN = 1.51;
  var ronda = 0, fase = 'juego', puestos = [], hechas = {}, seleccion = null, arr = null, cartasRonda = [], rondasHechas = 0;

  function tamPin() { return geo && geo.serp ? 66 : 56; }
  function anuncia(t) { $('anuncio').textContent = ''; setTimeout(function () { $('anuncio').textContent = t; }, 40); }
  function elPin(clase, img, centro, tipo) {
    var p = el('div', clase), i = el('img'); i.src = img; i.alt = ''; i.draggable = false; p.appendChild(i);
    p.appendChild(el('span', 'pin-centro ' + (tipo || 'frase'), centro)); return p;
  }

  /* puntero en la línea: de frente, la frase; al pulsarlo gira y enseña el año (relieve) y a los 3 s vuelve a la frase */
  function pinLinea(p) {
    var pin = el('div', 'pin'), giro = el('div', 'pin-giro');
    pin.tabIndex = 0; pin.setAttribute('role', 'button'); pin.setAttribute('aria-label', L(p.c.titulo) + '. ' + TXT.girar);
    if (p.ronda !== ronda) { pin.classList.add('antiguo'); }
    if (p.real < datos.escala.inicio) { pin.classList.add('fuera'); pin.appendChild(el('span', 'etq-antes', TXT.antes(datos.escala.inicio))); }   /* el puntero se queda en el borde de la línea */
    giro.appendChild(elPin('cara frente', IMG_LISO, L(p.c.titulo), 'frase')); giro.appendChild(elPin('cara dorso', IMG_REL, p.c.anioPin ? L(p.c.anioPin) : String(p.real), p.c.anioPin ? 'anio largo' : 'anio')); pin.appendChild(giro);
    function alternar() {
      var v = pin.classList.toggle('girado'); clearTimeout(pin._t);
      if (v) { pin._t = setTimeout(function () { pin.classList.remove('girado'); }, 3200); anuncia(L(p.c.titulo) + ': ' + p.realTxt); }
    }
    pin.addEventListener('click', function (ev) { ev.stopPropagation(); alternar(); });
    pin.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); alternar(); } });
    $('linea').appendChild(pin); return pin;
  }
  /* si el punto queda fuera de la zona cómoda de la pantalla (solo en móvil) se desplaza lo justo para verlo */
  function asegurarVisible(a) {
    if (geo.serp) { return; }
    var r = $('linea').getBoundingClientRect(), y = r.top + geo.punto(a).y, tope = $('bandeja').getBoundingClientRect().top;
    if (y < 110 || y > tope - 60) { window.scrollTo({ top: window.pageYOffset + y - Math.max(130, tope * 0.35), behavior: sinEfectos ? 'auto' : 'smooth' }); }
  }
  /* al corregirse el puntero se dice, en la bandeja, el año que se puso, el real y la diferencia (una entrada por puntero) */
  function mostrarCorrige(p) {
    var m = (cartasRonda.some(function (c) { return c.rango; }) ? TXT.unos + ' ' : ''), dif = p.diff === 0 ? TXT.exacto : m + TXT.difAnios(p.diff);
    var it = el('div', 'res-item');   /* cuadro de la bandeja: hueco a la derecha de las tarjetas (≥1820 px) o columna de la derecha (móvil) */
    it.appendChild(el('strong', '', L(p.c.titulo))); it.appendChild(el('span', '', TXT.tuAnioReal(p.guess, p.realTxt))); it.appendChild(el('span', 'dif-txt', dif));
    $('resPin').appendChild(it);
    var ct = $('carta-' + p.c.id).querySelector('.txt');   /* la misma información dentro de la tarjeta (escritorio intermedio) */
    if (ct) { var rc = el('div', 'res-card'); rc.appendChild(el('span', '', TXT.tuAnioReal(p.guess, p.realTxt))); rc.appendChild(el('span', 'dif-txt', dif)); ct.appendChild(rc); }
  }
  /* puntero recién colocado: llega a su sitio, se agranda solo, gira para enseñar el año, vuelve a girar para la frase,
     se hace pequeño y entonces sale el aviso con lo que se ha fallado. Devuelve cuánto dura (0 sin efectos). */
  function secuenciaPin(pin, p, dur) {
    if (sinEfectos) { mostrarCorrige(p); return 0; }
    var t0 = dur + 50;   /* cuando el puntero ya ha recorrido el camino */
    setTimeout(function () { pin.classList.add('auto'); }, t0);
    setTimeout(function () { pin.classList.add('girado'); }, t0 + 400);
    setTimeout(function () { pin.classList.remove('girado'); }, t0 + 1900);
    setTimeout(function () { pin.classList.remove('auto'); }, t0 + 2600);
    setTimeout(function () { mostrarCorrige(p); }, t0 + 2950);
    return t0 + 2950;
  }
  /* el puntero recorre el camino de la línea, año a año, desde donde se soltó hasta su sitio (también por las curvas de la serpiente) */
  function viajar(pin, desde, hasta, dur, fin) {
    var t0 = null;
    function paso(t) {
      if (t0 === null) { t0 = t; }
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);   /* frena al llegar */
      colocarPin(pin, desde + (hasta - desde) * e);
      if (k < 1) { requestAnimationFrame(paso); } else if (fin) { fin(); }
    }
    requestAnimationFrame(paso);
  }
  function colocarPin(pin, anio) { var q = geo.punto(anio); pin.style.left = q.x + 'px'; pin.style.top = q.y + 'px'; }

  /* el recorrido entre los dos puntos se ilumina un momento y se comenta la diferencia en años */
  function mostrarRuta() {
    if (fase === 'juego') { return; }
    var ys = cartasRonda.map(function (c) { return c.anio; }), a = Math.min.apply(null, ys), b = Math.max.apply(null, ys), d = trazo(a, b, 0, 0);
    if (!d) { return; }
    var path = svg('path', { 'class': 'ruta', d: d }); $('camino').appendChild(path);
    var len = path.getTotalLength(); path.style.strokeDasharray = len; path.style.strokeDashoffset = sinEfectos ? 0 : len; void path.getBoundingClientRect();
    if (!sinEfectos) { path.style.transition = 'stroke-dashoffset 1.6s ease-in-out, opacity .7s'; } path.style.strokeDashoffset = 0;
    var m = geo.punto((a + b) / 2), pill = el('div', 'dif', (cartasRonda.some(function (c) { return c.rango; }) ? TXT.unos + ' ' : '') + TXT.difAnios(b - a)); var lim = $('bandeja').getBoundingClientRect().top - $('linea').getBoundingClientRect().top - 12;   /* que el cartel no quede debajo de la bandeja */
    pill.style.left = Math.max(130, Math.min(geo.W - 130, m.x)) + 'px'; pill.style.top = Math.min(m.y, lim + 30) + 'px'; $('linea').appendChild(pill);
    asegurarVisible((a + b) / 2);
    setTimeout(function () { path.classList.add('apaga'); pill.classList.add('apaga'); }, 5000);
    setTimeout(function () { path.remove(); pill.remove(); }, 5800);
  }

  /* colocar: el puntero aparece donde lo soltó la jugadora y se corrige hasta su año real */
  function colocar(c, guess) {
    var real = c.anio, rg = c.rango, diff = rg ? (guess >= rg[0] && guess <= rg[1] ? 0 : Math.min(Math.abs(guess - rg[0]), Math.abs(guess - rg[1]))) : (real < datos.escala.inicio ? Math.max(0, guess - datos.escala.inicio - 2) : Math.abs(guess - real)),   /* un hecho anterior a la escala se «acierta» colocándolo en el borde */
        p = { c: c, ronda: ronda, guess: guess, real: real, diff: diff, realTxt: c.anioTexto ? L(c.anioTexto) : String(real) + (real < datos.escala.inicio ? ' (' + TXT.antes(datos.escala.inicio).toLowerCase() + ')' : '') };   /* si el hecho es de una década («rango»), cualquier año dentro cuenta como acierto */
    hechas[c.id] = p; puestos.push(p);
    var pin = pinLinea(p), meta = Math.max(real, datos.escala.inicio), dur = sinEfectos ? 0 : Math.max(700, Math.min(2200, 500 + Math.abs(guess - meta) * 9));
    colocarPin(pin, guess);
    if (dur) { viajar(pin, guess, meta, dur); } else { colocarPin(pin, meta); }
    asegurarVisible(meta); var espera = secuenciaPin(pin, p, dur);
    /* en la bandeja el puntero se queda como hueco apagado, con el año en el relieve */
    var b = $('carta-' + c.id).querySelector('.pin-b'); b.classList.add('puesto'); b.querySelector('img').src = IMG_REL; b.tabIndex = -1;
    var cen = b.querySelector('.pin-centro'); cen.className = 'pin-centro anio' + (c.anioPin ? ' largo' : ''); cen.textContent = c.anioPin ? L(c.anioPin) : String(real);
    anuncia(L(c.titulo) + ': ' + TXT.colocado);
    $('guia').hidden = true; anioGuia = null;
    var libre = cartasRonda.filter(function (x) { return !hechas[x.id]; })[0];
    if (libre) { seleccionar(libre); }
    else {
      seleccion = c.id; Array.prototype.forEach.call(document.querySelectorAll('.carta'), function (n) { n.classList.remove('sel'); });
      /* cuando acaba la secuencia del segundo puntero: se ilumina el recorrido y aparece «Ver explicación» */
      setTimeout(function () { fase = 'listo'; document.body.dataset.fase = fase; pintarTextoSel(); actualizarAcc(); mostrarRuta(); }, espera);
    }
  }

  /* ----- arrastrar el puntero de la bandeja ----- */
  function actualizarArr() {
    var tipX = arr.px, tipY = arr.py - (arr.touch ? 36 : 0), pw = tamPin(), ph = pw * RATIO_PIN;
    arr.f.style.left = (tipX - pw / 2) + 'px'; arr.f.style.top = (tipY - ph) + 'px';
    var r = $('linea').getBoundingClientRect(), lx = tipX - r.left, ly = tipY - r.top, a = Math.round(geo.cerca(lx, ly)), q = geo.punto(a);
    arr.ok = Math.hypot(q.x - lx, q.y - ly) < (geo.serp ? geo.R * 0.6 : 120) && lx > -30 && lx < r.width + 30;
    arr.anio = a; arr.f.classList.toggle('ok', arr.ok);
    if (arr.ok) { ponerGuia(a); } else { $('guia').hidden = true; anioGuia = null; }
  }
  function moverArr(ev) {
    arr.px = ev.clientX; arr.py = ev.clientY;
    if (!arr.mov && Math.hypot(arr.px - arr.x0, arr.py - arr.y0) > 6) {
      arr.mov = true; arr.b.classList.add('en-mano');
      arr.f = elPin('pin flot', IMG_LISO, L(arr.c.titulo), 'frase'); arr.f.style.setProperty('--pw', tamPin() + 'px'); document.body.appendChild(arr.f);
    }
    if (arr.mov) { actualizarArr(); }
  }
  function soltarArr(cancelar) {
    var a = arr; arr = null; document.body.classList.remove('arrastrando');
    if (a.f) { a.f.remove(); } a.b.classList.remove('en-mano');
    if (!a.mov) { if (!cancelar) { seleccionar(a.c); } return; }
    $('guia').hidden = true; anioGuia = null;
    if (!cancelar && a.ok) { colocar(a.c, a.anio); }
    else { $('ayuda').textContent = TXT.sueltaEnCamino; setTimeout(function () { if (!arr && fase === 'juego') { $('ayuda').textContent = TXT.ayudaArrastra; } }, 2600); actualizarAcc(); }
  }
  /* El seguimiento del arrastre va a nivel de ventana, con varias vías de escape, para que el puntero nunca se quede «encallado»
     si el navegador pierde el aviso de que se ha soltado (ratón fuera de la ventana, cambio de pestaña, menú contextual…). */
  window.addEventListener('pointermove', function (ev) {
    if (!arr) { return; }
    if (ev.pointerType === 'mouse' && ev.buttons === 0) { soltarArr(false); return; }   /* se soltó el botón sin que llegara el aviso */
    moverArr(ev);
  });
  window.addEventListener('pointerup', function () { if (arr) { soltarArr(false); } });
  window.addEventListener('pointercancel', function () { if (arr) { soltarArr(true); } });
  window.addEventListener('blur', function () { if (arr) { soltarArr(true); } });
  document.addEventListener('visibilitychange', function () { if (arr) { soltarArr(true); } });
  document.addEventListener('contextmenu', function () { if (arr) { soltarArr(true); } });
  document.addEventListener('keydown', function (ev) { if (arr && ev.key === 'Escape') { soltarArr(true); } });

  /* al acercarse al borde de la pantalla, la página se desplaza sola para llegar a cualquier año */
  function bucle() {
    if (!arr) { return; }
    /* solo en móvil (camino vertical) y solo si el dedo se queda un momento junto al borde: en escritorio la línea cabe entera y no hace falta */
    if (arr.mov && !geo.serp) {
      var tope = $('bandeja').getBoundingClientRect().top, v = 0, zona = 0;
      if (arr.py < 70) { v = -Math.ceil((70 - arr.py) / 7); zona = -1; } else if (arr.py > tope - 70 && arr.py < tope) { v = Math.ceil((arr.py - (tope - 70)) / 7); zona = 1; }
      if (zona !== arr.zona) { arr.zona = zona; arr.desde = performance.now(); }
      if (v && performance.now() - arr.desde > 350) { window.scrollBy(0, v); actualizarArr(); }
    }
    requestAnimationFrame(bucle);
  }

  /* ----- cartas de la bandeja ----- */
  /* ----- imagen de contexto de la pareja (campo «contexto» en timeline.json): centro → esquina superior derecha ----- */
  var ctxT = 0;
  var esperandoIntro = false, ctxPendiente = null;   /* mientras está abierta la ventana «Cómo se juega», la foto grande de la primera pareja espera: sale al cerrarla */
  function posContexto() {   /* cuánto hay que desplazarla desde su esquina hasta el centro de la pantalla */
    var f = $('contexto'), w = f.offsetWidth, h = f.offsetHeight;
    f.style.setProperty('--dx', -(window.innerWidth / 2 - 14 - w / 2) + 'px'); f.style.setProperty('--dy', (window.innerHeight / 2 - 104 - h / 2) + 'px');
  }
  function llevarRincon() { clearTimeout(ctxT); var f = $('contexto'); f.classList.remove('centro'); f.classList.add('rincon'); }
  function llevarCentro() { clearTimeout(ctxT); var f = $('contexto'); posContexto(); f.classList.remove('rincon'); f.classList.add('centro'); ctxT = setTimeout(llevarRincon, 4500); }
  function mostrarContexto(pa) {
    var f = $('contexto'); clearTimeout(ctxT); f.className = 'contexto';
    if (!pa.contexto) { f.hidden = true; return; }
    var c = pa.contexto, img = $('ctxImg');
    img.alt = c.alt ? L(c.alt) : ''; var ro = $('ctxRotulo'); ro.hidden = !c.rotulo; ro.textContent = c.rotulo ? L(c.rotulo) : '';
    function sale() { f.hidden = false; posContexto(); void f.offsetWidth; f.classList.add('centro'); ctxT = setTimeout(llevarRincon, sinEfectos ? 1800 : 3200); }
    img.onload = sale; img.onerror = function () { f.hidden = true; }; img.src = ruta(c.imagen); if (img.complete && img.naturalWidth) { img.onload = null; sale(); }
  }
  $('contexto').addEventListener('click', function () { if (this.classList.contains('centro')) { llevarRincon(); } else { llevarCentro(); } });
  window.addEventListener('resize', function () { if ($('contexto').classList.contains('centro')) { posContexto(); } });

  function seleccionar(c) {
    seleccion = c.id;
    Array.prototype.forEach.call(document.querySelectorAll('.carta'), function (n) { n.classList.toggle('sel', n.id === 'carta-' + c.id); });
    pintarTextoSel(); actualizarAcc();
  }
  /* en móvil antes de explicar solo se ven los punteros: aquí se lee la pregunta de la carta elegida */
  function pintarTextoSel() {
    var t = $('textoSel'); t.textContent = ''; t.hidden = fase === 'explicado';
    var c = cartasRonda.filter(function (x) { return x.id === seleccion; })[0]; if (!c || fase === 'explicado') { return; }
    t.appendChild(el('p', '', L(c.pregunta)));
  }
  /* texto de la carta: la pregunta (sin año) mientras se juega y la explicación (con el resultado) al terminar la pareja */
  function pintarTxt(c) {
    var txt = $('carta-' + c.id).querySelector('.txt'); txt.textContent = '';
    if (fase === 'explicado' && hechas[c.id]) { txt.appendChild(el('h3', '', L(c.tituloLargo || c.titulo))); txt.appendChild(el('p', '', L(c.explicacion))); }
    else { txt.appendChild(el('p', 'pregunta', L(c.pregunta))); }
  }
  function crearCarta(c) {
    var art = el('article', 'carta'); art.id = 'carta-' + c.id;
    var b = el('button', 'pin-b'); b.type = 'button'; b.setAttribute('aria-label', TXT.punteroDe(L(c.titulo)));
    var i = el('img'); i.src = IMG_LISO; i.alt = ''; i.draggable = false; b.appendChild(i); b.appendChild(el('span', 'pin-centro frase', L(c.titulo)));
    b.addEventListener('pointerdown', function (ev) {
      if (hechas[c.id] || ev.button > 0) { return; }
      if (arr) { soltarArr(true); }   /* un arrastre anterior sin cerrar (p. ej. un segundo dedo): se cancela y se limpia */
      Array.prototype.forEach.call(document.querySelectorAll('.pin.flot'), function (n) { n.remove(); });
      ev.preventDefault(); try { b.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura */ }
      arr = { c: c, b: b, x0: ev.clientX, y0: ev.clientY, px: ev.clientX, py: ev.clientY, mov: false, touch: ev.pointerType !== 'mouse', f: null, ok: false, anio: null };
      document.body.classList.add('arrastrando'); if ($('contexto').classList.contains('centro')) { llevarRincon(); } requestAnimationFrame(bucle);
    });
    /* con teclado: Intro elige un año, flechas lo mueven (Mayús = de 10 en 10), Intro otra vez lo coloca, Esc cancela */
    b.addEventListener('keydown', function (ev) {
      if (hechas[c.id]) { return; }
      var k = ev.key;
      if (k === 'Enter' || k === ' ') {
        ev.preventDefault();
        if (seleccion === c.id && anioGuia !== null) { var a = anioGuia; $('guia').hidden = true; anioGuia = null; colocar(c, a); }
        else { seleccionar(c); ponerGuia(anioGuia !== null ? anioGuia : 1900); anuncia(TXT.anio(anioGuia)); actualizarAcc(); }
      } else if (seleccion === c.id && anioGuia !== null && (k === 'ArrowLeft' || k === 'ArrowDown' || k === 'ArrowRight' || k === 'ArrowUp')) {
        ev.preventDefault(); ponerGuia(anioGuia + ((k === 'ArrowLeft' || k === 'ArrowDown') ? -1 : 1) * (ev.shiftKey ? 10 : 1));
        anuncia(TXT.anio(anioGuia)); $('guia').scrollIntoView({ block: 'nearest' }); actualizarAcc();
      } else if (k === 'Escape') { $('guia').hidden = true; anioGuia = null; actualizarAcc(); }
    });
    art.appendChild(b); art.appendChild(el('div', 'txt')); art.addEventListener('click', function () { if (fase !== 'explicado') { seleccionar(c); } });
    return art;
  }

  /* botones de la bandeja: «Colocar» (al tocar la línea), «Ver explicación», «Siguiente pareja» y «Ver el resumen» */
  function actualizarAcc() {
    var acc = $('acc'); acc.textContent = '';
    if (!cartasRonda.length) { return; }
    if (fase === 'listo' || fase === 'explicado') {
      var pa = datos.parejas[ronda], n = Math.abs(cartasRonda[0].anio - cartasRonda[1].anio), bt;
      $('comp').textContent = pa.comparacion ? L(pa.comparacion).replace('{n}', n) : ''; $('ayuda').textContent = '';
      if (fase === 'listo') { bt = el('button', 'btn primario brilla', TXT.verExplicacion); bt.addEventListener('click', verExplicacion); }
      else { bt = el('button', 'btn primario', ronda + 1 < datos.parejas.length ? TXT.siguiente : TXT.verResumen); bt.addEventListener('click', siguienteRonda); }
      bt.type = 'button'; acc.appendChild(bt);
    } else if (seleccion && anioGuia !== null && !hechas[seleccion]) {
      var cc = cartasRonda.filter(function (x) { return x.id === seleccion; })[0], b2 = el('button', 'btn primario', TXT.colocarEn(anioGuia)); b2.type = 'button';
      b2.addEventListener('click', function () { var a = anioGuia; $('guia').hidden = true; anioGuia = null; colocar(cc, a); });
      acc.appendChild(b2);
    }
  }
  function verExplicacion() {
    fase = 'explicado'; document.body.dataset.fase = fase; rondasHechas = Math.max(rondasHechas, ronda + 1);
    $('cartas').classList.add('expl'); cartasRonda.forEach(pintarTxt); pintarTextoSel(); actualizarAcc();
    $('bandeja').scrollTop = 0;
  }
  /* tras cada pareja: «Seguir jugando» pasa a las siguientes cartas; tras la última sale el resumen final, con «Jugar otra vez» */
  function siguienteRonda() { ronda++; if (ronda < datos.parejas.length) { iniciarRonda(); } else { mostrarFinal(); } }
  function iniciarRonda() {
    var pa = datos.parejas[ronda]; cartasRonda = pa.cartas; hechas = {}; fase = 'juego'; document.body.dataset.fase = fase;
    Array.prototype.forEach.call(document.querySelectorAll('.pin'), function (n) { n.classList.add('antiguo'); });   /* los de la ronda anterior pasan a «ya jugados» */
    $('ronda').textContent = TXT.ronda(ronda + 1, datos.parejas.length); $('resPin').textContent = ''; $('comp').textContent = ''; $('ayuda').textContent = TXT.ayudaArrastra;
    var cont = $('cartas'); cont.textContent = ''; cont.className = 'cartas'; pa.cartas.forEach(function (c) { cont.appendChild(crearCarta(c)); pintarTxt(c); });
    seleccionar(pa.cartas[0]);
    if (esperandoIntro) { ctxPendiente = pa; $('contexto').hidden = true; } else { mostrarContexto(pa); }
  }
  function mostrarFinal() {
    $('contexto').hidden = true; clearTimeout(ctxT); cartasRonda = []; var cont = $('cartas'); cont.textContent = ''; cont.className = 'cartas'; $('ronda').textContent = TXT.resumen; $('resPin').textContent = ''; $('ayuda').textContent = ''; $('textoSel').textContent = '';
    var media = Math.round(puestos.reduce(function (t, p) { return t + p.diff; }, 0) / Math.max(1, puestos.length));
    cont.appendChild(el('p', 'final', TXT.finalTexto(puestos.length, media))); $('comp').textContent = TXT.finalMensaje;
    if (window.FeministLogros) { window.FeministLogros.marcar('linea-del-tiempo', { origen: cont.lastChild }); }   // logros: actividad hecha (avanza la neurona)
    var acc = $('acc'); acc.textContent = ''; var o = el('button', 'btn primario', TXT.jugarOtra); o.type = 'button';
    o.addEventListener('click', function () { puestos = []; ronda = 0; iniciarRonda(); dibujar(); }); acc.appendChild(o);
    acc.appendChild($('tMasActividades').content.cloneNode(true));
  }


  fetch('/data/timeline.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    esperandoIntro = !!$('intro').showModal;   /* con ventana de introducción, la foto de contexto espera a que se cierre */
    datos = d; iniciarRonda(); dibujar();
    if (esperandoIntro) { $('intro').showModal(); }   /* explicación antes de empezar a jugar la primera pareja (no vuelve a salir al «Jugar otra vez») */
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if (!arr) { dibujar(); } }, 150); });
  }).catch(function () { $('linea').textContent = 'No se han podido cargar los datos.'; });
})();
