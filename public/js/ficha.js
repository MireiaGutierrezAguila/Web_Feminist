/* Ficha de la mujer abierta en su sitio, dentro de la fila (carrusel).
   Necesita js/comun.js (objeto F) y css/ficha.css. Los textos de las fichas vienen de data/mujeres.json
   y NO se modifican; los objetos relacionados vienen de data/objetos.json. */
(function () {
  var F = window.F;
  var RUTA_J = '/images/juego/';
  // Nombres de las redes sociales (son marcas: no se traducen). Los iconos están en /img/redes/ (Simple Icons, CC0)
  var NOMBRE_RED = { instagram: 'Instagram', tiktok: 'TikTok', x: 'X (Twitter)', youtube: 'YouTube', facebook: 'Facebook', bluesky: 'Bluesky', threads: 'Threads', vimeo: 'Vimeo' };
  // Los textos de interfaz salen de src/i18n/ (sección «scripts») a través de F.t(), definido en comun.js
  var objetos = {};
  var abierta = null;

  F.cargarObjetos = function () {
    return fetch('/data/objetos.json').then(function (r) { return r.json(); })
      .then(function (o) { objetos = o.objetos || {}; })
      .catch(function () { objetos = {}; }); // sin archivo, las fichas se ven sin objeto
  };

  // Fotos e imágenes históricas con su autor y licencia (data/fotos.json). Se muestran en el dorso de la tarjeta;
  // el crédito completo, con enlaces, va en la ficha (en el dorso no puede haber enlaces: toda la tarjeta es un botón)
  var fotos = {}, sinImagen = {};
  F.cargarFotos = function () {
    return fetch('/data/fotos.json').then(function (r) { return r.json(); })
      .then(function (o) { fotos = o.fotos || {}; sinImagen = o.sinImagen || {}; })
      .catch(function () { fotos = {}; sinImagen = {}; }); // sin archivo, el dorso se queda con el aviso de «foto pendiente»
  };
  F.foto = function (slug) { return fotos[slug] || null; };
  // Texto del dorso de las mujeres de las que no hay imagen utilizable (ni retrato fiable ni licencia libre)
  F.sinImagen = function (slug) { return sinImagen[slug] || null; };

  // Fuentes de cada ficha (data/fuentes-fichas.json), con enlaces
  var fuentesFicha = {};
  F.cargarFuentes = function () {
    return fetch('/data/fuentes-fichas.json').then(function (r) { return r.json(); })
      .then(function (o) { fuentesFicha = o.fichas || {}; })
      .catch(function () { fuentesFicha = {}; }); // sin archivo, las fichas conservan el texto de «fuente pendiente»
  };

  function enlace(texto, url) {
    var a = F.el('a', '', texto); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    return a;
  }

  // Pista para girar las cartas: una mano «toca» la espiral de la primera carta visible hasta que alguien gira una carta
  // por primera vez (se recuerda en el navegador; si no hay almacenamiento, la pista vuelve a salir al recargar)
  var MANO = '<svg viewBox="0 0 40 52" aria-hidden="true" focusable="false"><path d="M16 3.5c-2.2 0-4 1.8-4 4V28l-3.2-3.4c-1.6-1.7-4.3-1.7-5.8 0-1.4 1.5-1.4 3.8 0 5.3l11.2 12.4c2.4 2.7 5.6 3.8 8.8 3.8h6.4c5.5 0 10-4.5 10-10V25.500c0-2.2-1.8-4-4-4-.9 0-1.700.3-2.400.8-.8-1.100-2.100-1.800-3.500-1.800-1 0-1.900.3-2.600.8-.8-1.100-2.100-1.800-3.500-1.800H20V7.500c0-2.200-1.800-4-4-4z" fill="#F0D58A" stroke="#3a2a00" stroke-width="2" stroke-linejoin="round"/></svg>';
  F.manoSvg = MANO; // la portada también la usa en la mano que sale al pasar el ratón por cualquier carta

  F.pistaGiro = function (car) {
    var visto = false;
    try { visto = localStorage.getItem('pistaGiro') === '1'; } catch (e) { /* sin almacenamiento */ }
    if (visto || !('IntersectionObserver' in window)) { return; }
    var puesta = []; // elementos de la pista, para quitarlos al girar una carta

    function quitar() {
      puesta.forEach(function (n) { n.remove(); });
      puesta = [];
      try { localStorage.setItem('pistaGiro', '1'); } catch (e) { /* idem */ }
      car.removeEventListener('click', alGirar);
    }
    function alGirar(e) { if (e.target.closest('.giro')) { quitar(); } }

    function poner() {
      var r = car.getBoundingClientRect();
      var tarjetas = Array.prototype.slice.call(car.querySelectorAll('.tarjeta'));
      // La primera tarjeta que se ve entera dentro de la fila (la fila se desplaza en horizontal)
      var li = tarjetas.filter(function (t) { var b = t.getBoundingClientRect(); return b.left >= r.left - 2 && b.right <= r.right + 2; })[0] || tarjetas[0];
      var arco = li && li.querySelector('.cara.frente .arco');
      if (!arco) { return; }
      var onda = F.el('span', 'onda-pista'); onda.setAttribute('aria-hidden', 'true');
      var mano = F.el('span', 'mano-pista'); mano.setAttribute('aria-hidden', 'true');
      mano.innerHTML = MANO; // constante del propio código, sin datos externos
      arco.appendChild(onda); arco.appendChild(mano);
      puesta = [onda, mano];
      car.addEventListener('click', alGirar);
    }

    var obs = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting && !puesta.length) { poner(); obs.disconnect(); }
    }, { threshold: 0.6 });
    obs.observe(car);
  };

  // Reduce la letra del nombre hasta que cabe en una línea; si aun así no cabe, lo parte en dos con un mínimo legible
  function ajustarTexto(n) {
    var t = 2.1; n.style.whiteSpace = 'nowrap'; n.style.fontSize = t + 'rem';
    while (n.scrollWidth > n.clientWidth + 1 && t > 0.95) { t -= 0.05; n.style.fontSize = t + 'rem'; }
    if (n.scrollWidth > n.clientWidth + 1) {
      n.style.whiteSpace = 'normal';
      while ((n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 1) && t > 0.75) { t -= 0.05; n.style.fontSize = t + 'rem'; }
    }
  }

  function construir(m, li) {
    var f = F.el('section', 'fa-ficha' + (m.hoy ? ' tema-hoy' : ''));   // las mujeres de hoy llevan la ficha en color ciruela (css/ficha.css)
    f.id = 'ficha-' + m.slug;
    f.setAttribute('aria-label', F.t('fichaDe', m.nombre));

    var x = F.el('button', 'fa-cerrar'); x.type = 'button'; x.setAttribute('aria-label', F.t('cerrarFicha'));
    x.addEventListener('click', function () { F.cerrarFicha(li, true); });
    f.appendChild(x);

    var cab = F.el('div', 'fa-cab');
    var ob = objetos[m.slug];
    if (ob) { cab.appendChild(F.imagen(F.RUTA + m.slug + '/' + ob.imagen, F.dato(ob.alt), 'fa-objeto' + (ob.grande ? ' grande' : ''))); }   // «grande»: objetos estrechos que se verían pequeños
    var cartel = F.el('div', 'fa-cartel');
    var h = F.el('h3', '', m.nombre); h.tabIndex = -1;
    cartel.appendChild(h); cab.appendChild(cartel); f.appendChild(cab);
    li._ajustarNombre = function () { ajustarTexto(h); };
    li._tituloFicha = h;

    var cont = F.el('div', 'fa-cont');
    var fig = F.el('figure', 'fa-retrato'), marco = F.el('div', 'fa-marco'), fondo = F.el('div', 'fa-fondo');
    fondo.appendChild(F.imagen(F.RUTA + m.slug + '/completa.webp', F.t('dibujoDe', m.nombre)));
    marco.appendChild(fondo); marco.appendChild(F.imagen(RUTA_J + 'marcos/marco-retrato.webp', '', 'fa-borde'));
    fig.appendChild(marco);
    var real = F.foto(m.slug);
    if (real) { // con imagen real: el retrato pasa a ser un botón que gira (js/retrato-gira.js)
      var giro = F.el('button', 'fa-giro'); giro.type = 'button';
      giro.setAttribute('aria-pressed', 'false'); giro.setAttribute('aria-label', F.t('girarRetrato', m.nombre));
      var gin = F.el('span', 'fa-giro-in'), delante = F.el('span', 'fa-cara'), detras = F.el('span', 'fa-cara fa-cara-foto');
      while (marco.firstChild) { delante.appendChild(marco.firstChild); }
      detras.appendChild(F.imagen(F.RUTA + m.slug + '/' + real.archivo, F.dato(real.alt), 'fa-foto-real'));
      detras.appendChild(F.imagen(RUTA_J + 'marcos/marco-retrato.webp', '', 'fa-borde'));
      gin.appendChild(delante); gin.appendChild(detras); giro.appendChild(gin); marco.appendChild(giro);
      fig.appendChild(F.el('p', 'fa-giro-pista', F.t('pistaRetrato')));
      window.retratoGira(giro);
    }
    var cap = F.el('figcaption');
    cap.appendChild(F.el('div', 'fa-datos', m.profesionLugar)); cap.appendChild(F.el('div', 'fa-fechas', m.cabecera));
    fig.appendChild(cap); cont.appendChild(fig);

    var der = F.el('div', 'fa-texto');
    der.appendChild(F.el('p', 'fa-perg', m.logro));
    var q = F.el('div', 'fa-quien');
    q.appendChild(F.el('h4', '', F.t(m.hoy ? 'quienEs' : 'quienFue', m.nombre)));   // mujeres de hoy: «¿Quién es…?» // el dato quienTitulo está incompleto («¿Quién fue ?»); no se modifica
    q.appendChild(F.el('p', '', m.quien)); der.appendChild(q);
    var fu = F.el('p', 'fa-fuentes'); fu.appendChild(F.el('strong', '', F.t('fuentes')));
    var lista = fuentesFicha[m.slug]; // data/fuentes-fichas.json; sin ellas se muestra el texto de mujeres.json
    if (m.hoy && lista && lista.fuentes && lista.fuentes.length > 2) {
      // Muchas fuentes (mujeres de hoy): solo una frase con enlace a la página de fuentes, ya filtrada por su nombre
      fu.appendChild(enlace(F.t('fuentesTodas'), '/' + F.lang + '/fuentes/?tipo=ficha&q=' + encodeURIComponent(m.nombre)));
    } else if (lista && lista.fuentes && lista.fuentes.length) {
      lista.fuentes.forEach(function (s, i) {
        if (i) { fu.appendChild(document.createTextNode(' · ')); }
        if (s.url) { fu.appendChild(enlace(s.nombre, s.url)); } else { fu.appendChild(document.createTextNode(s.nombre)); }
      });
      if (lista.provisional) { fu.appendChild(F.el('span', 'fa-prov', ' ' + F.t('provisional'))); }
    } else {
      fu.appendChild(F.el('span', /PENDIENTE/.test(m.fuentes) ? 'fa-pend' : '', m.fuentes));
    }
    // Fuentes y crédito de la imagen van abajo, a todo el ancho de la ficha y con letra más pequeña (decisión de Mireia, 28-11-2026),
    // para que la ficha no se alargue tanto
    var pie = F.el('div', 'fa-pie');
    pie.appendChild(fu);
    var ft = F.foto(m.slug);
    if (ft) { // crédito completo de la imagen del dorso, con enlaces al origen y a la licencia
      var cr = F.el('p', 'fa-credito'); cr.appendChild(F.el('strong', '', F.t('imagenDorso')));
      cr.appendChild(document.createTextNode(F.dato(ft.credito) + ' '));
      cr.appendChild(enlace(F.t('origen'), ft.fuenteUrl)); cr.appendChild(document.createTextNode(' · '));
      cr.appendChild(enlace(F.t('licencia'), ft.licenciaUrl)); pie.appendChild(cr);
    }
    // Botón «Compartir»: comparte la página propia de esta mujer en el idioma actual (js/compartir.js)
    if (window.botonCompartir) {
      var url = location.origin + '/' + F.lang + '/mujeres/' + m.slug + '/';
      der.appendChild(window.botonCompartir(url, m.nombre + ' · Feminist', m.nombre));
    }
    // Redes sociales oficiales (solo mujeres de hoy, idea de Mireia 29-11-2026): enlaces normales, sin incrustar nada,
    // para que no se cargue ningún rastreo de las redes hasta que alguien los toque. Se abren en una pestaña nueva.
    if (m.redes && m.redes.length) {
      var rs = F.el('div', 'fa-redes');
      rs.appendChild(F.el('p', 'fa-redes-tit', F.t('susRedes')));
      var ul = F.el('ul', 'fa-redes-lista');
      m.redes.forEach(function (r) {
        var nombreRed = NOMBRE_RED[r.red] || r.red;
        var a = F.el('a', 'fa-red');
        a.href = r.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.setAttribute('aria-label', F.t('redDe', m.nombre).replace('{red}', nombreRed));
        a.title = nombreRed;
        var ic = F.el('span', 'fa-red-icono'); ic.style.setProperty('--icono', 'url(/img/redes/' + r.red + '.svg)');
        ic.setAttribute('aria-hidden', 'true');
        a.appendChild(ic);
        var li2 = F.el('li'); li2.appendChild(a); ul.appendChild(li2);
      });
      rs.appendChild(ul);
      rs.appendChild(F.el('p', 'fa-redes-aviso', F.t('salirWeb')));
      der.appendChild(rs);
    }
    der.appendChild(F.imagen(RUTA_J + 'adornos/separador-rayas.webp', '', 'fa-rayas'));
    cont.appendChild(der); f.appendChild(cont); f.appendChild(pie);
    li.appendChild(f);
    return f;
  }

  // Altura de la página justo antes de abrir la primera ficha: al cerrarla se vuelve a ella, para que la fila no «salte» a otra sección
  var yAntes = null;

  // Cierra la ficha abierta de una tarjeta (y devuelve el foco al botón «Ver ficha» si se pide).
  // sinScroll: se usa al pasar de una ficha a otra, para no mover la página entre medias
  F.cerrarFicha = function (li, devolverFoco, sinScroll) {
    li.classList.remove('abierta');
    var b = li.querySelector('.ver-ficha');
    if (b) { b.setAttribute('aria-expanded', 'false'); if (devolverFoco) { b.focus({ preventScroll: true }); } }
    if (abierta === li) { abierta = null; }
    // Al cerrarse, la página se acorta de golpe: se recupera la altura de antes de abrir
    if (!sinScroll && yAntes !== null) { window.scrollTo({ top: yAntes, behavior: 'auto' }); yAntes = null; }
  };

  // Abre la ficha dentro de la propia fila, ensanchando la tarjeta; solo hay una abierta a la vez
  F.abrirFicha = function (li, m) {
    if (abierta === null) { yAntes = window.scrollY; }
    if (abierta && abierta !== li) { F.cerrarFicha(abierta, false, true); }
    if (!li._ficha) { li._ficha = construir(m, li); }
    li.classList.add('abierta');
    var b = li.querySelector('.ver-ficha');
    if (b) { b.setAttribute('aria-expanded', 'true'); }
    abierta = li;
    // El nombre se ajusta cuando la ficha ya tiene su ancho final (tras la animación)
    setTimeout(function () { li._ajustarNombre(); }, F.reduce ? 0 : 650);
    li._tituloFicha.focus({ preventScroll: true });
    // La ficha queda centrada en la pantalla (si es más alta que la pantalla, se alinea arriba para no cortar la cabecera)
    setTimeout(function () {
      var alta = li.getBoundingClientRect().height > window.innerHeight;
      li.scrollIntoView({ behavior: F.reduce ? 'auto' : 'smooth', inline: 'center', block: alta ? 'start' : 'center' });
    }, F.reduce ? 0 : 420);
  };

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && abierta) { F.cerrarFicha(abierta, true); }
  });
})();
