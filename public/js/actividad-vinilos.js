/* Actividad «El Vinilo Crítico» (copiada de design-ejemplos/actividad-vinilos-boceto.html para Astro).
   Cambios respecto al boceto: textos desde src/i18n/ (window.TXT), explicaciones y temas en el idioma de la página (L()), rutas desde la raíz;
   el título, el pie con las referencias y las espirales de fondo los pone la página. Las letras se muestran en su idioma original.
   Datos en /data/vinilos.json; el audio es el reproductor de Spotify (solo se carga si se acepta; después, al abrir cada disco). */
(function () {
  /* Idioma y textos: los pone la página (src/pages/[lang]/actividades/vinilos.astro) en window.IDIOMA y window.TXT
     (sección «actividadVinilos» de src/i18n/). Aquí se envuelven en funciones con la misma forma que tenían en el boceto. */
  var LANG = window.IDIOMA || 'es', T0 = window.TXT || {};
  function tt(clave, datos) { var s = T0[clave]; if (s === undefined) { return clave; } Object.keys(datos || {}).forEach(function (k) { s = s.split('{' + k + '}').join(datos[k]); }); return s; }
  function zona(k, icono) { return { icono: icono, nombre: tt('zona_' + k), desc: tt('zona_' + k + '_desc') }; }
  var TXT = {
    hIntro: tt('hIntro'), intro: [tt('intro1'), tt('intro2')],
    efectosOn: tt('efectosOn'), efectosOff: tt('efectosOff'),
    avisoTitulo: tt('avisoTitulo'), avisoGrande: tt('avisoGrande'), avisoP1: tt('avisoP1'), avisoP2: tt('avisoP2'),
    elegirPalabras: tt('elegirPalabras'), malFragTapado: tt('malFragTapado'), malFrag: tt('malFrag'),
    tapar: tt('tapar'), taparDesc: tt('taparDesc'), verTal: tt('verTal'), verTalDesc: tt('verTalDesc'), iconoTapar: '🙈', iconoVer: '🤬',
    progreso: function (n, t) { return tt('progreso', { n: n, t: t }); },
    ayuda: tt('ayuda'), sinSeleccion: tt('sinSeleccion'),
    zonas: { apoya: zona('apoya', '✊'), neutral: zona('neutral', '😐'), perpetua: zona('perpetua', '⚠️') },
    entendido: tt('entendido'), fragmentoTit: tt('fragmentoTit'),
    temaPregunta: { apoya: tt('temaPregunta_apoya'), perpetua: tt('temaPregunta_perpetua') },
    temaAyuda: tt('temaAyuda'), queTema: tt('queTema'), temasValidos: tt('temasValidos'),
    parar: tt('parar'), sonando: tt('sonando'),
    fragmento: function () { return tt('fragmento'); }, /* sin minutos ni segundos, a petición de Mireia */ audioPend: tt('audioPend'), audioTit: tt('audioTit'),
    musicaAviso: tt('musicaAviso'), musicaSi: tt('musicaSi'), musicaNo: tt('musicaNo'), musicaQuitar: tt('musicaQuitar'),
    aciertosTemas: function (a, n) { return tt('aciertosTemas', { a: a, n: n }); },
    discoN: function (i) { return tt('discoN', { i: i }); },
    correcto: tt('correcto'), matiz: tt('matiz'),
    queMensaje: tt('queMensaje'), queLenguaje: tt('queLenguaje'),
    mensaje: { apoya: tt('zona_apoya'), perpetua: tt('zona_perpetua') },
    lenguaje: { limpio: tt('lenguajeLimpio'), explicito: tt('lenguajeExplicito') },
    recuerda: tt('recuerda'),
    seguir: tt('seguir'), verResumen: tt('verResumen'),
    final: tt('final'), aciertos: function (a, n) { return tt('aciertos', { a: a, n: n }); },
    finalMensaje: tt('finalMensaje'), otra: tt('otra')
  };
  /* Dato con un campo por idioma ({ es, ca, en }): el del idioma de la página o, si falta o está sin traducir, el castellano */
  function L(o) { if (!o) { return ''; } if (typeof o === 'string') { return o; } return window.elegirIdioma(o) || ''; }   // idioma de la página, sus respaldos o el castellano (TextosScripts.astro)
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* efectos decorativos (giro de espirales, discos que giran, destellos): se pueden parar con el botón; se recuerda en el navegador */
  var sinEfectos = reduce;
  try { var gE = localStorage.getItem('feminist-sin-efectos'); if (gE !== null) { sinEfectos = gE === '1'; } } catch (e) { /* sin almacenamiento: valor por defecto */ }
  function pintarEfectos() { document.body.classList.toggle('sin-efectos', sinEfectos); $('btnEfectos').textContent = sinEfectos ? TXT.efectosOff : TXT.efectosOn; $('btnEfectos').setAttribute('aria-pressed', sinEfectos ? 'true' : 'false'); }
  pintarEfectos();
  $('btnEfectos').addEventListener('click', function () { sinEfectos = !sinEfectos; try { localStorage.setItem('feminist-sin-efectos', sinEfectos ? '1' : '0'); } catch (e) { /* sin almacenamiento */ } pintarEfectos(); });
  /* (las espirales de fondo las dibuja js/fondo-espirales.js) */
  function el(tag, clase, texto) { var n = document.createElement(tag); if (clase) { n.className = clase; } if (texto !== undefined) { n.textContent = texto; } return n; }

  var TEMAS = {}, todos = [], cola = [], estado = [], discos = [], nivel = '', sel = -1, pos = 0, animId = 0, g = null, centro = -1, taparPalabras = true;

  function pantalla(id) { ['pAviso', 'pJuego', 'pFinal'].forEach(function (p) { $(p).hidden = p !== id; }); window.scrollTo(0, 0); }

  /* ---------- Cabecera y elección de nivel ---------- */
  /* (título, subtítulo y pie con las referencias: los pone la página) */
  function mostrarAviso() {
    $('hAviso').textContent = TXT.avisoTitulo; $('hIntro').textContent = TXT.hIntro;
    var ci = $('introTxt'); ci.textContent = ''; TXT.intro.forEach(function (t, i) { ci.appendChild(el('p', i === TXT.intro.length - 1 ? 'grande' : '', t)); });
    var c = $('cajaAviso'); c.textContent = '';
    c.appendChild(el('p', 'grande', TXT.avisoGrande)); c.appendChild(el('p', '', TXT.avisoP1)); c.appendChild(el('p', '', TXT.avisoP2));
    $('hPalabras').textContent = TXT.elegirPalabras;
    [['btnEmpezar16', 'iconoTapar', 'tapar', 'taparDesc'], ['btnVerTal', 'iconoVer', 'verTal', 'verTalDesc']].forEach(function (o) {
      var b = $(o[0]); b.textContent = ''; b.appendChild(el('span', 'ico', TXT[o[1]])); b.appendChild(el('strong', '', TXT[o[2]])); b.appendChild(el('small', '', TXT[o[3]]));
    });
    pantalla('pAviso');
  }
  $('btnEmpezar16').addEventListener('click', function () { taparPalabras = true; empezar(); });
  $('btnVerTal').addEventListener('click', function () { taparPalabras = false; empezar(); });
  $('btnOtra').addEventListener('click', function () { mostrarAviso(); });
  $('btnResumen').textContent = TXT.verResumen; $('btnResumen').addEventListener('click', function () { terminar(); });
  $('btnIzq').addEventListener('click', function () { moverCarrusel(-1); }); $('btnDer').addEventListener('click', function () { moverCarrusel(1); });
  function moverCarrusel(dir) { animarA(Math.round(pos) + dir); }
  window.addEventListener('resize', function () { if (!$('pJuego').hidden) { colocar(); } });

  /* ---------- Zonas de destino (botones: sirven con teclado y con toque) ---------- */
  function construirZonas() {
    var z = $('zonas'); z.textContent = '';
    ['apoya', 'neutral', 'perpetua'].forEach(function (t) {
      var b = el('button', 'zona z-' + t); b.type = 'button'; b.dataset.zona = t;
      b.appendChild(el('span', 'ico', TXT.zonas[t].icono)); b.appendChild(el('strong', '', TXT.zonas[t].nombre)); b.appendChild(el('small', '', TXT.zonas[t].desc));
      b.setAttribute('aria-label', TXT.zonas[t].nombre + '. ' + TXT.zonas[t].desc);
      b.addEventListener('click', function () { if (sel < 0) { $('ayuda').textContent = TXT.sinSeleccion; setTimeout(function () { $('ayuda').textContent = TXT.ayuda; }, 2500); } else { clasificar(sel, t); } });
      z.appendChild(b);
    });
  }

  /* ---------- Partida ---------- */
  function empezar() {
    cola = mezclarDiscos(todos);
    estado = cola.map(function () { return null; }); sel = -1;
    $('ayuda').textContent = TXT.ayuda; if ($('dlg').open) { $('dlg').close(); } $('dlg').textContent = ''; $('fin').hidden = true;
    construirZonas(); construirCarrusel(); actualizarProgreso(); pantalla('pJuego');
    colocar();
  }

  function actualizarProgreso() {
    var n = estado.filter(Boolean).length; $('progreso').textContent = TXT.progreso(n, cola.length); $('fin').hidden = n < cola.length;
  }

  /* ---------- Carrusel circular: los discos dan la vuelta y siempre hay discos a los dos lados ---------- */
  function medidas() { var c = $('carrusel'), ce = c.querySelector('.celda'); return { W: c.clientWidth, d: ce ? ce.offsetWidth : 160 }; }

  // orden de los discos: al azar, pero sin más de 2 seguidos del mismo bando (así no se adivina por la racha ni quedan todos juntos)
  function mezclarDiscos(lista) {
    var m = lista.slice();
    for (var intento = 0; intento < 300; intento++) {
      barajar(m);
      var ok = true; for (var k = 2; k < m.length; k++) { if (m[k].respuesta === m[k - 1].respuesta && m[k].respuesta === m[k - 2].respuesta) { ok = false; break; } }
      if (ok) { break; }
    }
    return m;
  }
  // color de la etiqueta de cada disco (0 a 3): ciclo de cuatro; en el círculo, el último no repite el color de su vecino ni del primero
  function coloresDiscos(n) {
    var c = []; for (var k = 0; k < n; k++) { c.push(k % 4); }
    if (n > 2 && (c[n - 1] === c[0] || c[n - 1] === c[n - 2])) { for (var x = 0; x < 4; x++) { if (x !== c[0] && x !== c[n - 2]) { c[n - 1] = x; break; } } }
    return c;
  }

  // fragmento tal como se muestra: si se eligió tapar, cada palabra malsonante (lista «tapar» del disco) sale como ●●●●
  function ver(d) {
    var t = d.fragmento;
    if (taparPalabras && d.tapar) { d.tapar.forEach(function (w) { t = t.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), function (m) { return new Array(m.length + 1).join('●'); }); }); }
    return t;
  }

  // texto de la etiqueta: una sola línea corrida, recortada en una palabra si es muy largo
  function extracto(f) {
    var t = f.replace(/\s*\n\s*/g, ' ').trim(); if (t.length <= 84) { return t; }
    return t.slice(0, 84).replace(/\s+\S*$/, '') + '…';
  }

  function construirCarrusel() {
    var c = $('carrusel'); c.textContent = ''; discos = []; pos = 0; centro = -1; var cols = coloresDiscos(cola.length);
    cola.forEach(function (d, i) {
      var celda = el('div', 'celda'); celda.setAttribute('role', 'listitem');
      var disco = el('div', 'disco gira col-' + cols[i]); disco.tabIndex = 0; disco.setAttribute('role', 'button'); disco.setAttribute('aria-pressed', 'false');
      disco.setAttribute('aria-label', TXT.discoN(i + 1) + ': ' + ver(d));
      var et = el('div', 'etiqueta'); // la etiqueta muestra un extracto (el fragmento completo se lee debajo del carrusel) y la letra se reduce según su longitud
      var corto = extracto(ver(d));
      et.appendChild(el('p', corto.length > 62 ? 'muy-largo' : (corto.length > 44 ? 'largo' : ''), corto)); disco.appendChild(et);
      disco.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); seleccionar(i); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); moverCarrusel(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); moverCarrusel(-1); }
      });
      celda.appendChild(disco); c.appendChild(celda); discos.push(disco);
    });
  }

  // coloca cada disco según su distancia (off) al centro; al llegar a la mitad del círculo salta al otro lado, y se desvanece justo antes para que no se note
  function colocar() {
    var m = medidas(), n = discos.length;
    discos.forEach(function (disco, k) {
      var off = (((k - pos) % n) + n) % n; if (off > n / 2) { off -= n; }
      var a = Math.abs(off), x = off * m.d * 1.15 + Math.sign(off) * Math.min(a, 1) * m.d * 0.3, celda = disco.parentNode;
      celda.style.left = (m.W / 2 + x - m.d / 2) + 'px'; celda.style.zIndex = String(100 - Math.round(a * 10));
      celda.style.opacity = String(Math.max(0, Math.min(1, (n / 2 - a) / 0.5)));
      disco.style.setProperty('--e', (1 + 0.5 * Math.max(0, 1 - a)).toFixed(3));
    });
    actualizarSel();
  }

  // el disco del centro es el elegido (si aún no está clasificado)
  function actualizarSel() {
    var n = discos.length; if (!n) { return; }
    var c = ((Math.round(pos) % n) + n) % n, nuevo = estado[c] ? -1 : c;
    if (c !== centro) { centro = c; $('letraTxt').textContent = ver(cola[c]); $('letraMal').hidden = cola[c].lenguaje !== 'explicito'; $('letraMal').textContent = taparPalabras ? TXT.malFragTapado : TXT.malFrag; } // el fragmento completo del disco central, con sus saltos de línea
    if (nuevo === sel) { return; }
    sel = nuevo;
    discos.forEach(function (d, k) { d.classList.toggle('sel', k === sel); d.setAttribute('aria-pressed', k === sel ? 'true' : 'false'); });
    $('zonas').classList.toggle('listas', sel >= 0);
  }

  function animarA(t) {
    cancelAnimationFrame(animId);
    if (reduce) { pos = t; colocar(); return; }
    var p0 = pos, t0 = performance.now(), dur = 260 + Math.min(400, Math.abs(t - p0) * 110);
    (function frame(now) { var u = Math.min(1, (now - t0) / dur); u = 1 - Math.pow(1 - u, 3); pos = p0 + (t - p0) * u; colocar(); if (u < 1) { animId = requestAnimationFrame(frame); } })(t0);
  }

  function centrar(i) { var n = discos.length, dlt = ((i - pos) % n + n) % n; if (dlt > n / 2) { dlt -= n; } animarA(pos + dlt); }
  // un toque en un disco lo lleva al centro (si ya estaba clasificado, además abre su explicación)
  function seleccionar(i) { var e = estado[i]; if (e) { if (e.ok && !e.tema && tieneTemas(cola[i])) { abrirTema(i); } else { abrirRevelacion(i); } } centrar(i); }
  // tras cerrar la explicación, el carrusel pasa al siguiente disco sin clasificar
  function siguienteLibre(i) { for (var k = 1; k <= discos.length; k++) { var j = (i + k) % discos.length; if (!estado[j]) { return j; } } return -1; }

  /* ---------- Gestos con dedo o ratón: horizontal = girar el carrusel; vertical sobre un disco = llevarlo a una zona ---------- */
  (function () {
    var stage = $('carrusel');
    function zonaBajo(x, y) { var z = null; document.querySelectorAll('.zona').forEach(function (b) { var r = b.getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) { z = b; } }); return z; }
    /* zona a la que va el disco: la que está bajo el dedo o, si no, la que toca el borde de arriba del vinilo (la más cercana a su centro).
       Así no hace falta subir el dedo hasta la zona: el disco es grande y basta con que asome dentro */
    function zonaDestino(x, y) {
      var z = zonaBajo(x, y); if (z) { return z; }
      var cx = g.rect.left + g.rect.width / 2 + x - g.x0, arriba = g.rect.top + y - g.y0, cerca = Infinity;
      document.querySelectorAll('.zona').forEach(function (b) { var r = b.getBoundingClientRect(), d = Math.abs(cx - (r.left + r.right) / 2); if (arriba <= r.bottom - 12 && d < cerca) { cerca = d; z = b; } });
      return z;
    }
    function marcar(z) { document.querySelectorAll('.zona').forEach(function (b) { b.classList.toggle('encima', b === z); }); }
    function devolver(d) { d.classList.remove('arrastrando'); ['position', 'left', 'top', 'width', 'height', 'transform'].forEach(function (p) { d.style[p] = ''; }); }
    stage.addEventListener('pointerdown', function (e) {
      if (e.button > 0 || !discos.length) { return; }
      var de = e.target.closest ? e.target.closest('.disco') : null; cancelAnimationFrame(animId);
      g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, pos0: pos, i: de ? discos.indexOf(de) : -1, modo: null, rect: de ? de.getBoundingClientRect() : null, ult: 0 };
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* sin captura el gesto sigue con movimientos normales */ }
    });
    stage.addEventListener('pointermove', function (e) {
      if (!g || e.pointerId !== g.id) { return; }
      var dx = e.clientX - g.x0, dy = e.clientY - g.y0;
      if (!g.modo && Math.hypot(dx, dy) > 8) {
        if (g.i >= 0 && !estado[g.i] && Math.abs(dy) > Math.abs(dx)) { // sale del carrusel y sigue al puntero
          g.modo = 'disco'; var d = discos[g.i], r = g.rect;
          d.classList.add('arrastrando'); d.style.position = 'fixed'; d.style.left = r.left + 'px'; d.style.top = r.top + 'px'; d.style.width = r.width + 'px'; d.style.height = r.height + 'px';
        } else { g.modo = 'carrusel'; }
      }
      if (g.modo === 'carrusel') { pos = g.pos0 - dx / (medidas().d * 1.15); colocar(); }
      else if (g.modo === 'disco') {
        discos[g.i].style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (dx * 0.05) + 'deg)'; marcar(zonaDestino(e.clientX, e.clientY));
        var t = Date.now();
        if (!reduce && t - g.ult > 45) { g.ult = t; var s = el('i', 'estela'); s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; document.body.appendChild(s); setTimeout(function () { s.remove(); }, 650); }
      }
    });
    function fin(e) {
      if (!g || e.pointerId !== g.id) { return; }
      var z = g.modo === 'disco' && e.type === 'pointerup' ? zonaDestino(e.clientX, e.clientY) : null, gg = g; g = null; marcar(null);   // la zona se calcula antes de olvidar el gesto
      if (gg.modo === 'disco') { devolver(discos[gg.i]); if (z) { clasificar(gg.i, z.dataset.zona); } }
      else if (gg.modo === 'carrusel') { animarA(Math.round(pos)); }
      else if (e.type === 'pointerup' && gg.i >= 0) { seleccionar(gg.i); } // un toque sin mover: elegir ese disco
    }
    stage.addEventListener('pointerup', fin); stage.addEventListener('pointercancel', fin);
  })();

  /* ---------- Clasificar y comprobar ---------- */
  function clasificar(i, zona) {
    if (estado[i]) { return; }
    var d = cola[i], ok = zona === d.respuesta, disco = discos[i];
    estado[i] = { zona: zona, ok: ok, tema: null };
    actualizarSel();
    disco.classList.add('hecho', ok ? 'res-ok' : 'res-mal', ok ? 'flash-ok' : 'flash-mal'); disco.dataset.sello = ok ? '✓' : '✗'; disco.classList.remove('gira');
    disco.setAttribute('aria-label', TXT.discoN(i + 1) + ': ' + (ok ? TXT.correcto : TXT.matiz) + ' ' + ver(d));
    actualizarProgreso();
    setTimeout(function () { disco.classList.remove('flash-ok', 'flash-mal'); if (ok && tieneTemas(d)) { abrirTema(i); } else { abrirRevelacion(i); } }, reduce ? 150 : 850);
  }

  /* ---------- Segunda parte: ¿qué tema? (solo si se acierta si apoya o perpetúa) ---------- */
  function tieneTemas(d) { return !!(d.temas && d.temas.length && TEMAS[d.respuesta]); }
  function nombreTema(grupo, id) { var t = (TEMAS[grupo] || []).filter(function (x) { return x.id === id; })[0]; return t ? L(t) : id; }
  function barajar(a) { for (var k = a.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = a[k]; a[k] = a[j]; a[j] = t; } return a; }
  // 4 opciones: todos los temas válidos del disco (1 o 2) y el resto, de relleno, del mismo grupo
  function opcionesTema(d) {
    var vocab = TEMAS[d.respuesta], validas = vocab.filter(function (t) { return d.temas.indexOf(t.id) >= 0; });
    var otras = barajar(vocab.filter(function (t) { return d.temas.indexOf(t.id) < 0; }));
    return barajar(validas.concat(otras.slice(0, Math.max(2, 4 - validas.length))));
  }
  function alCerrar(i) { detenerAudio(); var j = siguienteLibre(i); if (j >= 0) { centrar(j); } discos[j >= 0 ? j : i].focus({ preventScroll: true }); } // al cerrar, el carrusel pasa al siguiente disco libre y el foco va a él

  /* ---------- Audio: reproductor de Spotify (iFrame API) que suena solo el fragmento ---------- */
  var ctrlAudio = null, apiSpotify = null;
  function cargarApiSpotify() { // el script de Spotify se carga una sola vez, la primera vez que se abre una ficha con audio
    if (!apiSpotify) {
      apiSpotify = new Promise(function (ok, fallo) {
        window.onSpotifyIframeApiReady = ok;
        var sc = el('script'); sc.src = 'https://open.spotify.com/embed/iframe-api/v1'; sc.async = true; sc.onerror = fallo; document.head.appendChild(sc);
        setTimeout(fallo, 8000);
      });
      apiSpotify.catch(function () { apiSpotify = null; });
    }
    return apiSpotify;
  }
  function detenerAudio() { if (ctrlAudio) { try { ctrlAudio.destroy(); } catch (e) { /* ya cerrado */ } ctrlAudio = null; } } // al cerrar la ficha deja de sonar
  function mmss(seg) { return Math.floor(seg / 60) + ':' + (seg % 60 < 10 ? '0' : '') + (seg % 60); }

  /* Permiso para conectar con Spotify (puede usar cookies): sin él no se carga nada suyo. Se pregunta con una ventana al entrar
     en la actividad. El «sí» se recuerda en el navegador; el «sin música» no se guarda, así se vuelve a preguntar otro día. */
  var CLAVE_MUSICA = 'feminist-spotify', musica = false;
  try { musica = localStorage.getItem(CLAVE_MUSICA) === '1'; } catch (e) { /* sin almacenamiento: se pregunta */ }
  function guardarMusica(si) {
    musica = si;
    try { if (si) { localStorage.setItem(CLAVE_MUSICA, '1'); } else { localStorage.removeItem(CLAVE_MUSICA); } } catch (e) { /* sin guardar: vale para esta visita */ }
  }
  function preguntarMusica() {
    if (musica) { return; }
    // ventana propia colgada de la página: la de las fichas está dentro de la pantalla del juego, oculta al entrar
    var r = el('dialog', 'revelacion permiso'), c = el('div', 'rev-contenido permiso-musica'), botones = el('div', 'acciones');
    r.setAttribute('aria-label', TXT.musicaAviso);
    var dibujo = el('img', 'dibujo-cookies'); dibujo.src = '/img/opt/cookies.webp'; dibujo.alt = ''; dibujo.width = 288; dibujo.height = 520; // adorno: el texto ya lo explica
    c.appendChild(dibujo);
    c.appendChild(el('p', 'grande', TXT.musicaAviso));
    [[TXT.musicaSi, true], [TXT.musicaNo, false]].forEach(function (o) {
      var b = el('button', 'btn', o[0]); b.type = 'button';
      b.addEventListener('click', function () { guardarMusica(o[1]); r.close(); });
      botones.appendChild(b);
    });
    c.appendChild(botones); r.appendChild(c); document.body.appendChild(r);
    r.addEventListener('close', function () { r.remove(); }); // cerrar con Escape = sin música
    r.showModal();
  }

  var tactil = window.matchMedia('(pointer: coarse)').matches; // se maneja con el dedo

  // cabecera de la ficha: primero, bien visible, quién canta y qué canción es; debajo, el reproductor de Spotify (con su portada), que se carga al abrir la ficha si hay permiso
  // (decisión de Mireia, 14-11-2026). Con segundos de inicio y fin, un botón hace sonar solo el fragmento. Sin enlace, solo el bloque de texto.
  function cabeceraCancion(d) {
    var caja = el('div', 'cab-cancion'), t = el('div', 'tarjeta-cancion');
    t.appendChild(el('h3', '', d.grupo)); t.appendChild(el('p', 'titulo-cancion', '♪ ' + d.cancion + (d.anio ? ' (' + d.anio + ')' : ''))); caja.appendChild(t);
    if (!(d.audio && d.audio.plataforma === 'spotify' && d.audio.id)) { caja.appendChild(el('p', 'fuente', TXT.audioPend)); return caja; }
    var uri = 'spotify:track:' + d.audio.id, ini = d.audio.inicio || 0, fin = d.audio.fin || 0, host = el('div'); caja.appendChild(host);
    function reproductorSimple() { // si la API de Spotify no carga, el reproductor normal (sin recorte del fragmento)
      var m = el('iframe'); m.src = 'https://open.spotify.com/embed/track/' + encodeURIComponent(d.audio.id) + '?theme=0'; m.title = TXT.audioTit; m.allow = 'encrypted-media'; m.setAttribute('loading', 'lazy'); host.replaceWith(m);
    }
    /* Móvil y tableta: allí la reproducción automática falla a veces y Spotify no siempre obedece «pausa» (Mireia, 03-12-2026).
       Se escucha con el ▶ del propio reproductor; se intenta dejar colocado en el fragmento, y «Parar» quita el reproductor
       y pone otro nuevo, parado: así el sonido se corta seguro. */
    function controlesMovil(ctrl) {
      var colocado = false;
      function colocar() { if (!colocado && ini > 0) { colocado = true; ctrl.loadUri(uri, false, ini); } }
      ctrl.addListener('ready', colocar);
      var b = el('button', 'btn peq', TXT.parar); b.type = 'button';
      b.addEventListener('click', function () { detenerAudio(); var nueva = cabeceraCancion(d); caja.replaceWith(nueva); });
      var fila = el('div', 'acciones'); fila.appendChild(b); caja.insertBefore(fila, caja.querySelector(':scope > .btn-texto')); // junto al reproductor
    }
    function cargar() {
    cargarApiSpotify().then(function (api) {
      api.createController(host, { uri: uri, width: '100%', height: 152 }, function (ctrl) {
        if (!caja.isConnected) { try { ctrl.destroy(); } catch (e) { /* ficha cerrada antes de cargar */ } return; }
        detenerAudio(); ctrlAudio = ctrl;
        if (tactil) { controlesMovil(ctrl); return; }
        if (fin <= ini) { return; }
        // el fragmento se intenta reproducir solo al abrir la ficha (la apertura sigue a un toque de quien juega, así que muchos navegadores lo permiten);
        // si el navegador lo bloquea, el botón sirve de respaldo. Las barras de «suena» salen solo cuando el reproductor dice que de verdad suena.
        var b = el('button', 'btn peq', TXT.fragmento(mmss(ini), mmss(fin))); b.type = 'button';
        var st = el('div', 'suena'); st.hidden = true; var bar = el('span', 'barras' + (reduce ? ' parado' : '')); for (var q = 0; q < 4; q++) { bar.appendChild(el('i')); } st.appendChild(bar); st.appendChild(el('span', '', TXT.sonando));
        var fila = el('div', 'acciones'); fila.appendChild(b); fila.appendChild(st); caja.appendChild(fila);
        var sonando = false, arrancado = false;
        function sonar() { arrancado = true; ctrl.loadUri(uri, false, ini); ctrl.play(); }
        b.addEventListener('click', function () { if (sonando) { ctrl.pause(); } else { sonar(); } });
        ctrl.addListener('ready', function () { if (!arrancado) { sonar(); } });
        setTimeout(function () { if (!arrancado && caja.isConnected) { sonar(); } }, 2500); // por si «ready» no llega
        ctrl.addListener('playback_update', function (e) {
          if (!e.data) { return; }
          sonando = !e.data.isPaused; st.hidden = !sonando; b.textContent = sonando ? TXT.parar : TXT.fragmento(mmss(ini), mmss(fin));
          if (sonando && e.data.position >= fin * 1000) { ctrl.pause(); } // para al llegar al final del fragmento
        });
      });
    }).catch(reproductorSimple);
    var quitar = el('button', 'btn-texto', TXT.musicaQuitar); quitar.type = 'button'; caja.appendChild(quitar);
    quitar.addEventListener('click', function () { guardarMusica(false); detenerAudio(); caja.replaceWith(cabeceraCancion(d)); });
    }
    function ofrecerMusica() { // quien juega sin música puede cambiar de idea desde la ficha
      var si = el('button', 'btn peq', TXT.musicaSi); si.type = 'button';
      si.addEventListener('click', function () { guardarMusica(true); si.remove(); cargar(); });
      caja.appendChild(si);
    }
    if (musica) { cargar(); } else { ofrecerMusica(); }
    return caja;
  }

  function abrirTema(i) {
    var d = cola[i], r = $('dlg'); r.textContent = '';
    var c = el('div', 'rev-contenido');
    c.appendChild(el('p', 'resultado ok', TXT.correcto));
    c.appendChild(el('h3', '', TXT.temaPregunta[d.respuesta]));
    c.appendChild(el('p', 'fuente', TXT.temaAyuda));
    var lista = el('div', 'tema-lista'), primera = null;
    opcionesTema(d).forEach(function (t) {
      var b = el('button', 'opcion-tema', L(t)); b.type = 'button'; if (!primera) { primera = b; }
      b.addEventListener('click', function () { estado[i].tema = { elegido: t.id, ok: d.temas.indexOf(t.id) >= 0 }; abrirRevelacion(i); });
      lista.appendChild(b);
    });
    c.appendChild(lista); r.appendChild(c);
    r.onclose = function () { alCerrar(i); };
    if (!r.open) { r.showModal(); } primera.focus({ preventScroll: true });
  }

  function tag(clase, texto) { return el('span', 'tag ' + clase, texto); }
  function fila(que, t) { var f = el('div', 'fila-tag'); f.appendChild(el('span', 'que', que)); f.appendChild(t); return f; }

  function abrirRevelacion(i) {
    var d = cola[i], e = estado[i]; if (!e) { return; }
    var r = $('dlg'); r.textContent = '';
    var c = el('div', 'rev-contenido');
    c.appendChild(cabeceraCancion(d));
    c.appendChild(el('p', 'resultado ' + (e.ok ? 'ok' : 'mal'), e.ok ? TXT.correcto : TXT.matiz));   // dentro de la ficha, como en los demás casos (Mireia, 22-11-2026)
    var etiquetas = el('div', 'etiquetas');
    etiquetas.appendChild(fila(TXT.queMensaje, tag('t-' + d.respuesta, TXT.mensaje[d.respuesta])));
    if (d.cancionConPalabrotas === true || d.cancionConPalabrotas === false) { etiquetas.appendChild(fila(TXT.queLenguaje, tag('t-neutro', TXT.lenguaje[d.cancionConPalabrotas ? 'explicito' : 'limpio']))); } // se refiere a la canción completa; si no se sabe, no se muestra
    if (e.tema) { etiquetas.appendChild(fila(TXT.queTema, tag(e.tema.ok ? 't-apoya' : 't-neutro', (e.tema.ok ? '✓ ' : '') + nombreTema(d.respuesta, e.tema.elegido)))); }
    c.appendChild(etiquetas);
    if (e.tema && !e.tema.ok) { c.appendChild(el('p', 'fuente', TXT.temasValidos + d.temas.map(function (t) { return nombreTema(d.respuesta, t); }).join(' · '))); }
    if (d.cancionConPalabrotas === true) { c.appendChild(el('p', 'recuerda', TXT.recuerda)); }
    c.appendChild(el('p', 'que-frag', TXT.fragmentoTit)); c.appendChild(el('blockquote', 'fragmento-card', ver(d)));   // la letra, justo delante de su explicación
    c.appendChild(el('p', 'explica', L(d.explicacion)));
    var acc = el('div', 'acciones');
    var seg = el('button', 'btn primario', TXT.seguir); seg.type = 'button'; seg.addEventListener('click', function () { r.close(); });
    acc.appendChild(seg);
    if (estado.every(Boolean)) { var res = el('button', 'btn', TXT.verResumen); res.type = 'button'; res.addEventListener('click', function () { r.close(); terminar(); }); acc.appendChild(res); }
    c.appendChild(acc); r.appendChild(c);
    r.onclose = function () { alCerrar(i); };
    if (!r.open) { r.showModal(); } seg.focus({ preventScroll: true });
  }

  function terminar() {
    var a = estado.filter(function (e) { return e && e.ok; }).length;
    $('hFinal').textContent = TXT.final; var conTema = estado.filter(function (e) { return e && e.tema; }), tOk = conTema.filter(function (e) { return e.tema.ok; }).length;
    $('puntos').textContent = TXT.aciertos(a, cola.length) + (conTema.length ? ' · ' + TXT.aciertosTemas(tOk, conTema.length) : '');
    var c = $('cajaFinal'); c.textContent = ''; c.appendChild(el('p', '', TXT.finalMensaje));
    $('btnOtra').textContent = TXT.otra; pantalla('pFinal');
    if (window.FeministLogros) { window.FeministLogros.marcar('vinilos', { origen: $('puntos') }); }   // logros: actividad hecha (avanza la neurona)
  }

  /* ---------- Carga de datos ---------- */
  fetch('/data/vinilos.json').then(function (r) { return r.json(); }).then(function (j) { todos = j.discos || []; TEMAS = j.temas || {}; mostrarAviso(); preguntarMusica(); })
    .catch(function () { var e = $('msgError'); e.textContent = tt('errorCarga'); e.hidden = false; });
})();
