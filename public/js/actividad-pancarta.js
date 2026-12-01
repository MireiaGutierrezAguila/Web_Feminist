/* Actividad «Crea tu pancarta o camiseta» (copiada de design-ejemplos/actividad-pancarta-boceto.html para Astro).
   Editor con Konva.js (copia local en /lib/konva.min.js, MIT; sin CDN porque hay menores). Todo se queda en el navegador.
   Cambios respecto al boceto: textos desde src/i18n/ (window.TXT), datos y frases de la pared en el idioma de la página (L()),
   rutas desde la raíz; el título y las espirales de fondo los pone la página. Esta actividad no lleva referencias (decisión de Mireia). */
(function () {
  'use strict';
  // logros: esta actividad cuenta como hecha con solo entrar (Mireia); la neurona avanza al volver a la portada
  // el viento dorado no sale aquí, sino al volver a la portada
  if (window.FeministLogros) { window.FeministLogros.marcar('pancarta', { viento: false }); }
  /* Idioma y textos: los pone la página (src/pages/[lang]/actividades/pancarta.astro) en window.IDIOMA y window.TXT
     (sección «actividadPancarta» de src/i18n/). Aquí se envuelven en funciones con la misma forma que tenían en el boceto. */
  var LANG = window.IDIOMA || 'es', T0 = window.TXT || {};
  function tt(clave, datos) { var s = T0[clave]; if (s === undefined) { return clave; } Object.keys(datos || {}).forEach(function (k) { s = s.split('{' + k + '}').join(datos[k]); }); return s; }
  var TXT = {
    hIntro: tt('hIntro'), entendido: tt('entendido'), infoBoton: tt('infoBoton'), intro: [tt('intro1'), tt('intro2')],
    sModelo: tt('sModelo'), sImagenes: tt('sImagenes'), sTexto: tt('sTexto'), botElegir: tt('botElegir'), botPropia: tt('botPropia'), popTit: tt('popTit'), popAyuda: tt('popAyuda'), cerrar: tt('cerrar'), cargandoT: tt('cargandoT'), todasF: tt('todas'), textoNuevo: tt('textoNuevo'), rotTexto: tt('rotTexto'), rotFuente: tt('rotFuente'), rotTam: tt('rotTam'), rotCurva: tt('rotCurva'),
    rotColorTexto: tt('rotColorTexto'), rotEditar: tt('rotEditar'), ayudaTextoNinguno: tt('ayudaTextoNinguno'),
    ayudaSelTexto: function (n) { return tt('ayudaSelTexto', { n: n }); }, anadidaTexto: tt('anadidaTexto'), blanco: tt('blanco'), descargar: tt('descargar'), descargarM: tt('descargarM'), descSinNada: tt('descSinNada'),
    dTit: tt('dTit'), dLegTipo: tt('dLegTipo'), dLegTam: tt('dLegTam'), dDisenoT: tt('dDisenoT'), dDisenoD: tt('dDisenoD'), dModeloT: tt('dModeloT'), dModeloD: tt('dModeloD'),
    dGrandeT: tt('dGrandeT'), dNormalT: tt('dNormalT'), dCrear: tt('dCrear'), dCerrar: tt('cerrar'), dCreando: tt('dCreando'), dGuardar: tt('dGuardar'), dVacio: tt('dVacio'), dError: tt('dError'),
    dInfo: function (w, h, kb) { return tt('dInfo', { w: w, h: h, kb: kb }); },
    rotLibre: tt('rotLibre'), coloreando: function (n) { return n; }, lienzo: function (m, c) { return tt('lienzo', { m: m, c: c }); },
    todas: tt('todas'),
    ayudaNinguna: tt('ayudaNinguna'),
    ayudaSel: function (n) { return tt('ayudaSel', { n: n }); }, curvaNeutra: tt('curvaNeutra'),
    herr: { izq: tt('herr_izq'), der: tt('herr_der'), menos: tt('herr_menos'), mas: tt('herr_mas'), voltear: tt('herr_voltear'), dup: tt('herr_dup'), frente: tt('herr_frente'), fondo: tt('herr_fondo'), borrar: tt('herr_borrar') },
    herrCorto: { voltear: tt('herrCorto_voltear'), dup: tt('herrCorto_dup'), frente: tt('herrCorto_frente'), fondo: tt('herrCorto_fondo'), borrar: tt('herrCorto_borrar') },
    anadida: function (n) { return tt('anadida', { n: n }); }, borrada: tt('borrada'), volteada: tt('volteada'),
    carga: tt('carga')
  };
  /* Las imágenes de los datos están escritas sin la barra inicial («img/opt/…»): se sirven desde la raíz */
  function ruta(p) { return p ? '/' + String(p).replace(/^\//, '') : p; }
  var LILA = '#B79CFF', LILA_OSCURO = '#8B5CF6';   /* el lila de las asas, como en Canva */
  var MARGEN = 40;   /* MARGEN: espacio vacío alrededor del modelo, en píxeles de la imagen original */
  function $(id) { return document.getElementById(id); }
  function el(t, c, x) { var e = document.createElement(t); if (c) { e.className = c; } if (x !== undefined) { e.textContent = x; } return e; }
  /* Dato con un campo por idioma ({ es, ca, en }): el del idioma de la página o, si falta o está sin traducir, el castellano */
  function L(o) { if (!o) { return ''; } if (typeof o === 'string') { return o; } var v = o[LANG]; return (typeof v === 'string' && v && v.indexOf('PENDIENTE]') === -1 && v.indexOf('[TRADUCCIÓN') !== 0) ? v : (o.es || ''); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var datos = null, deco = null, frases = null, fuentes = [], decoPorId = {}, estado = { modelo: null, color: 'original', hex: null, cat: 'todas', grupo: 'todas', fuenteTexto: 'permanent-marker' }, cache = {};
  var rectModelo = { x: 0, y: 0, w: 1, h: 1 }, urlPng = null;
  var stage, capaModelo, capaPiezas, tr, lienzoW = 1, lienzoH = 1, area = { x: 0, y: 0, w: 1, h: 1 };
  /* Las imágenes del diseño se guardan como datos (no como objetos de Konva) con la posición RELATIVA a la zona de diseño del modelo, así se conservan
     al cambiar de modelo o de color: {id, deco, fx, fy (centro, 0..1 dentro de la zona), fw (ancho respecto al lado más corto de la zona), rot, flip} */
  var piezas = [], sel = null, contador = 0, nodos = {};

  function cargarImagen(src) {
    if (cache[src]) { return cache[src]; }
    cache[src] = new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = ko; i.src = src; });
    return cache[src];
  }
  function modeloActual() { return datos.modelos.filter(function (m) { return m.id === estado.modelo; })[0]; }
  function colorActual() { return datos.colores.filter(function (c) { return c.id === estado.color; })[0] || null; }
  function anunciar(t) { var a = $('anuncio'); a.textContent = ''; setTimeout(function () { a.textContent = t; }, 30); }

  /* ---------- Modelo y color ---------- */
  /* Pinta el recorte con el color elegido: «multiply» conserva sombras y pliegues y «destination-in» recupera la forma original; si hay polígono solo se tiñe esa
     zona (el tablero de la pancarta) y las zonas de «excluir» (las manos) vuelven a su aspecto original. */
  function teñir(img, rec, hex, tinte) {
    var base = document.createElement('canvas'); base.width = rec.w; base.height = rec.h;
    var b = base.getContext('2d'); b.drawImage(img, rec.x, rec.y, rec.w, rec.h, 0, 0, rec.w, rec.h);
    if (!hex) { return base; }
    var t = document.createElement('canvas'); t.width = rec.w; t.height = rec.h;
    var c = t.getContext('2d'); c.drawImage(base, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = hex; c.fillRect(0, 0, rec.w, rec.h);
    c.globalCompositeOperation = 'destination-in'; c.drawImage(base, 0, 0);
    if (!tinte) { return t; }
    function trazo(x, pol) { x.beginPath(); pol.forEach(function (p, i) { if (i === 0) { x.moveTo(p[0] - rec.x, p[1] - rec.y); } else { x.lineTo(p[0] - rec.x, p[1] - rec.y); } }); x.closePath(); }
    var r = document.createElement('canvas'); r.width = rec.w; r.height = rec.h;
    var x = r.getContext('2d'); x.drawImage(base, 0, 0);
    x.save(); trazo(x, tinte.poligono); x.clip(); x.drawImage(t, 0, 0); x.restore();
    (tinte.excluir || []).forEach(function (pol) { x.save(); trazo(x, pol); x.clip(); x.globalCompositeOperation = 'copy'; x.drawImage(base, 0, 0); x.restore(); });
    return r;
  }
  /* Qué imagen y recorte usar (la camiseta negra es una imagen propia; en las demás, el negro es un tinte) */
  function variante(m, col) {
    var oscuro = !!(col && col.oscuro && m.imagen.oscuro), v = oscuro ? 'oscuro' : 'claro';
    var rec = m.tipo === 'camiseta' ? m.recorte[v].delantera : m.recorte.claro;
    return { src: ruta(m.imagen[v]), rec: rec, hex: oscuro ? null : (estado.hex || null), tinte: m.tinte || null };
  }
  function ajustar() {
    var cont = $('lienzo'), cw = Math.max(200, cont.clientWidth), movil = window.matchMedia('(max-width: 899px)').matches,
      alto = Math.max(220, window.innerHeight * (movil ? 0.32 : 0.66)),   /* en móvil el lienzo queda fijo arriba: solo ocupa ~un tercio de la pantalla */
      esc = Math.min(cw / lienzoW, alto / lienzoH);
    stage.size({ width: Math.round(lienzoW * esc), height: Math.round(lienzoH * esc) }); stage.scale({ x: esc, y: esc });
    tr.anchorSize(movil ? 24 : 20); tr.anchorCornerRadius(movil ? 12 : 10); stage.draw();
  }
  function dibujar() {
    var m = modeloActual(), col = colorActual(), v = variante(m, col);
    return cargarImagen(v.src).then(function (img) {
      var cv = teñir(img, v.rec, v.hex, v.tinte);
      lienzoW = v.rec.w + MARGEN * 2; lienzoH = v.rec.h + MARGEN * 2; rectModelo = { x: MARGEN, y: MARGEN, w: v.rec.w, h: v.rec.h };
      area = { x: MARGEN + m.area.fx * v.rec.w, y: MARGEN + m.area.fy * v.rec.h, w: m.area.fw * v.rec.w, h: m.area.fh * v.rec.h };
      capaModelo.destroyChildren(); capaModelo.add(new Konva.Image({ x: MARGEN, y: MARGEN, image: cv, width: v.rec.w, height: v.rec.h, listening: false }));
      $('lienzo').setAttribute('aria-label', TXT.lienzo(L(m.nombre), col ? L(col.nombre) : TXT.rotLibre));
      ajustar();   /* cada modelo tiene su propia proporción: se reajusta el lienzo */
      return pintarPiezas();
    }).catch(function () { var e = $('msgError'); e.textContent = TXT.carga; e.hidden = false; });
  }
  function pintarModelos() {
    var ul = $('modelos'); ul.textContent = '';
    datos.modelos.forEach(function (m) {
      var li = el('li'), b = el('button', 'modelo'); b.type = 'button'; b.dataset.id = m.id; b.setAttribute('aria-pressed', m.id === estado.modelo ? 'true' : 'false');
      var cn = document.createElement('canvas'); cn.width = 240; cn.height = 150; cn.setAttribute('aria-hidden', 'true');
      var v = variante(m, null); cargarImagen(v.src).then(function (img) {
        var rec = v.rec, e = Math.min(cn.width / rec.w, cn.height / rec.h) * 0.92, w = rec.w * e, h = rec.h * e;
        cn.getContext('2d').drawImage(img, rec.x, rec.y, rec.w, rec.h, (cn.width - w) / 2, (cn.height - h) / 2, w, h);
      });
      b.appendChild(cn); b.appendChild(el('span', '', L(m.nombre)));
      b.addEventListener('click', function () { estado.modelo = m.id; marcar('modelos', function (n) { return n.dataset.id === m.id; }); dibujar(); });
      li.appendChild(b); ul.appendChild(li);
    });
  }
  function pintarColores() {
    var ul = $('colores'); ul.textContent = '';
    datos.colores.forEach(function (c) {
      var li = el('li'), b = el('button', 'color' + (c.hex ? '' : ' original')); b.type = 'button'; b.dataset.id = c.id;
      if (c.hex) { b.style.background = c.hex; }
      b.setAttribute('aria-label', L(c.nombre)); b.title = L(c.nombre); b.setAttribute('aria-pressed', c.id === estado.color ? 'true' : 'false');
      b.addEventListener('click', function () { estado.color = c.id; estado.hex = c.hex; marcar('colores', function (n) { return n.dataset.id === c.id; }); $('nombreColor').textContent = TXT.coloreando(L(c.nombre)); dibujar(); });
      li.appendChild(b); ul.appendChild(li);
    });
  }
  function marcar(ulId, esElegido) { Array.prototype.forEach.call($(ulId).querySelectorAll('button'), function (n) { n.setAttribute('aria-pressed', esElegido(n) ? 'true' : 'false'); }); }

  /* ---------- Imágenes: galería ---------- */
  function srcDeco(id, mini) { return '/img/opt/pancarta/' + (mini ? 'miniaturas' : 'decoraciones') + '/' + id + '.webp'; }
  function pintarChips() {
    var ul = $('chips'); ul.textContent = '';
    [{ id: 'todas', nombre: { es: TXT.todas } }].concat(deco.categorias).forEach(function (c) {
      var li = el('li'), b = el('button', 'chip', L(c.nombre)); b.type = 'button'; b.dataset.id = c.id; b.setAttribute('aria-pressed', c.id === estado.cat ? 'true' : 'false');
      b.addEventListener('click', function () { estado.cat = c.id; marcar('chips', function (n) { return n.dataset.id === c.id; }); pintarGaleria(); });
      li.appendChild(b); ul.appendChild(li);
    });
  }
  function pintarGaleria() {
    var ul = $('galeria'), ids, panel = document.querySelector('.panel'), yPag = window.pageYOffset, yPanel = panel.scrollTop;   /* se recuerda la posición para no saltar arriba al rehacer la galería */
    ul.style.minHeight = ul.offsetHeight + 'px'; ul.textContent = ''; ul.scrollTop = 0;
    if (estado.cat === 'todas') { ids = deco.decoraciones.map(function (d) { return d.id; }); }
    else { ids = deco.categorias.filter(function (c) { return c.id === estado.cat; })[0].decoraciones; }
    ids.forEach(function (id) {
      var li = el('li'), b = el('button', 'deco'); b.type = 'button'; b.setAttribute('aria-label', L(decoPorId[id].alt)); b.title = L(decoPorId[id].alt);
      var i = el('img'); i.src = srcDeco(id, true); i.alt = ''; i.loading = 'lazy'; i.width = 120; i.height = 120; b.appendChild(i);
      b.addEventListener('click', function () { anadir(id); });
      li.appendChild(b); ul.appendChild(li);
    });
    ul.style.minHeight = ''; window.scrollTo(0, yPag); panel.scrollTop = yPanel;
  }

  /* ---------- Imágenes: el diseño en el lienzo ---------- */
  function reflejar(img) { var c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; var x = c.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(img, 0, 0); return c; }   /* copia reflejada de izquierda a derecha */
  function unidad() { return Math.min(area.w, area.h); }   /* el tamaño de las imágenes se mide respecto al lado más corto de la zona, para que no salgan enormes en las pancartas anchas */
  function aplicar(nodo, p) {   /* pasa los datos relativos de la pieza a la posición real en el lienzo */
    if (p.tipo === 'texto') {   /* el texto es una imagen dibujada aparte; su tamaño se mide por el de la letra */
      var cv = nodo.getAttr('cv'), kk = p.fs * unidad() / BASE, tw = cv.width * kk, th = cv.height * kk;
      nodo.setAttrs({ x: area.x + p.fx * area.w, y: area.y + p.fy * area.h, width: tw, height: th, offsetX: tw / 2, offsetY: th / 2, rotation: p.rot, scaleX: 1, scaleY: 1 }); nodo.image(cv); return;
    }
    var w = p.fw * unidad();
    nodo.setAttrs({ x: area.x + p.fx * area.w, y: area.y + p.fy * area.h, width: w, height: w, offsetX: w / 2, offsetY: w / 2, rotation: p.rot, scaleX: 1, scaleY: 1 });
    if (p.flip && !nodo.getAttr('imgV')) { nodo.setAttr('imgV', reflejar(nodo.getAttr('imgO'))); }
    nodo.image(p.flip ? nodo.getAttr('imgV') : nodo.getAttr('imgO'));
  }
  function pieza(id) { return piezas.filter(function (p) { return p.id === id; })[0]; }
  function pintarPiezas() {
    return Promise.all(piezas.map(function (p) { return p.tipo === 'texto' ? renderTexto(p) : cargarImagen(srcDeco(p.deco, false)); })).then(function (imgs) {
      capaPiezas.find('.pieza').forEach(function (n) { n.destroy(); }); nodos = {};
      piezas.forEach(function (p, i) {
        var n = new Konva.Image({ image: imgs[i], name: 'pieza', draggable: true, imgO: imgs[i], cv: imgs[i] });
        aplicar(n, p); nodos[p.id] = n; capaPiezas.add(n);
        n.on('click tap dragstart', function () { seleccionar(p.id); });
        n.on('dragend', function () { p.fx = (n.x() - area.x) / area.w; p.fy = (n.y() - area.y) / area.h; });
        n.on('transformend', function () {
          if (p.tipo === 'texto') { p.fs = clamp(n.width() * Math.abs(n.scaleX()) / n.getAttr('cv').width * BASE / unidad(), 0.02, 1.2); } else { p.fw = clamp(n.width() * Math.abs(n.scaleX()) / unidad(), 0.04, 4); }
          p.rot = n.rotation();
          p.fx = (n.x() - area.x) / area.w; p.fy = (n.y() - area.y) / area.h; aplicar(n, p); tr.forceUpdate(); capaPiezas.batchDraw(); sincronizarEditor();
        });
      });
      tr.moveToTop(); seleccionar(sel, true); capaPiezas.draw(); actualizarDescarga();
    });
  }
  function seleccionar(id, sinAnuncio) {
    if (id && !nodos[id]) { id = null; }
    sel = id; tr.nodes(id ? [nodos[id]] : []); capaPiezas.batchDraw();
    var p = id ? pieza(id) : null;
    $('ayudaPieza').textContent = p ? (p.tipo === 'texto' ? TXT.ayudaSelTexto(p.texto) : TXT.ayudaSel(L(decoPorId[p.deco].alt))) : TXT.ayudaNinguna;
    Array.prototype.forEach.call($('herr').querySelectorAll('button'), function (b) { b.disabled = !p || (b.dataset.acc === 'voltear' && p.tipo === 'texto'); });   /* un texto reflejado no se podría leer */
    sincronizarEditor();
  }
  function anadir(decoId) {
    contador++; var p = { id: 'p' + contador, deco: decoId, fx: 0.5 + ((contador % 5) - 2) * 0.03, fy: 0.5 + ((contador % 5) - 2) * 0.03, fw: 0.45, rot: 0, flip: false };
    piezas.push(p); sel = p.id; anunciar(TXT.anadida(L(decoPorId[decoId].alt))); pintarPiezas();
  }
  function cambiar(fn) { var p = sel && pieza(sel); if (!p) { return; } fn(p); var n = nodos[p.id]; if (n) { aplicar(n, p); tr.forceUpdate(); capaPiezas.batchDraw(); } }
  function reordenar() { piezas.forEach(function (p, i) { if (nodos[p.id]) { nodos[p.id].zIndex(i); } }); tr.moveToTop(); capaPiezas.batchDraw(); }
  var acciones = {
    izq: function () { cambiar(function (p) { p.rot -= 15; }); }, der: function () { cambiar(function (p) { p.rot += 15; }); },
    menos: function () { cambiar(function (p) { escalar(p, 0.9); }); sincronizarEditor(); }, mas: function () { cambiar(function (p) { escalar(p, 1.1); }); sincronizarEditor(); },
    voltear: function () { cambiar(function (p) { p.flip = !p.flip; }); anunciar(TXT.volteada); },
    dup: function () { var p = sel && pieza(sel); if (!p) { return; } contador++; var c = {}; Object.keys(p).forEach(function (k) { c[k] = p[k]; }); c.id = 'p' + contador; c.fx = p.fx + 0.04; c.fy = p.fy + 0.04; piezas.push(c); sel = c.id; pintarPiezas(); },
    frente: function () { var p = sel && pieza(sel); if (!p) { return; } piezas.splice(piezas.indexOf(p), 1); piezas.push(p); reordenar(); },
    fondo: function () { var p = sel && pieza(sel); if (!p) { return; } piezas.splice(piezas.indexOf(p), 1); piezas.unshift(p); reordenar(); },
    borrar: function () { var p = sel && pieza(sel); if (!p) { return; } piezas.splice(piezas.indexOf(p), 1); sel = null; anunciar(TXT.borrada); pintarPiezas(); }
  };
  /* iconos de girar (flechas circulares grandes) */
  var ICO = {
    izq: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    der: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>'
  };
  /* asa de giro: círculo blanco con dos flechas circulares (el mismo símbolo que en Canva) */
  function dibujarGiro(ctx, shape) {
    var w = shape.width(), r = w / 2, c = ctx._context, rr = r * 0.52, ancho = Math.max(1.4, w * 0.09);
    ctx.beginPath(); ctx.arc(r, r, r, 0, Math.PI * 2); ctx.closePath(); ctx.fillStrokeShape(shape);
    c.save(); c.strokeStyle = LILA_OSCURO; c.fillStyle = LILA_OSCURO; c.lineWidth = ancho; c.lineCap = 'round';
    function flecha(a0, a1) {
      c.beginPath(); c.arc(r, r, rr, a0, a1); c.stroke();
      var px = r + rr * Math.cos(a1), py = r + rr * Math.sin(a1), tx = -Math.sin(a1), ty = Math.cos(a1), nx = Math.cos(a1), ny = Math.sin(a1), s = w * 0.2;   /* punta: triángulo en el extremo del arco */
      c.beginPath(); c.moveTo(px + tx * s, py + ty * s); c.lineTo(px - tx * s * 0.25 + nx * s * 0.62, py - ty * s * 0.25 + ny * s * 0.62); c.lineTo(px - tx * s * 0.25 - nx * s * 0.62, py - ty * s * 0.25 - ny * s * 0.62); c.closePath(); c.fill();
    }
    flecha(-2.75, -0.55); flecha(0.39, 2.59);
    c.restore();
  }
  function escalar(p, f) { if (p.tipo === 'texto') { p.fs = clamp(p.fs * f, 0.02, 1.2); } else { p.fw = clamp(p.fw * f, 0.04, 4); } }

  /* ---------- Texto ---------- */
  var BASE = 200;   /* tamaño de letra (px) con el que se dibuja cada texto; después se escala, así se ve nítido aunque se amplíe */
  function fuenteDe(id) { return fuentes.filter(function (f) { return f.id === id; })[0] || fuentes[0]; }
  function cssFuente(f) { return f.peso + ' ' + BASE + 'px "' + f.familia + '", sans-serif'; }
  function partirLineas(c, texto, max) {   /* reparte el texto en líneas de un ancho máximo, respetando los saltos de línea */
    var out = [];
    texto.split('\n').forEach(function (par) {
      var act = ''; par.split(/\s+/).filter(Boolean).forEach(function (w) { var t = act ? act + ' ' + w : w; if (c.measureText(t).width > max && act) { out.push(act); act = w; } else { act = t; } });
      out.push(act);
    });
    return out.length ? out : [''];
  }
  /* Dibuja el texto en un canvas. Con curva 0 va recto; con curva > 0 sigue un arco hacia arriba y con curva < 0 una «sonrisa»; si hay varias líneas, van en arcos concéntricos. */
  function renderTexto(p) {
    var f = fuenteDe(p.fuente), clave = [p.texto, p.fuente, p.color, p.curva].join('|');
    if (p._clave === clave && p._cv) { return Promise.resolve(p._cv); }
    var carga = (document.fonts && document.fonts.load) ? document.fonts.load(cssFuente(f), p.texto || 'A') : Promise.resolve();   /* hay que esperar a que la letra esté cargada antes de dibujar */
    return carga.catch(function () {}).then(function () {
      var m = document.createElement('canvas').getContext('2d'); m.font = cssFuente(f);
      var lineas = partirLineas(m, p.texto || ' ', 2400), lh = BASE * 1.2, k = Math.abs(p.curva) / 100, pad = BASE * 0.3;
      var anchos = lineas.map(function (l) { return m.measureText(l).width; }), wMax = Math.max.apply(null, anchos), dibujos = [], x0, x1, y0, y1;
      if (k < 0.02) {
        lineas.forEach(function (l, i) { dibujos.push({ t: l, x: -anchos[i] / 2, y: i * lh + BASE * 0.85, rot: 0 }); });
        x0 = -wMax / 2; x1 = wMax / 2; y0 = 0; y1 = lineas.length * lh;
      } else {
        var signo = p.curva > 0 ? 1 : -1, R1 = wMax / (k * Math.PI), cs = [];
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        lineas.forEach(function (l, i) {
          var R = Math.max(signo > 0 ? R1 - i * lh : R1 + i * lh, anchos[i] / (1.9 * Math.PI), lh * 0.6), s = 0, centro = signo > 0 ? -Math.PI / 2 : Math.PI / 2, a0 = centro - signo * anchos[i] / (2 * R);
          for (var j = 0; j < l.length; j++) {
            var ch = l[j], cw = m.measureText(ch).width, a = a0 + signo * (s + cw / 2) / R, rot = signo > 0 ? a + Math.PI / 2 : a - Math.PI / 2, gx = R * Math.cos(a), gy = R * Math.sin(a), co = Math.cos(rot), si = Math.sin(rot);
            [[-cw / 2, -BASE * 0.95], [cw / 2, -BASE * 0.95], [cw / 2, BASE * 0.4], [-cw / 2, BASE * 0.4]].forEach(function (q) {   /* esquinas de la letra, giradas, para medir el tamaño total */
              var X = gx + q[0] * co - q[1] * si, Y = gy + q[0] * si + q[1] * co; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
            });
            cs.push({ t: ch, x: -cw / 2, y: 0, rot: rot, gx: gx, gy: gy }); s += cw;
          }
        });
        dibujos = cs;
      }
      var W = x1 - x0 + pad * 2, H = y1 - y0 + pad * 2, esc = Math.min(1, 7000 / Math.max(W, H)), cv = document.createElement('canvas');
      cv.width = Math.max(2, Math.ceil(W * esc)); cv.height = Math.max(2, Math.ceil(H * esc));
      var c = cv.getContext('2d'); c.scale(esc, esc); c.translate(-x0 + pad, -y0 + pad); c.font = cssFuente(f); c.fillStyle = p.color; c.textBaseline = 'alphabetic';
      dibujos.forEach(function (d) {
        if (d.gx === undefined) { c.fillText(d.t, d.x, d.y); } else { c.save(); c.translate(d.gx, d.gy); c.rotate(d.rot); c.fillText(d.t, d.x, d.y); c.restore(); }
      });
      p._cv = cv; p._clave = clave; return cv;
    });
  }
  function refrescarTexto(p) { renderTexto(p).then(function (cv) { var n = nodos[p.id]; if (!n) { return; } n.setAttr('cv', cv); aplicar(n, p); tr.forceUpdate(); capaPiezas.batchDraw(); }); }
  function colorTextoPorDefecto() {   /* letra clara sobre colores oscuros y oscura sobre claros, para que se lea */
    var m = modeloActual(), v = variante(m, colorActual()), hex = v.hex || (colorActual() && colorActual().oscuro ? '#000000' : null);
    if (!hex) { return m.tipo === 'camiseta' && colorActual() && colorActual().oscuro ? '#ffffff' : '#1b1b1f'; }
    var n = parseInt(hex.slice(1), 16), lum = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255); return lum < 120 ? '#ffffff' : '#1b1b1f';
  }
  function anadirTexto(texto, est) {   /* est (opcional): estilo de una tarjeta del popup {fuente, color (hex del texto), curva} */
    contador++; var p = { id: 'p' + contador, tipo: 'texto', texto: texto, fuente: est ? est.fuente : estado.fuenteTexto, color: est ? est.color : colorTextoPorDefecto(), fs: 0.09, curva: est ? est.curva : 0,
      fx: 0.5, fy: 0.5 + ((contador % 5) - 2) * 0.12, rot: 0 };   /* cada texto nuevo sale un poco más arriba o abajo del anterior para que no se tapen */
    if (est) { estado.fuenteTexto = est.fuente; }
    return renderTexto(p).then(function (cv) {
      if (est) {   /* el texto de una tarjeta se coloca ya a un tamaño que ocupa buena parte de la zona de diseño */
        var k = Math.min(0.82 * area.w / cv.width, 0.8 * area.h / cv.height); p.fs = clamp(k * BASE / unidad(), 0.03, 0.5); p.fy = 0.5;
      }
      if (est && est.rot) { p.rot = est.rot; }
      piezas.push(p); sel = p.id; anunciar(TXT.anadidaTexto); return pintarPiezas();
    });
  }
  function textoSel() { var p = sel && pieza(sel); return p && p.tipo === 'texto' ? p : null; }
  function sincronizarEditor() {   /* el panel de edición muestra los datos del texto elegido y se apaga si no hay ninguno */
    var p = textoSel(), fs = $('textoEd'); fs.disabled = !p; $('ayudaTexto').textContent = p ? '' : TXT.ayudaTextoNinguno;
    if (!p) { return; }
    if (document.activeElement !== $('tTexto')) { $('tTexto').value = p.texto; }
    marcar('tFuente', function (n) { return n.dataset.id === p.fuente; }); $('tTam').value = Math.round(p.fs * 100); $('oTam').textContent = Math.round(p.fs * 100); $('tCurva').value = p.curva; $('oCurva').textContent = p.curva === 0 ? TXT.curvaNeutra : p.curva;
    marcar('tColores', function (n) { return n.dataset.hex === p.color; });
  }
  /* ---------- Popup «Elegir frase» ---------- */
  var vistas = {};   /* dibujo ya hecho de cada frase de la pared, para no rehacerlo al volver a abrir el popup */
  /* Dibuja la frase sola, con su letra, color y curvatura (en un canvas reducido, para que 39 frases no pesen) */
  function dibujarVista(f) {
    if (vistas[f.id]) { return vistas[f.id]; }
    var e = f.pared, pieza = { texto: L(f.texto), fuente: e.fuente, color: e.color, curva: e.curva };
    vistas[f.id] = renderTexto(pieza).then(function (cv) {
      var w = Math.min(cv.width, 720), h = Math.round(cv.height * w / cv.width), out = document.createElement('canvas'); out.width = w; out.height = h; out.getContext('2d').drawImage(cv, 0, 0, w, h); return out;
    });
    return vistas[f.id];
  }
  function copiar(cv) { var n = document.createElement('canvas'); n.width = cv.width; n.height = cv.height; n.getContext('2d').drawImage(cv, 0, 0); n.setAttribute('aria-hidden', 'true'); return n; }
  /* luminancia relativa y contraste (WCAG), para no poner una letra clara sobre un modelo claro o al revés */
  function lum(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (t, v, i) { return t + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function contraste(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function fondoActual() { var m = modeloActual(), v = variante(m, colorActual()), c = colorActual(); return v.hex || (c && c.oscuro ? '#101010' : (m.tipo === 'camiseta' ? '#ffffff' : '#f2f2f2')); }
  function pintarTarjetas() {
    var ul = $('tarjetas'); ul.textContent = ''; ul.scrollTop = 0;
    frases.frases.filter(function (f) { return estado.grupo === 'todas' || f.grupo === estado.grupo; }).sort(function (a, b) { return a.pared.orden - b.pared.orden; }).forEach(function (f) {
      var e = f.pared, li = el('li'), b = el('button', 'frase-pared'); b.type = 'button'; b.setAttribute('aria-label', L(f.texto));
      li.style.alignSelf = e.alinear; li.style.margin = (Math.abs(e.giro) > 14 ? 30 : 12) + 'px ' + (Math.abs(e.giro) > 14 ? 26 : 12) + 'px'; b.style.setProperty('--ancho', e.ancho); b.style.setProperty('--giro', e.giro); b.style.setProperty('--dx', e.dx); b.style.setProperty('--dy', e.dy);
      b.appendChild(el('span', 'cargando', TXT.cargandoT));
      b.addEventListener('click', function () {
        var color = contraste(e.color, fondoActual()) >= 3 ? e.color : colorTextoPorDefecto();   /* si la letra no se vería sobre el modelo actual, se usa un color que sí */
        anadirTexto(L(f.texto), { fuente: e.fuente, color: color, curva: e.curva, rot: e.giro }).then(function () { $('popFrases').close(); setTimeout(function () { $('lienzo').scrollIntoView({ block: 'nearest' }); }, 50); });
      });
      li.appendChild(b); ul.appendChild(li);
      dibujarVista(f).then(function (cv) { b.textContent = ''; b.appendChild(copiar(cv)); });
    });
  }
  function pintarPestanas() {
    var ul = $('pestanas'); ul.textContent = '';
    [{ id: 'todas', nombre: { es: TXT.todasF } }].concat(frases.grupos).forEach(function (g) {
      var n = g.id === 'todas' ? frases.frases.length : frases.frases.filter(function (f) { return f.grupo === g.id; }).length;
      var b = el('button', 'pestana', L(g.nombre) + ' (' + n + ')'); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.id = g.id; b.setAttribute('aria-selected', g.id === estado.grupo ? 'true' : 'false');
      b.addEventListener('click', function () { estado.grupo = g.id; Array.prototype.forEach.call(ul.querySelectorAll('.pestana'), function (x) { x.setAttribute('aria-selected', x.dataset.id === g.id ? 'true' : 'false'); }); pintarTarjetas(); });
      ul.appendChild(b);
    });
  }
  function abrirPopFrases() { if ($('popFrases').showModal) { $('popFrases').showModal(); } pintarTarjetas(); }
  function iniciarTexto() {
    fuentes.forEach(function (f) {   /* cada nombre se escribe con su propia letra, para elegir viéndola */
      var li = el('li'), b = el('button', 'fuente-btn', f.nombre); b.type = 'button'; b.dataset.id = f.id; b.style.fontFamily = '"' + f.familia + '", sans-serif'; b.style.fontWeight = f.peso; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { var p = textoSel(); if (!p) { return; } p.fuente = f.id; estado.fuenteTexto = f.id; marcar('tFuente', function (n) { return n.dataset.id === f.id; }); refrescarTexto(p); });
      li.appendChild(b); $('tFuente').appendChild(li);
    });
    var cols = ['#ffffff'].concat(datos.colores.filter(function (c) { return c.hex; }).map(function (c) { return c.hex; })), ul = $('tColores');
    cols.forEach(function (hex) { var li = el('li'), b = el('button', 'color'); b.type = 'button'; b.dataset.hex = hex; b.style.background = hex; b.title = hex === '#ffffff' ? TXT.blanco : hex; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { var p = textoSel(); if (!p) { return; } p.color = hex; marcar('tColores', function (n) { return n.dataset.hex === hex; }); refrescarTexto(p); }); li.appendChild(b); ul.appendChild(li); });
    $('tColorLibre').addEventListener('input', function () { var p = textoSel(); if (!p) { return; } p.color = this.value; marcar('tColores', function () { return false; }); refrescarTexto(p); });
    var tm = null;
    $('tTexto').addEventListener('input', function () { var p = textoSel(); if (!p) { return; } p.texto = this.value; $('ayudaPieza').textContent = TXT.ayudaSelTexto(p.texto); clearTimeout(tm); tm = setTimeout(function () { refrescarTexto(p); }, 120); });
    $('tTam').addEventListener('input', function () { var p = textoSel(); if (!p) { return; } p.fs = this.value / 100; $('oTam').textContent = this.value; var n = nodos[p.id]; if (n) { aplicar(n, p); tr.forceUpdate(); capaPiezas.batchDraw(); } });
    $('tCurva').addEventListener('input', function () { var p = textoSel(); if (!p) { return; } p.curva = +this.value; $('oCurva').textContent = p.curva === 0 ? TXT.curvaNeutra : p.curva; clearTimeout(tm); tm = setTimeout(function () { refrescarTexto(p); }, 40); });
    $('btnPropia').addEventListener('click', function () { anadirTexto(TXT.textoNuevo); setTimeout(function () { var t = $('tTexto'); t.focus(); t.select(); }, 300); });
    $('btnElegir').addEventListener('click', abrirPopFrases); $('popX').addEventListener('click', function () { $('popFrases').close(); });
    pintarPestanas();
  }
  function pintarHerramientas() {
    var d = $('herr'), orden = [['izq', ICO.izq], ['der', ICO.der], ['menos', '−'], ['mas', '+'], ['voltear', TXT.herrCorto.voltear], ['dup', TXT.herrCorto.dup], ['frente', TXT.herrCorto.frente], ['fondo', TXT.herrCorto.fondo], ['borrar', TXT.herrCorto.borrar]];
    orden.forEach(function (o) {
      var b = el('button', o[1].indexOf('<svg') === 0 ? 'icono' : ''); b.dataset.acc = o[0]; if (o[1].indexOf('<svg') === 0) { b.innerHTML = o[1]; } else { b.textContent = o[1]; } b.type = 'button'; b.setAttribute('aria-label', TXT.herr[o[0]]); b.title = TXT.herr[o[0]]; b.disabled = true;
      b.addEventListener('click', function () { acciones[o[0]](); }); d.appendChild(b);
    });
  }
  /* teclado sobre el lienzo (accesibilidad): flechas mueven, + y − cambian el tamaño, [ y ] giran, Supr borra */
  function teclado(e) {
    var p = sel && pieza(sel); if (!p) { return; }
    var k = e.key, paso = e.shiftKey ? 0.05 : 0.01, hecho = true;
    if (k === 'ArrowLeft') { cambiar(function (q) { q.fx -= paso; }); } else if (k === 'ArrowRight') { cambiar(function (q) { q.fx += paso; }); }
    else if (k === 'ArrowUp') { cambiar(function (q) { q.fy -= paso; }); } else if (k === 'ArrowDown') { cambiar(function (q) { q.fy += paso; }); }
    else if (k === '+' || k === '=') { acciones.mas(); } else if (k === '-' || k === '_') { acciones.menos(); }
    else if (k === '[') { acciones.izq(); } else if (k === ']') { acciones.der(); }
    else if (k === 'Delete' || k === 'Backspace') { acciones.borrar(); } else { hecho = false; }
    if (hecho) { e.preventDefault(); }
  }

  /* ---------- Descarga en PNG ---------- */
  /* Crea el PNG en un lienzo aparte (sin asas ni fondo lila) a partir de copias de lo que hay en el lienzo. «solo» = únicamente las imágenes y textos, recortado a su caja y con fondo
     transparente; si no, el modelo (con su color) más lo añadido, recortado al modelo. «lado» = píxeles del lado más largo. Todo ocurre en el navegador. */
  function exportarPng(solo, lado) {
    return new Promise(function (ok, ko) {
      var hijos = capaPiezas.find('.pieza'), crop;
      if (solo) {
        if (!hijos.length) { ko('vacio'); return; }
        var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, pad = 14;
        hijos.forEach(function (n) { var r = n.getClientRect({ relativeTo: capaPiezas }); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.width); y1 = Math.max(y1, r.y + r.height); });
        crop = { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
      } else { crop = rectModelo; }
      var f = lado / Math.max(crop.w, crop.h), W = Math.max(2, Math.round(crop.w * f)), H = Math.max(2, Math.round(crop.h * f));
      var st = new Konva.Stage({ container: document.createElement('div'), width: W, height: H }), ly = new Konva.Layer(), g = new Konva.Group({ x: -crop.x * f, y: -crop.y * f, scaleX: f, scaleY: f });
      st.add(ly); ly.add(g);
      if (!solo) { g.add(capaModelo.getChildren()[0].clone({ listening: false })); }
      hijos.forEach(function (n) { g.add(n.clone({ draggable: false, listening: false })); });
      st.draw();
      var cv = st.toCanvas({ pixelRatio: 1 });
      cv.toBlob(function (b) { st.destroy(); if (b) { ok({ blob: b, w: W, h: H }); } else { ko('error'); } }, 'image/png');
    });
  }
  function actualizarDescarga() {   /* el botón de descargar solo se activa si hay algo creado (alguna imagen o texto) */
    var hay = piezas.length > 0;
    ['btnDescargar', 'btnDescargarM'].forEach(function (id) { var b = $(id); b.disabled = !hay; b.title = hay ? '' : TXT.descSinNada; });
    $('descAviso').textContent = hay ? '' : TXT.descSinNada;
  }
  function abrirDescarga() {
    $('descVista').hidden = true; $('descError').hidden = true; if ($('popDescarga').showModal) { $('popDescarga').showModal(); }
  }
  function crearDescarga() {
    var solo = document.querySelector('input[name=tipoPng]:checked').value === 'diseno', lado = +document.querySelector('input[name=tamPng]:checked').value, b = $('descCrear');
    $('descError').hidden = true; b.disabled = true; b.textContent = TXT.dCreando; tr.nodes([]); capaPiezas.batchDraw();   /* se quitan las asas para que no salgan en el PNG */
    exportarPng(solo, lado).then(function (r) {
      if (urlPng) { URL.revokeObjectURL(urlPng); } urlPng = URL.createObjectURL(r.blob);
      var m = modeloActual(), nombre = 'mi-' + m.tipo + (solo ? '-diseno' : '') + '.png', a = $('descEnlace');
      a.href = urlPng; a.download = nombre; a.textContent = TXT.dGuardar; $('descImg').src = urlPng; $('descInfo').textContent = TXT.dInfo(r.w, r.h, Math.round(r.blob.size / 1024)); $('descVista').hidden = false;
      a.click();   /* descarga automática; el enlace de abajo queda como respaldo (por ejemplo en algunos móviles) */
    }).catch(function (e) { var er = $('descError'); er.textContent = e === 'vacio' ? TXT.dVacio : TXT.dError; er.hidden = false; $('descVista').hidden = true; })
      .then(function () { b.disabled = false; b.textContent = TXT.dCrear; seleccionar(sel, true); });
  }
  function iniciar() {
    /* (título y subtítulo: los pone la página) */
    $('sModelo').textContent = TXT.sModelo; $('sImagenes').textContent = TXT.sImagenes; $('sTexto').textContent = TXT.sTexto; $('btnElegir').textContent = TXT.botElegir; $('popTit').textContent = TXT.popTit; $('popAyuda').textContent = TXT.popAyuda; $('popX').textContent = TXT.cerrar; $('btnPropia').textContent = TXT.botPropia; $('rotTexto').textContent = TXT.rotTexto; $('rotFuente').textContent = TXT.rotFuente; $('rotTam').textContent = TXT.rotTam; $('rotCurva').textContent = TXT.rotCurva; $('rotColorTexto').textContent = TXT.rotColorTexto; $('rotEditar').textContent = TXT.rotEditar; $('rotLibre2').textContent = TXT.rotLibre;
    $('descTit').textContent = TXT.dTit; $('descLegTipo').textContent = TXT.dLegTipo; $('descLegTam').textContent = TXT.dLegTam; $('tDisenoT').textContent = TXT.dDisenoT; $('tDisenoD').textContent = TXT.dDisenoD; $('tModeloT').textContent = TXT.dModeloT; $('tModeloD').textContent = TXT.dModeloD; $('tGrandeT').textContent = TXT.dGrandeT; $('tNormalT').textContent = TXT.dNormalT; $('descCrear').textContent = TXT.dCrear; $('descCerrar').setAttribute('aria-label', TXT.dCerrar); $('descCerrar').title = TXT.dCerrar;
    $('btnDescargar').addEventListener('click', abrirDescarga); $('btnDescargarM').addEventListener('click', abrirDescarga); $('btnDescargarM').textContent = TXT.descargarM; actualizarDescarga(); $('descCrear').addEventListener('click', crearDescarga); $('descCerrar').addEventListener('click', function () { $('popDescarga').close(); });
    $('rotLibre').textContent = TXT.rotLibre; $('btnDescargar').textContent = TXT.descargar; $('ayudaPieza').textContent = TXT.ayudaNinguna;
    $('introTitulo').textContent = TXT.hIntro; TXT.intro.forEach(function (t) { $('introTxt').appendChild(el('p', '', t)); }); $('introCerrar').textContent = TXT.entendido;
    $('btnInfo').setAttribute('aria-label', TXT.infoBoton); $('btnInfo').title = TXT.infoBoton;
    $('introCerrar').addEventListener('click', function () { $('intro').close(); });
    $('btnInfo').addEventListener('click', function () { if ($('intro').showModal) { $('intro').showModal(); } });
    $('colorLibre').addEventListener('input', function () { estado.color = 'libre'; estado.hex = this.value; marcar('colores', function () { return false; }); $('nombreColor').textContent = TXT.coloreando(TXT.rotLibre + ' · ' + this.value); dibujar(); });
    pintarHerramientas();
    stage = new Konva.Stage({ container: 'lienzo', width: 300, height: 300 });
    capaModelo = new Konva.Layer({ listening: false }); capaPiezas = new Konva.Layer();
    stage.add(capaModelo); stage.add(capaPiezas);
    tr = new Konva.Transformer({ rotateEnabled: true, keepRatio: true, flipEnabled: false, enabledAnchors: ['top-left', 'top-right', 'bottom-left', 'bottom-right'], anchorSize: 18, anchorCornerRadius: 9,
      borderStroke: LILA, borderStrokeWidth: 1.5, anchorStroke: LILA_OSCURO, anchorStrokeWidth: 1.5, anchorFill: '#ffffff', rotateLineVisible: false, rotateAnchorOffset: 24,
      rotationSnaps: [0, 45, 90, 135, 180, 225, 270, 315], rotationSnapTolerance: 6, padding: 4,
      anchorStyleFunc: function (anchor) { if (anchor.hasName('rotater')) { anchor.scale({ x: 1.45, y: 1.45 }); anchor.sceneFunc(dibujarGiro); anchor.hitFunc(function (ctx, shape) { var r = shape.width() / 2; ctx.beginPath(); ctx.arc(r, r, r, 0, Math.PI * 2); ctx.closePath(); ctx.fillStrokeShape(shape); }); } },
      boundBoxFunc: function (a, b) { return b.width < 24 || b.height < 24 ? a : b; } });
    capaPiezas.add(tr);
    stage.on('mousedown touchstart', function (e) { if (e.target === stage) { seleccionar(null); } });   /* tocar fuera de las imágenes quita la selección */
    $('lienzo').addEventListener('keydown', teclado);
    window.addEventListener('resize', ajustar);
    Promise.all([fetch('/data/pancarta.json', { cache: 'no-store' }), fetch('/data/pancarta-decoraciones.json', { cache: 'no-store' }), fetch('/data/pancarta-frases.json', { cache: 'no-store' })]).then(function (rs) {
      rs.forEach(function (r) { if (!r.ok) { throw new Error(r.status); } }); return Promise.all(rs.map(function (r) { return r.json(); }));
    }).then(function (d) {
      datos = d[0]; deco = d[1]; frases = d[2]; fuentes = datos.fuentes; deco.decoraciones.forEach(function (x) { decoPorId[x.id] = x; });
      estado.modelo = datos.modelos[0].id; pintarModelos(); pintarColores(); pintarChips(); pintarGaleria(); iniciarTexto(); $('nombreColor').textContent = TXT.coloreando(L(datos.colores[0].nombre));
      return dibujar();
    }).then(function () {
      ajustar(); if ($('intro').showModal) { $('intro').showModal(); }   /* la explicación sale al entrar; después queda el botón «i» sobre el lienzo */
    }).catch(function () { var e = $('msgError'); e.textContent = TXT.carga; e.hidden = false; });
  }
  iniciar();
})();
