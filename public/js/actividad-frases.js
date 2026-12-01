/* Actividad «¿Quién dijo qué?» (de design-ejemplos/actividad-frases-boceto.html).
   Mecánica: una frase y tres mujeres (foto, nombre y años); se toca la que la dijo. La partida usa TODAS las frases, en rondas de 7.
   Datos en /data/frases.json (frases elegidas por Mireia; fuentes en la página de referencias).
   El idioma (window.IDIOMA) y los textos (window.TXT) los pone la página (src/pages/[lang]/actividades/frases.astro). */
(function () {
  'use strict';
  var LANG = window.IDIOMA || 'es', T = window.TXT || {}, POR_RONDA = 7;
  /* Texto de interfaz con huecos: t('aciertos', { n: 3 }) → «Aciertos: 3» */
  function t(clave, datos) {
    var s = T[clave]; if (s === undefined) { return clave; }
    Object.keys(datos || {}).forEach(function (k) { s = s.replace('{' + k + '}', datos[k]); });
    return s;
  }
  function $(id) { return document.getElementById(id); }
  function el(tg, c, x) { var e = document.createElement(tg); if (c) { e.className = c; } if (x !== undefined) { e.textContent = x; } return e; }
  /* Si falta la traducción (marcador pendiente) se usa el castellano */
  function L(o) { return window.elegirIdioma(o); }   // idioma de la página, sus respaldos o el castellano (TextosScripts.astro)
  function barajar(a) { var r = a.slice(), i, j, x; for (i = r.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); x = r[i]; r[i] = r[j]; r[j] = x; } return r; }
  function pintarAnios(a) { return '(' + a + ')'; }

  var datos = null, mujeres = {}, partida = [], ri = 0, pos = 0, puntos = 0, puntosRonda = 0, historial = [], total = 0;

  /* Reparte TODAS las frases en rondas de 7. Las mujeres con varias frases se separan en rondas distintas (si se puede),
     para que no se repita la misma mujer dentro de una ronda. Dentro de cada ronda el orden es al azar. */
  function armarPartida() {
    var porMujer = {}, grupos, lista = [], nr = Math.ceil(datos.frases.length / POR_RONDA), rondas = [], i;
    datos.frases.forEach(function (f) { (porMujer[f.mujer] = porMujer[f.mujer] || []).push(f); });
    grupos = barajar(Object.keys(porMujer).map(function (k) { return barajar(porMujer[k]); })).sort(function (a, b) { return b.length - a.length; });   // primero las que tienen más frases
    grupos.forEach(function (g) { lista = lista.concat(g); });
    for (i = 0; i < nr; i++) { rondas.push([]); }
    lista.forEach(function (f) {
      var libres = rondas.filter(function (r) { return r.length < POR_RONDA; });
      var sin = libres.filter(function (r) { return !r.some(function (x) { return x.mujer === f.mujer; }); });
      var cand = (sin.length ? sin : libres).slice().sort(function (a, b) { return a.length - b.length; });
      cand[0].push(f);
    });
    return rondas.map(function (r) {
      return barajar(r).map(function (f) {
        var otras = barajar(datos.mujeres.filter(function (m) { return m.id !== f.mujer; })).slice(0, 2);
        return { frase: f, opciones: barajar([mujeres[f.mujer]].concat(otras)) };
      });
    });
  }
  function mostrar(id) { ['pIntro', 'pJuego', 'pRonda', 'pFinal'].forEach(function (p) { $(p).hidden = p !== id; }); window.scrollTo(0, 0); }
  function empezar() { partida = armarPartida(); total = partida.reduce(function (n, r) { return n + r.length; }, 0); ri = 0; pos = 0; puntos = 0; puntosRonda = 0; historial = []; mostrar('pJuego'); ronda(); }

  function ronda() {
    var r = partida[ri][pos], ul = $('opciones');
    $('mRonda').textContent = partida.length > 1 ? t('rondaFrase', { r: ri + 1, tr: partida.length, n: pos + 1, t: partida[ri].length }) : t('soloFrase', { n: pos + 1, t: partida[ri].length });
    $('mPuntos').textContent = t('aciertos', { n: puntos });
    $('barraProg').style.width = (pos / partida[ri].length * 100) + '%';
    $('fTexto').textContent = L(r.frase.texto);
    $('resultado').hidden = true; $('resultado').textContent = ''; ul.textContent = '';
    r.opciones.forEach(function (m) {
      var li = el('li'), b = el('button', 'op'); b.type = 'button'; b.dataset.id = m.id;
      var img = el('img'); img.src = '/' + m.foto.replace(/^\//, ''); img.alt = t('alt', { nombre: m.nombre }); img.loading = 'lazy'; img.draggable = false;
      var tx = el('span', 'texto'); tx.appendChild(el('strong', '', m.nombre)); tx.appendChild(el('small', '', pintarAnios(m.anios)));
      b.appendChild(img); b.appendChild(tx); b.appendChild(el('span', 'marca')); b.addEventListener('click', function () { responder(m.id); });
      li.appendChild(b); ul.appendChild(li);
    });
  }

  function responder(id) {
    var r = partida[ri][pos], ok = id === r.frase.mujer, m = mujeres[r.frase.mujer], caja = $('resultado');
    if (ok) { puntos++; puntosRonda++; $('mPuntos').textContent = t('aciertos', { n: puntos }); }
    historial.push({ frase: r.frase, ok: ok });
    Array.prototype.forEach.call($('opciones').querySelectorAll('.op'), function (b) {
      b.disabled = true;
      if (b.dataset.id === r.frase.mujer) { b.classList.add('correcta'); b.querySelector('.marca').textContent = '✓'; }
      else if (b.dataset.id === id) { b.classList.add('fallo'); b.querySelector('.marca').textContent = '✗'; }
      else { b.classList.add('atenuada'); }
    });
    caja.textContent = ''; caja.className = 'resultado ' + (ok ? 'bien' : 'mal');
    caja.appendChild(el('p', 'veredicto', ok ? t('acierto') : t('fallo')));
    caja.appendChild(el('p', 'nombre', t('fue', { nombre: m.nombre, anios: m.anios })));
    caja.appendChild(el('p', '', L(m.quien)));
    if (r.frase.nota) { caja.appendChild(el('p', '', L(r.frase.nota))); }
    if (r.frase.estado === 'atribuida') { caja.appendChild(el('p', 'atribuida', t('atribuida', { nombre: m.nombre }))); }
    var finRonda = pos === partida[ri].length - 1, ultimaRonda = ri === partida.length - 1;
    var sig = el('button', 'btn primario', !finRonda ? t('siguiente') : ultimaRonda ? t('verFinal') : t('verRonda')); sig.type = 'button';
    sig.addEventListener('click', function () { if (!finRonda) { pos++; ronda(); window.scrollTo(0, 0); } else if (ultimaRonda) { final(); } else { finDeRonda(); } });
    caja.appendChild(sig); caja.hidden = false;
    $('barraProg').style.width = ((pos + 1) / partida[ri].length * 100) + '%';
    caja.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    sig.focus({ preventScroll: true });
  }

  /* Pantalla entre rondas: cuántas has acertado en esta y cómo vas en total */
  function finDeRonda() {
    $('hRonda').textContent = t('finRonda', { r: ri + 1 }); $('rPuntos').textContent = t('puntos', { n: puntosRonda, t: partida[ri].length });
    var hechas = 0, k; for (k = 0; k <= ri; k++) { hechas += partida[k].length; }
    $('rTotal').textContent = t('totalLlevas', { n: puntos, t: hechas });
    $('btnSeguir').textContent = t('seguir', { r: ri + 2 }); mostrar('pRonda');
  }
  function siguienteRonda() { ri++; pos = 0; puntosRonda = 0; mostrar('pJuego'); ronda(); }
  function final() {
    var tt = total, i = puntos / tt < .5 ? 0 : puntos / tt < .85 ? 1 : 2, ul = $('repaso');
    $('fPuntos').textContent = t('puntos', { n: puntos, t: tt }); $('fMensaje').textContent = t('mensaje' + i); ul.textContent = '';
    historial.forEach(function (h) {
      var li = el('li'); li.appendChild(el('span', 'ico ' + (h.ok ? 'si' : 'no'), h.ok ? '✓' : '✗'));
      li.appendChild(el('span', '', '«' + L(h.frase.texto) + '» — ' + mujeres[h.frase.mujer].nombre)); ul.appendChild(li);
    });
    mostrar('pFinal');
    if (window.FeministLogros) { window.FeministLogros.marcar('frases', { origen: $('fPuntos') }); }   // logros: actividad hecha (avanza la neurona)
  }

  $('btnSeguir').addEventListener('click', siguienteRonda); $('btnEmpezar').addEventListener('click', empezar); $('btnOtra').addEventListener('click', empezar);
  fetch('/data/frases.json').then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); }).then(function (d) {
    datos = d; d.mujeres.forEach(function (m) { mujeres[m.id] = m; });
    var nr = Math.ceil(d.frases.length / POR_RONDA);
    $('introTxt').appendChild(el('p', '', t(nr === 1 ? 'rondasInfo1' : 'rondasInfoN', { n: nr, por: POR_RONDA })));
    $('btnEmpezar').textContent = t('empezar'); $('btnEmpezar').disabled = false;
  }).catch(function () { $('btnEmpezar').hidden = true; var e = $('msgError'); e.textContent = t('errorCarga'); e.hidden = false; });
})();
