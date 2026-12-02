/* Actividad «¿Qué anuncios te salen?»: introducción, apuntar anuncios en los dos móviles con reloj de arena,
   y resultados (barras dobles por etiqueta y preguntas para pensar).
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
  function L(o) { return window.elegirIdioma(o); }   // idioma de la página, sus respaldos o el castellano (TextosScripts.astro)
  /* Emoticono de una etiqueta, para encontrarla antes (idea de Mireia). Oculto al lector de pantalla: el nombre ya lo dice todo */
  function emoji(c) { var s = el('span', 'emoji', c.emoji || ''); s.setAttribute('aria-hidden', 'true'); return s; }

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
      if (g && [1, 2, 3].indexOf(g.ronda) >= 0 && g.anuncios && Array.isArray(g.anuncios[1]) && Array.isArray(g.anuncios[2])) {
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
      var item = el('li'), b = el('button', 'etiqueta');
      b.appendChild(emoji(c)); b.appendChild(document.createTextNode(L(c)));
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
    // baja la lista hasta el PRINCIPIO del anuncio nuevo (que se vea «Anuncio n» arriba; Mireia vio que al bajar del todo
    // no se sabía en qué anuncio estabas) y pone el foco en su primera etiqueta, para seguir apuntando
    var lista = $('lista' + m), ultimo = lista.lastElementChild;
    if (ultimo) {
      lista.scrollTop = ultimo.offsetTop - lista.offsetTop;
      ultimo.querySelector('.etiqueta').focus({ preventScroll: true });
    }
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
    else { mostrarResultados(); }
  }

  /* ---------- Resultados ---------- */
  function verPantalla(id) {
    ['pPorQue', 'pHistoria', 'pIntro', 'pJuego', 'pResultados'].forEach(function (p) { $(p).hidden = p !== id; });
    // en las pantallas 1 y 2 todavía no se ha presentado el juego: sin su subtítulo
    $('subtitulo').hidden = id === 'pPorQue' || id === 'pHistoria';
    if (id !== 'pHistoria') { $('video').pause(); }
    $(id).scrollIntoView({ block: 'start' });
  }

  /* Para cada móvil: cuántos anuncios tienen alguna etiqueta y cuántos tienen cada etiqueta */
  function contar(m) {
    var conEtiqueta = estado.anuncios[m].filter(function (a) { return a.length > 0; }), cuenta = {};
    conEtiqueta.forEach(function (a) { a.forEach(function (id) { cuenta[id] = (cuenta[id] || 0) + 1; }); });
    return { total: conEtiqueta.length, cuenta: cuenta };
  }
  function pct(n, total) { return total ? Math.round(n * 100 / total) : 0; }

  function valor(n, total) { return total ? t('resValor', { p: pct(n, total), n: n, t: total }) : '—'; }

  /* Una columna del gráfico: alto = porcentaje respecto al tope de la escala, con el número encima */
  function columna(clase, n, total, tope) {
    var c = el('div', 'graf-col ' + clase);
    c.style.height = (pct(n, total) * 100 / tope) + '%';
    c.appendChild(el('span', '', total ? pct(n, total) + '%' : ''));
    return c;
  }

  function topeEscala(filas, r1, r2) {
    var max = 0;
    filas.forEach(function (f) { max = Math.max(max, pct(f.n1, r1.total), pct(f.n2, r2.total)); });
    return Math.max(20, Math.ceil(max / 20) * 20);
  }
  var ultimo = null;   // los datos del último gráfico pintado

  /* Gráfico de columnas agrupadas: escala a la izquierda; por tema, sus dos columnas y debajo emoticono + nombre */
  function pintarGrafico(filas, r1, r2) {
    var caja = $('resGraf'), graf = el('div', 'graf'), eje = el('div', 'graf-y'), plot = el('div', 'graf-plot');
    caja.textContent = '';
    // tope de la escala: el porcentaje más alto redondeado hacia arriba a 20, 40, 60, 80 o 100 (así las columnas se ven bien
    // aunque los porcentajes sean bajos); la escala tiene 4 tramos iguales, con números redondos (p. ej. 0, 10, 20, 30, 40)
    var tope = topeEscala(filas, r1, r2);
    ultimo = { filas: filas, r1: r1, r2: r2, tope: tope };   // para dibujar la imagen descargable
    [0, 1, 2, 3, 4].forEach(function (k) {
      var v = Math.round(tope * k / 4), s = el('span', '', v + '%');
      s.style.bottom = (k * 25) + '%'; eje.appendChild(s);
    });
    filas.forEach(function (f, i) {
      var g = el('div', 'graf-grupo'), cols = el('div', 'graf-cols'), etq = el('div', 'graf-etq');
      // línea discontinua cuando se pasa de un grupo de temas a otro (mujeres → hombres → ninguno)
      if (i > 0 && filas[i - 1].c.grupo !== f.c.grupo) { g.classList.add('corte'); }
      cols.appendChild(columna('el', f.n1, r1.total, tope));
      cols.appendChild(columna('tu', f.n2, r2.total, tope));
      etq.appendChild(emoji(f.c)); etq.appendChild(document.createTextNode(L(f.c)));
      g.appendChild(cols); g.appendChild(etq);
      // al pasar el ratón o tocar un tema: cajita con sus números completos
      g.addEventListener('pointerenter', function () {
        var tip = $('resTip');
        tip.textContent = L(f.c) + ' · ' + t('movilEl') + ': ' + valor(f.n1, r1.total) + ' · ' + t('movilTu') + ': ' + valor(f.n2, r2.total);
        tip.hidden = false;
        var centro = g.offsetLeft + g.offsetWidth / 2 - caja.scrollLeft, ancho = caja.clientWidth;
        tip.style.left = Math.min(Math.max(centro, 120), ancho - 120) + 'px';   // que no se salga por los lados
      });
      g.addEventListener('pointerleave', function () { $('resTip').hidden = true; });
      plot.appendChild(g);
    });
    graf.appendChild(eje); graf.appendChild(plot);
    caja.appendChild(graf);
  }

  /* Tabla con los mismos números (para quien no ve bien el gráfico o usa lector de pantalla) */
  function pintarTabla(filas, r1, r2) {
    var tb = $('resTabla');
    tb.textContent = '';
    filas.forEach(function (f) {
      var tr = el('tr'), th = el('th');
      th.scope = 'row'; th.appendChild(emoji(f.c)); th.appendChild(document.createTextNode(L(f.c)));
      tr.appendChild(th);
      tr.appendChild(el('td', '', valor(f.n1, r1.total)));
      tr.appendChild(el('td', '', valor(f.n2, r2.total)));
      tb.appendChild(tr);
    });
  }

  var ORDEN_GRUPO = { mujeres: 0, hombres: 1, neutro: 2 };

  function mostrarResultados() {
    var r1 = contar(1), r2 = contar(2);
    $('resTotales').textContent = t('resTotales', { a: r1.total, b: r2.total });
    // solo los temas que han salido en algún móvil, en el orden de Mireia: primero los que la sociedad suele asociar
    // a mujeres, luego a hombres y al final los demás (dentro de cada grupo, el orden del archivo de datos)
    var filas = categorias.map(function (c, i) {
      var p1 = pct(r1.cuenta[c.id] || 0, r1.total), p2 = pct(r2.cuenta[c.id] || 0, r2.total);
      return { c: c, i: i, n1: r1.cuenta[c.id] || 0, n2: r2.cuenta[c.id] || 0, dif: p1 - p2 };
    }).filter(function (f) { return f.n1 + f.n2 > 0; })
      .sort(function (a, b) { return (ORDEN_GRUPO[a.c.grupo] || 0) - (ORDEN_GRUPO[b.c.grupo] || 0) || a.i - b.i; });

    pintarGrafico(filas, r1, r2);
    pintarTabla(filas, r1, r2);
    $('resGraf').parentNode.hidden = filas.length === 0;
    document.querySelector('.res-tabla').hidden = filas.length === 0;

    // frase destacada: el tema con más diferencia a favor de cada móvil (si lo hay)
    var porDif = filas.slice().sort(function (a, b) { return Math.abs(b.dif) - Math.abs(a.dif); });
    var masEl = porDif.filter(function (f) { return f.dif > 0; })[0], masTu = porDif.filter(function (f) { return f.dif < 0; })[0];
    $('resMas').textContent = [masEl && t('resMasEl', { x: L(masEl.c) }), masTu && t('resMasTu', { x: L(masTu.c) })].filter(Boolean).join(' ');
    $('resVacio').hidden = filas.length > 0;
    $('resTotales').hidden = filas.length === 0;

    verPantalla('pResultados');
    $('hRes').focus({ preventScroll: true });
    if (window.FeministLogros) { window.FeministLogros.marcar('anuncios', { origen: $('resGraf') }); }   // logros: actividad hecha (avanza la neurona)
  }

  /* ---------- «Descargar gráfico»: se vuelve a dibujar el gráfico en un lienzo (canvas) y se guarda como PNG ---------- */
  /* Parte un nombre en líneas que quepan en «ancho» (para los nombres de los temas debajo de las columnas) */
  function lineas(ctx, texto, ancho) {
    var palabras = texto.split(' '), res = [], linea = '';
    palabras.forEach(function (p) {
      var prueba = linea ? linea + ' ' + p : p;
      if (ctx.measureText(prueba).width > ancho && linea) { res.push(linea); linea = p; } else { linea = prueba; }
    });
    if (linea) { res.push(linea); }
    return res;
  }

  function dibujarImagen() {
    var d = ultimo, css = getComputedStyle(document.body);
    var fNombres = css.getPropertyValue('--fuente-nombres').trim() || 'Georgia, serif';
    var fTexto = css.getPropertyValue('--fuente-texto').trim() || 'system-ui, sans-serif';
    // los mismos colores que el gráfico de la página (actividad-anuncios.css)
    var EL = '#1F9AAE', TU = '#B8903A', ORO = '#E8CE86', TXT = '#e6e0f0', SUAVE = '#b9b1c9';
    // medidas (en píxeles de la imagen): cada tema ocupa GW de ancho
    var GW = 92, X0 = 70, ARRIBA = 150, ALTO = 300, n = d.filas.length;
    var W = Math.max(720, X0 + n * GW + 30), H = ARRIBA + ALTO + 130, ESC = 2;   // ESC: el doble de píxeles, para que se vea nítida
    var lienzo = document.createElement('canvas'), ctx = lienzo.getContext('2d');
    lienzo.width = W * ESC; lienzo.height = H * ESC; ctx.scale(ESC, ESC);
    var base = ARRIBA + ALTO;

    ctx.fillStyle = '#101010'; ctx.fillRect(0, 0, W, H);
    // título y leyenda
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = ORO; ctx.font = '700 30px ' + fNombres;
    ctx.fillText(t('titulo'), W / 2, 50);
    ctx.font = '700 16px ' + fTexto;
    var leyenda = [[EL, t('movilEl')], [TU, t('movilTu')]], anchoLey = 0;
    leyenda.forEach(function (l) { anchoLey += 22 + ctx.measureText(l[1]).width + 30; });
    var lx = (W - anchoLey + 30) / 2;
    ctx.textAlign = 'left';
    leyenda.forEach(function (l) {
      ctx.fillStyle = l[0]; ctx.fillRect(lx, 80, 14, 14);
      ctx.fillStyle = TXT; ctx.fillText(l[1], lx + 22, 93);
      lx += 22 + ctx.measureText(l[1]).width + 30;
    });
    // escala: 5 líneas suaves y sus números
    ctx.font = '12px ' + fTexto; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (var k = 0; k <= 4; k++) {
      var y = base - ALTO * k / 4;
      ctx.fillStyle = k === 0 ? 'rgba(185,177,201,.5)' : 'rgba(255,255,255,.08)';
      ctx.fillRect(X0, y, n * GW, 1);
      ctx.fillStyle = SUAVE; ctx.fillText(Math.round(d.tope * k / 4) + '%', X0 - 8, y);
    }
    // columnas, números, emoticono y nombre de cada tema
    d.filas.forEach(function (f, i) {
      var gx = X0 + i * GW, cx = gx + GW / 2;
      if (i > 0 && d.filas[i - 1].c.grupo !== f.c.grupo) {   // línea discontinua entre grupos
        ctx.save(); ctx.strokeStyle = 'rgba(232,206,134,.45)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.moveTo(gx, ARRIBA - 20); ctx.lineTo(gx, H - 40); ctx.stroke(); ctx.restore();
      }
      [[f.n1, d.r1.total, EL, cx - 30], [f.n2, d.r2.total, TU, cx + 2]].forEach(function (c) {
        var p = pct(c[0], c[1]), h = Math.max(2, ALTO * p / d.tope);
        ctx.fillStyle = c[2];
        ctx.beginPath();
        if (ctx.roundRect) { ctx.roundRect(c[3], base - h, 28, h, [4, 4, 0, 0]); } else { ctx.rect(c[3], base - h, 28, h); }
        ctx.fill();
        ctx.fillStyle = TXT; ctx.font = '700 12px ' + fTexto; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        if (c[1]) { ctx.fillText(p + '%', c[3] + 14, base - h - 5); }
      });
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.font = '22px ' + fTexto; ctx.fillText(f.c.emoji || '', cx, base + 30);
      ctx.font = '13px ' + fTexto; ctx.fillStyle = TXT;
      lineas(ctx, L(f.c), GW - 8).forEach(function (ln, j) { ctx.fillText(ln, cx, base + 50 + j * 16); });
    });
    // pie: de dónde sale la imagen
    ctx.font = '12px ' + fTexto; ctx.fillStyle = SUAVE; ctx.textAlign = 'center';
    ctx.fillText('Feminist · ' + location.host + location.pathname, W / 2, H - 14);
    return lienzo;
  }

  $('btnDescargar').addEventListener('click', function () {
    if (!ultimo) { return; }
    // se espera a que estén cargadas las letras de la web, para que la imagen use las mismas
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      dibujarImagen().toBlob(function (blob) {
        if (!blob) { return; }
        var url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = t('archivoGrafico') + '.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      }, 'image/png');
    });
  });

  /* «Volver a tu móvil»: para corregir algo; al guardar otra vez se vuelven a calcular los resultados */
  $('btnVolver').addEventListener('click', function () {
    estado.ronda = 2; estado.fin = true;
    guardar(); pintarRonda(); acabarTiempo();
    verPantalla('pJuego');
    $('tit2').focus({ preventScroll: true });
  });

  /* «Empezar de nuevo»: borra todo, pero pide pulsar dos veces para no perderlo sin querer */
  var seguro = false;
  $('btnDeNuevo').addEventListener('click', function () {
    if (!seguro) { seguro = true; $('btnDeNuevo').textContent = t('deNuevoSeguro'); return; }
    seguro = false; $('btnDeNuevo').textContent = t('deNuevo');
    estado = { ronda: 1, minutos: estado.minutos, fin: false, anuncios: { 1: [[]], 2: [[]] } };
    try { localStorage.removeItem(CLAVE); } catch (e) { /* sin acceso: no pasa nada */ }
    pintarRonda(); reiniciarReloj();
    verPantalla('pIntro');
    $('btnEmpezar').focus({ preventScroll: true });
  });
  // si se va a otro sitio sin pulsar la segunda vez, el botón vuelve a su texto
  $('btnDeNuevo').addEventListener('blur', function () { seguro = false; $('btnDeNuevo').textContent = t('deNuevo'); });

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

  // Pantalla 1 → vídeo → «Cómo se juega» (siempre se empieza por la 1, aunque haya anuncios guardados)
  function pasarA(pantalla, foco) {
    verPantalla(pantalla);
    window.scrollTo(0, 0);
    $(foco).focus({ preventScroll: true });
  }
  $('btnPorQue').addEventListener('click', function () { pasarA('pHistoria', 'historiaIntro'); });
  $('btnContinuar').addEventListener('click', function () { pasarA('pIntro', 'hIntro'); });

  /* Subtítulos del vídeo: se enseña la frase que toca según el segundo por el que va */
  var subtitulos = [], textoSub = '';
  function pintarSubtitulo() {
    var s = $('video').currentTime, nuevo = '';
    if (s > 0) {
      subtitulos.forEach(function (x) { if (s >= x.inicio && s < x.fin) { nuevo = L(x.texto); } });
      var ultimo = subtitulos[subtitulos.length - 1];
      if (ultimo && s >= ultimo.fin) { nuevo = L(ultimo.texto); }   // el vídeo dura unas décimas más que el último tramo
    }
    if (nuevo !== textoSub) { textoSub = nuevo; $('videoSub').textContent = nuevo; }
  }
  $('video').addEventListener('timeupdate', pintarSubtitulo);
  $('video').addEventListener('seeked', pintarSubtitulo);
  fetch('/data/anuncios-video.json')
    .then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); })
    .then(function (d) { subtitulos = d.subtitulos; })
    .catch(function () { $('videoSub').textContent = t('errorCarga'); });

  $('btnEmpezar').addEventListener('click', function () {
    // si ya se habían guardado los dos móviles (y se vuelve a la página), se va directo a los resultados
    if (estado.ronda === 3) { mostrarResultados(); } else { verPantalla('pJuego'); }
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
