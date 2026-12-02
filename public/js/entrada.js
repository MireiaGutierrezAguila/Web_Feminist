/* Entrada de la portada: misma lógica que la del portfolio de Mireia.
   - Se carga en el <head>, sin defer, para tapar la página desde el primer fotograma.
   - Sale al cargar o recargar la portada. No sale al volver atrás, al llegar a una sección (#...), al venir de otra
     página de la web (logo «Feminist», cambio de idioma) ni con «reducir movimiento».
   - Se salta con una tecla, un clic, un toque o la rueda. Pase lo que pase, a los 15 s se quita: nunca bloquea la web. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  var nav = performance.getEntriesByType('navigation')[0];
  var tipo = nav ? nav.type : 'navigate';
  var interna = false;
  try { interna = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) { /* sin referencia */ }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || tipo === 'back_forward' ||
      (tipo !== 'reload' && (location.hash || interna))) { return; }

  var BRILLO = 5000, SALIDA = 7600, SEGURIDAD = 15000;
  var EVENTOS = ['keydown', 'pointerdown', 'wheel', 'touchstart'];
  var caja = null, saliendo = false, terminado = false, esperas = [], inertes = [];
  raiz.classList.add('entrada-activa');

  function terminar() {
    if (terminado) { return; }
    terminado = true;
    esperas.forEach(clearTimeout);
    EVENTOS.forEach(function (e) { window.removeEventListener(e, saltar, true); });
    raiz.classList.remove('entrada-activa');
    inertes.forEach(function (n) { n.inert = false; });
    if (caja) { caja.remove(); }
  }
  function salir(rapido) {
    if (!caja) { return terminar(); }
    if (saliendo) { return; }
    saliendo = true;
    if (rapido) { caja.classList.add('en-rapida'); }
    caja.classList.add('en-saliendo');
    raiz.classList.remove('entrada-activa');
    inertes.forEach(function (n) { n.inert = false; });
    esperas.push(setTimeout(terminar, rapido ? 350 : 900));
  }
  function saltar(e) {
    if (e.type === 'keydown' && /^( |Arrow|Page|Home|End)/.test(e.key)) { e.preventDefault(); }   // que no desplace además la página
    salir(true);
  }
  EVENTOS.forEach(function (e) { window.addEventListener(e, saltar, { capture: true, passive: e !== 'keydown' }); });
  esperas.push(setTimeout(terminar, SEGURIDAD));

  /* Reparte las palabras y los ✦ por el círculo, con el mismo hueco entre todos */
  function repartir() {
    var largo = document.getElementById('entradaCamino').getTotalLength();
    var textos = caja.querySelectorAll('.en-texto text');
    var n = textos.length / 2, orden = [];
    for (var i = 0; i < n; i++) { orden.push(textos[i], textos[n + i]); }   // palabra, ✦, palabra, ✦…
    var anchos = orden.map(function (t) { return t.firstElementChild.getComputedTextLength(); });
    var hueco = Math.max(0, (largo - anchos.reduce(function (a, b) { return a + b; }, 0)) / orden.length);
    var pos = hueco / 2;
    orden.forEach(function (t, k) {
      t.firstElementChild.setAttribute('startOffset', pos);
      t.style.setProperty('--n', k / 2);
      pos += anchos[k] + hueco;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (terminado) { return; }
    caja = document.getElementById('entrada');
    if (!caja) { return terminar(); }
    inertes = Array.prototype.filter.call(document.body.children, function (n) { return n !== caja && n.tagName !== 'SCRIPT'; });
    inertes.forEach(function (n) { n.inert = true; });
    var letra = document.fonts ? document.fonts.load('62px "Atkinson Hyperlegible Next"').catch(function () {}) : Promise.resolve();
    var chica = caja.querySelector('.en-chica');
    chica.loading = 'eager';   // solo se descarga si la entrada va a verse
    var imagen = chica.decode ? chica.decode().catch(function () {}) : Promise.resolve();
    var espera = function (p) { return Promise.race([p, new Promise(function (r) { setTimeout(r, 1500); })]); };
    Promise.all([espera(imagen), espera(letra)]).then(function () {
      if (terminado || saliendo) { return; }
      repartir();
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        if (terminado || saliendo) { return; }
        caja.classList.add('en-dibujando');
        esperas.push(setTimeout(function () { caja.classList.add('en-brillo'); }, BRILLO));
        esperas.push(setTimeout(function () { salir(false); }, SALIDA));
      }); });
    }).catch(terminar);
  });
})();
