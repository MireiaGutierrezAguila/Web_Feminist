/* Actividad «Adivina el porcentaje» (copiada de design-ejemplos/actividad-porcentajes-boceto.html para Astro).
   Cambios respecto al boceto: textos desde src/i18n/ (window.TXT), datos en el idioma de la página (L()), números con el formato
   del idioma, rutas desde la raíz; el título, el pie con las referencias y las espirales de fondo los pone la página.
   Datos reales de las infografías «Mujeres en cifras» (Instituto de las Mujeres) en /data/porcentajes.json. */
(function () {
  /* Idioma y textos: los pone la página (src/pages/[lang]/actividades/porcentajes.astro) en window.IDIOMA y window.TXT
     (sección «actividadPorcentajes» de src/i18n/). Aquí se envuelven en funciones con la misma forma que tenían en el boceto. */
  var LANG = window.IDIOMA || 'es', T0 = window.TXT || {};
  function tt(clave, datos) { var s = T0[clave]; if (s === undefined) { return clave; } Object.keys(datos || {}).forEach(function (k) { s = s.split('{' + k + '}').join(datos[k]); }); return s; }
  function mecTxt(k) { return { nombre: tt('mec_' + k), desc: tt('mec_' + k + '_desc'), ico: { contador: '⏱️', aguja: '🧭', pintar: '👥', caraacara: '🃏' }[k] }; }
  var TXT = {
    gancho: tt('gancho'), intro: [tt('intro1'), tt('intro2'), tt('intro3')], empezar: tt('empezar'),
    ronda: function (a, b) { return tt('ronda', { a: a, b: b }); },
    puntos: function (p) { return tt('puntos', { p: p }); },
    tocaRuleta: tt('tocaRuleta'), girando: tt('girando'), teToca: tt('teToca'),
    siguiente: tt('siguiente'), verFinal: tt('verFinal'),
    tuRespuesta: function (t) { return tt('tuRespuesta', { t: t }); },
    cercaDe: function (n) { return n === 0 ? tt('exacto') : tt('aPuntos', { n: fmtN(n) }); },
    veredictos: { clavado: tt('clavado'), casi: tt('casi'), cerca: tt('cerca'), lejos: tt('lejos') },
    acierto: tt('acierto'), fallo: tt('fallo'), sorpresa: tt('sorpresa'), eraAsi: function (t) { return tt('eraAsi', { t: t }); },
    anioDatos: function (a) { return tt('anioDatos', { a: a }); },
    mecanicas: { contador: mecTxt('contador'), aguja: mecTxt('aguja'), pintar: mecTxt('pintar'), caraacara: mecTxt('caraacara') },
    tuRespuestaRotulo: tt('tuRespuestaRotulo'), efectosOn: tt('efectosOn'), efectosOff: tt('efectosOff'), jugar: tt('jugar'), parar: tt('parar'), acelerar: tt('acelerar'), frenar: tt('frenar'), fijar: tt('fijar'), comprobar: tt('comprobar'), borrar: tt('borrar'),
    pintados: function (n, de) { return tt('pintados', { n: n, de: de }); },
    pintaAyuda: function (de) { return tt('pintaAyuda', { de: de }); },
    nDe: function (n, de) { return tt('nDe', { n: n, de: de }); },
    carta: tt('carta'),
    finMsgs: [tt('finMsg1'), tt('finMsg2'), tt('finMsg3')]
  };
  /* Las unidades de los datos están escritas en castellano («años», «€»…): aquí se traducen para mostrarlas */
  function uniTxt(u) { return u === 'años' ? tt('uniAnios') : u === 'puntos porcentuales al año' ? tt('uniPpAnio') : u; }
  /* Las imágenes de los datos están escritas sin la barra inicial («img/opt/…»): se sirven desde la raíz */
  function ruta(p) { return p ? '/' + String(p).replace(/^\//, '') : p; }
  var TAM = { datos: 7, parejas: 3 };
  var CLAVES = ['contador', 'aguja', 'pintar', 'caraacara'];
  var ICO_IMG = { contador: '/img/opt/logo-contador.webp', aguja: '/img/opt/logo-cuentakilometros.webp', pintar: '/img/opt/logo-pintar.webp', caraacara: '/img/opt/logo-caraacara.webp' }; // logos ilustrados de Mireia; si falta uno, se usa su emoticono
  function icoHtml(k) { return ICO_IMG[k] ? '<img class="ico-img" src="' + ICO_IMG[k] + '" alt="">' : TXT.mecanicas[k].ico; }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* efectos decorativos (giro de espirales, rebotes, confeti): se pueden parar con el botón; se recuerda en el navegador */
  var sinEfectos = reduce;
  try { var gE = localStorage.getItem('feminist-sin-efectos'); if (gE !== null) sinEfectos = gE === '1'; } catch (e) { /* sin almacenamiento: se usa el valor por defecto */ }
  function pintarEfectos() { document.body.classList.toggle('sin-efectos', sinEfectos); $('btnEfectos').textContent = sinEfectos ? TXT.efectosOff : TXT.efectosOn; $('btnEfectos').setAttribute('aria-pressed', sinEfectos ? 'true' : 'false'); }

  var D = null, seq = [], pos = 0, puntos = 0, usos = {}, parar = null, infoUsadas = {};
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  /* Dato con un campo por idioma ({ es, ca, en }): el del idioma de la página o, si falta o está sin traducir, el castellano */
  function L(o) { if (!o) { return ''; } if (typeof o === 'string') { return o; } return window.elegirIdioma(o) || ''; }   // idioma de la página, sus respaldos o el castellano (TextosScripts.astro)
  function fmtN(v) { return new Intl.NumberFormat(LANG === 'en' ? 'en-GB' : LANG + '-ES', { maximumFractionDigits: 2, useGrouping: 'always' }).format(v); }
  function fmt(v, uni) { if (v == null) return '—'; return fmtN(v) + '\u00A0' + uniTxt(uni); }   // espacio duro: el «%» (o la unidad) nunca queda solo en la línea de abajo (KAN-1 1.7)
  function mezclar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- Textos fijos ---------- */
  pintarEfectos();
  $('btnEfectos').addEventListener('click', function () { sinEfectos = !sinEfectos; try { localStorage.setItem('feminist-sin-efectos', sinEfectos ? '1' : '0'); } catch (e) { /* sin almacenamiento */ } pintarEfectos(); });
  /* (título, subtítulo, «Cómo se juega», botones fijos y pie con las referencias: los pone la página) */
  $('introTxt').appendChild(el('p', '', TXT.gancho));
  TXT.intro.forEach(function (t, i) { var p = el('p', i === 0 ? 'grande' : ''); p.innerHTML = t; $('introTxt').appendChild(p); });
  ['contador', 'aguja', 'pintar', 'caraacara'].forEach(function (k) {
    var m = TXT.mecanicas[k], li = el('li'), ic = el('span', 'ico'); ic.innerHTML = icoHtml(k); li.appendChild(ic); li.appendChild(el('strong', '', m.nombre)); li.appendChild(el('small', '', m.desc)); $('guia').appendChild(li);
  });

  /* ---------- Carga de datos ---------- */
  fetch('/data/porcentajes.json').then(function (r) { return r.json(); }).then(function (j) { D = j; })
    .catch(function () { $('introTxt').appendChild(el('p', '', tt('errorCarga'))); });

  /* ---------- Partida ---------- */
  function armarPartida() {
    var ds = mezclar(D.datos.filter(function (x) { return !x.soloTrasPareja; })).slice(0, TAM.datos), ps = mezclar(D.parejas).slice(0, TAM.parejas), s = [], di = 0, pi = 0;
    while (di < ds.length || pi < ps.length) { // dos datos, una pareja, dos datos…: así el cara a cara no se amontona
      for (var k = 0; k < 2 && di < ds.length; k++) s.push({ tipo: 'dato', it: ds[di++] });
      if (pi < ps.length) {
        var p = ps[pi++]; p.rondas.forEach(function (r, idx) { s.push({ tipo: 'pareja', it: p, ronda: r, idx: idx }); });
        if (p.despues) { // KAN-2 2.12: algunas parejas llevan un dato que debe salir justo después (p. ej. ciberdelincuencia: quién la sufre y quién la comete)
          var sig = D.datos.filter(function (x) { return x.id === p.despues; })[0]; if (sig) s.push({ tipo: 'dato', it: sig });
        }
      }
    }
    return s;
  }
  function elegirMecanica(it) { // ruleta trucada: la que menos ha salido hasta ahora; si empatan, al azar
    var c = it.mecanicas.slice(), min = Math.min.apply(null, c.map(function (m) { return usos[m] || 0; }));
    c = c.filter(function (m) { return (usos[m] || 0) === min; });
    return c[Math.floor(Math.random() * c.length)];
  }
  $('btnEmpezar').addEventListener('click', function () {
    if (!D) return;
    seq = armarPartida(); pos = 0; puntos = 0; usos = { contador: 0, aguja: 0, pintar: 0, caraacara: 0 }; infoUsadas = {};
    $('pIntro').hidden = true; $('pFinal').hidden = true; $('pJuego').hidden = false; turno();
  });
  $('btnOtra').addEventListener('click', function () { $('pFinal').hidden = true; $('pIntro').hidden = false; window.scrollTo(0, 0); });

  function marcador() {
    $('mRonda').textContent = TXT.ronda(pos + 1, seq.length); $('mPuntos').textContent = TXT.puntos(puntos);
    $('barraProg').style.width = (pos / seq.length * 100) + '%';
  }
  function turno() {
    parar && parar(); parar = null;
    var t = seq[pos]; marcador();
    $('tablero').hidden = true; $('resultado').hidden = true; $('escena').textContent = '';
    infoUsadas[t.it.infografia] = true;
    var mec = t.tipo === 'dato' ? elegirMecanica(t.it) : 'caraacara';
    t.mec = mec;
    if (t.tipo === 'pareja' && t.idx > 0) { $('ruletaCaja').hidden = true; mostrarTablero(t); return; } // 2.ª ronda de una pareja: sin ruleta
    $('ruletaCaja').hidden = false; $('ruletaTxt').textContent = TXT.tocaRuleta; $('btnGirar').disabled = false; girando = false;
    $('btnGirar').focus({ preventScroll: true });
    $('ruletaCaja').scrollIntoView({ block: 'center', behavior: reduce || document.body.classList.contains('sin-efectos') ? 'auto' : 'smooth' });   // que se vea entera la ruleta y su texto
  }
  /* ---------- la ruleta ----------
     El disco tiene 8 sectores de 45°; cada mecánica aparece dos veces, en sectores opuestos. Ángulo del CENTRO de cada sector
     contando desde la aguja (arriba) en el sentido del reloj. La mecánica ya viene decidida por la ruleta trucada (elegirMecanica):
     aquí solo se hace girar el disco hasta que pare en uno de sus dos sectores. */
  var SECTORES = { pintar: [0, 180], contador: [45, 225], caraacara: [90, 270], aguja: [135, 315] };
  var disco = $('disco'), aguja = $('aguja'), rot = 0, girando = false, sectorAnterior = null, rafId = 0;
  function sectorBajoAguja() {
    var m = getComputedStyle(disco).transform, ang = 0;
    if (m && m !== 'none') { var v = m.match(/matrix\(([^)]+)\)/); if (v) { var q = v[1].split(','); ang = Math.atan2(parseFloat(q[1]), parseFloat(q[0])) * 180 / Math.PI; } }
    return Math.floor((((360 - ang) % 360 + 360) % 360 + 22.5) % 360 / 45);   // 0..7
  }
  function vigilarAguja() {   // golpecito de la aguja al cambiar de sector
    var n = sectorBajoAguja();
    if (sectorAnterior !== null && n !== sectorAnterior) { aguja.classList.remove('tic'); void aguja.offsetWidth; aguja.classList.add('tic'); }
    sectorAnterior = n;
    if (girando) { rafId = requestAnimationFrame(vigilarAguja); }
  }
  $('btnGirar').addEventListener('click', function () {
    if (girando) { return; }
    var t = seq[pos], mec = t.mec, btn = $('btnGirar'), m = TXT.mecanicas[mec], sinMov = reduce || document.body.classList.contains('sin-efectos');
    girando = true; btn.disabled = true; usos[mec] = (usos[mec] || 0) + 1; $('ruletaTxt').textContent = TXT.girando;
    /* se para en el centro de uno de los dos sectores de la mecánica (±3°): la aguja cae en el hueco entre las dos palabras del nombre */
    var destino = SECTORES[mec][Math.floor(Math.random() * 2)] + (Math.random() * 6 - 3);
    var falta = (((-destino - rot) % 360) + 360) % 360;
    rot += (sinMov ? 0 : 360 * (4 + Math.floor(Math.random() * 3))) + falta;
    var hecho = false;
    function fin() {
      if (hecho) { return; } hecho = true; cancelAnimationFrame(rafId); disco.removeEventListener('transitionend', alFinal); girando = false;
      var tx = $('ruletaTxt'); tx.textContent = TXT.teToca + ' ' + m.nombre; tx.appendChild(el('small', '', m.desc));
      setTimeout(function () { $('ruletaCaja').hidden = true; mostrarTablero(t); }, sinMov ? 500 : 1300);
    }
    function alFinal(e) { if (e.target === disco && e.propertyName === 'transform') { fin(); } }
    if (sinMov) { disco.style.transition = 'none'; disco.style.transform = 'rotate(' + rot + 'deg)'; fin(); return; }
    disco.style.transition = 'transform 5s cubic-bezier(.12, .62, .12, 1)'; disco.style.transform = 'rotate(' + rot + 'deg)';
    sectorAnterior = sectorBajoAguja(); rafId = requestAnimationFrame(vigilarAguja);
    disco.addEventListener('transitionend', alFinal);
    setTimeout(fin, 5300);   // por si el navegador no avisa del final (pestaña oculta…)
  });

  function mostrarTablero(t) {
    var tema = D.temas[t.it.tema], m = TXT.mecanicas[t.mec];
    $('tTema').innerHTML = ''; if (tema.imagen) { var im = el('img', 'tema-img'); im.src = ruta(tema.imagen); im.alt = ''; $('tTema').appendChild(im); } else $('tTema').appendChild(el('span', 'emo', tema.emoji)); $('tTema').appendChild(document.createTextNode(L(tema))); // logo ilustrado del tema; si falta, su emoticono
    $('tMec').innerHTML = icoHtml(t.mec) + ' ' + m.nombre;
    // si el dato es «X de cada 10» y la mecánica mide en %, se usa la pregunta reformulada en porcentaje (preguntaPct)
    $('tPregunta').textContent = L(t.tipo === 'dato' ? ((t.mec !== 'pintar' || pintaEnCien(t.it)) && t.it.preguntaPct ? t.it.preguntaPct : t.it.pregunta) : t.ronda.pregunta);
    $('escena').textContent = ''; $('resultado').hidden = true; $('tablero').className = 'tablero'; $('tablero').hidden = false;
    var esc = $('escena');
    if (t.mec === 'contador') (reduce ? escenaDeslizador : escenaContador)(t, esc);
    else if (t.mec === 'aguja') (reduce ? escenaDeslizador : escenaAguja)(t, esc);
    else if (t.mec === 'pintar') escenaPintar(t, esc);
    else escenaCartas(t, esc);
    $('tablero').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- Resultado ---------- */
  function veredicto(dif) { return dif <= 1 ? ['clavado', 'bien'] : dif <= 5 ? ['casi', 'bien'] : dif <= 15 ? ['cerca', 'cerca'] : ['lejos', 'mal']; }
  function cerrarRonda(ptos, htmlPanel, dif) {
    puntos += ptos; $('mPuntos').textContent = TXT.puntos(puntos);
    var r = $('resultado'); r.textContent = ''; r.appendChild(htmlPanel);
    var ultimo = pos === seq.length - 1, b = el('button', 'btn primario', ultimo ? TXT.verFinal : TXT.siguiente); b.type = 'button';
    b.addEventListener('click', function () { pos++; if (pos >= seq.length) final(); else turno(); });
    r.appendChild(b); r.hidden = false; $('barraProg').style.width = ((pos + 1) / seq.length * 100) + '%';
    $('tablero').classList.add('resuelto'); // la escena se encoge y todo cabe en la misma pantalla
    if (ptos >= 90) confeti(); else if (dif > 25 && !sinEfectos) { $('tablero').classList.add('sacude'); }
    $('tablero').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); b.focus({ preventScroll: true });
  }
  /* KAN-1 (1.5): los datos «X de cada 10» que ya traen su pregunta en porcentaje (preguntaPct) se pintan sobre 100 personas:
     3 de 10 = 30 de 100. Sigue siendo exactamente el mismo dato, pero se entiende mejor y encaja con el resto de mecánicas. */
  function pintaEnCien(it) { return !!(it.preguntaPct && it.fraccion && it.fraccion.de === 10); }
  function resolverNumerico(t, guess, de, tuTxt, cifra) { // guess y de: en la escala de la mecánica; se pasa todo a puntos porcentuales
    var it = t.it, realPct = de === 100 || !it.fraccion ? it.valor : it.fraccion.n / de * 100;
    var dif = Math.abs((de === 100 ? guess : guess / de * 100) - realPct);
    var v = veredicto(dif), ptos = Math.max(0, Math.round(100 - dif * 2.5)), p = el('div');
    if (cifra) { cifra.classList.add(v[1]); }   // el número del contador cambia de color según el resultado
    p.appendChild(el('p', 'real', fmt(it.valor, '%')));
    p.appendChild(el('p', 'que', L(it.etiqueta)));
    p.appendChild(el('p', 'tu', TXT.tuRespuesta(tuTxt) + ' (' + TXT.cercaDe(Math.round(dif * 10) / 10) + ')'));
    p.appendChild(el('p', 'veredicto ' + v[1], TXT.veredictos[v[0]] + ' · +' + ptos));
    p.appendChild(el('p', 'pregunta-sorpresa', TXT.sorpresa));
    if (it.anioDatos) p.appendChild(el('p', 'anio', TXT.anioDatos(it.anioDatos)));
    cerrarRonda(ptos, p, dif);
  }

  /* ---------- Mecánica 1: contador loco (atril de concurso con pulsador) ---------- */
  function escenaContador(t, esc) {
    var v = 0, iv = null, hecho = false, atril = el('div', 'atril');
    atril.innerHTML = '<img class="atril-img" src="/img/opt/contador-marco.webp" alt="" width="1272" height="974">';
    var pul = el('button', 'pulsador'); pul.type = 'button'; pul.disabled = true; pul.setAttribute('aria-label', TXT.parar); pul.innerHTML = '<span class="luz"></span>';
    var pan = el('div', 'atril-pantalla'), cif = el('div', 'cifra', '0'), play = el('button', 'btn primario', TXT.jugar); play.type = 'button';
    cif.setAttribute('role', 'img'); cif.setAttribute('aria-label', tt('contadorAria'));
    pan.appendChild(el('p', 'atril-rotulo', TXT.tuRespuestaRotulo)); pan.appendChild(cif); pan.appendChild(play);
    atril.appendChild(pan); atril.appendChild(pul); esc.appendChild(atril);
    parar = function () { clearInterval(iv); };
    function stop() { // el pulsador para la cifra
      if (hecho || !iv) return; hecho = true; clearInterval(iv); pul.disabled = true; pul.classList.remove('listo'); cif.classList.add('parada');
      resolverNumerico(t, v, 100, v + ' %', cif);
    }
    play.addEventListener('click', function () { // «Play»: la cifra sube muy rápido y vuelve a 0 al llegar a 100
      if (iv) return; play.hidden = true; pul.disabled = false; pul.classList.add('listo');
      iv = setInterval(function () { v = (v + 1) % 101; cif.textContent = v; }, 26); pul.focus({ preventScroll: true });
    });
    pul.addEventListener('pointerdown', function (e) { e.preventDefault(); stop(); }); // responde al tocar, sin esperar a soltar
    pul.addEventListener('click', function (e) { if (e.detail === 0) stop(); }); // teclado
    play.focus({ preventScroll: true });
  }

  /* ---------- Mecánica 2: cuentakilómetros (reloj ilustrado, aguja con inercia) ---------- */
  // ángulo de la aguja (grados desde arriba, en sentido horario) que coincide con los números pintados en el reloj; medidos a mano sobre la imagen
  var ESCALA = [[0, -146], [10, -117], [20, -87.8], [30, -58.5], [40, -31.8], [50, -0.9], [60, 27.4], [70, 54.8], [80, 84.2], [100, 110.8]];
  function anguloAguja(v) {
    for (var i = 1; i < ESCALA.length; i++) if (v <= ESCALA[i][0]) { var a = ESCALA[i - 1], b = ESCALA[i]; return a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0]); }
    return ESCALA[ESCALA.length - 1][1];
  }
  function escenaAguja(t, esc) {
    var reloj = el('div', 'reloj-img');
    reloj.innerHTML = '<img class="reloj-fondo" src="/img/opt/reloj.webp" alt="" width="1000" height="612">'
      + '<svg class="reloj-aguja" viewBox="0 0 1000 612" aria-hidden="true"><g class="ag"><polygon points="222,100 212,236 232,236" fill="#E8CE86" stroke="#17121f" stroke-width="4" stroke-linejoin="round"/><circle cx="222" cy="230" r="15" fill="#C9A24B" stroke="#17121f" stroke-width="4"/></g></svg>';
    var ag = reloj.querySelector('.ag'), lec = el('div', 'reloj-lectura', '0 %'), fij = el('button', 'reloj-stop'); fij.type = 'button'; fij.setAttribute('aria-label', TXT.fijar);
    reloj.appendChild(lec); reloj.appendChild(fij); esc.appendChild(reloj);
    var ped = el('div', 'pedales'); ped.innerHTML = '<img src="/img/opt/botones-acelerar-frenar.webp" alt="" width="900" height="499">';
    var acel = el('button', 'pedal pedal-acel'), fren = el('button', 'pedal pedal-freno'); acel.type = fren.type = 'button'; acel.setAttribute('aria-label', TXT.acelerar); fren.setAttribute('aria-label', TXT.frenar);
    ped.appendChild(acel); ped.appendChild(fren); esc.appendChild(ped);
    var val = 0, vel = 0, dA = false, dF = false, raf = 0, ult = 0, hecho = false;
    function pinta() { ag.setAttribute('transform', 'rotate(' + anguloAguja(val) + ' 222 230)'); lec.textContent = Math.round(val) + ' %'; }
    function frame(ts) { // física sencilla: acelerar empuja, soltar deja caer la aguja y frenar la clava
      var dt = Math.min(.05, (ts - ult) / 1000 || 0); ult = ts;
      if (dF) vel *= Math.exp(-9 * dt); else vel += (dA ? 75 : -45) * dt;
      vel = Math.max(-50, Math.min(70, vel)); val += vel * dt;
      if (val >= 100) { val = 100; vel = 0; } if (val <= 0) { val = 0; vel = Math.max(0, vel); }
      pinta(); raf = requestAnimationFrame(frame);
    }
    function pedal(b, set) {
      function on(e) { set(true); b.classList.add('activo'); if (e && e.pointerId != null && b.setPointerCapture) { try { b.setPointerCapture(e.pointerId); } catch (x) { /* sin captura */ } } }
      function off() { set(false); b.classList.remove('activo'); }
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); on(e); });
      ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(function (ev) { b.addEventListener(ev, off); });
      b.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); on(); } });
      b.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') off(); });
    }
    pedal(acel, function (x) { dA = x; }); pedal(fren, function (x) { dF = x; });
    parar = function () { cancelAnimationFrame(raf); };
    fij.addEventListener('click', function () { if (hecho) return; hecho = true; cancelAnimationFrame(raf); fij.disabled = acel.disabled = fren.disabled = true; var g = Math.round(val); resolverNumerico(t, g, 100, g + ' %'); });
    pinta(); raf = requestAnimationFrame(function (ts) { ult = ts; frame(ts); });
  }

  /* ---------- Alternativa sin movimiento (prefers-reduced-motion): deslizador ---------- */
  function escenaDeslizador(t, esc) {
    var c = el('div', 'desliza'), r = document.createElement('input'), o = el('output', '', '50 %'), b = el('button', 'btn primario grande', TXT.comprobar); b.type = 'button';
    r.type = 'range'; r.min = 0; r.max = 100; r.value = 50; r.setAttribute('aria-label', tt('porcentajeAria'));
    r.addEventListener('input', function () { o.textContent = r.value + ' %'; });
    b.addEventListener('click', function () { b.disabled = true; r.disabled = true; resolverNumerico(t, +r.value, 100, r.value + ' %'); });
    c.appendChild(o); c.appendChild(r); c.appendChild(b); esc.appendChild(c);
  }

  /* ---------- Mecánica 3: pintar a la gente ---------- */
  function escenaPintar(t, esc) {
    var it = t.it, de = it.fraccion && it.fraccion.de <= 100 && !pintaEnCien(it) ? it.fraccion.de : 100, real = it.fraccion && it.fraccion.de <= 100 && !pintaEnCien(it) ? it.fraccion.n : Math.round(it.valor);
    var cols = de === 35 ? 7 : de <= 10 ? 5 : 10, cuadro = el('div', 'cuadro'), celdas = [], modo = null, n = 0, cuenta = el('p', 'cuenta'), hecho = false;
    cuadro.setAttribute('data-cursor-propio', '');   // conserva el pincel de Mireia como puntero
    cuadro.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    for (var i = 0; i < de; i++) {
      var b = el('button', 'per'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', tt('personaAria', { n: i + 1 }));
      b.innerHTML = '<svg viewBox="0 0 24 40" aria-hidden="true"><use href="#persona"/></svg>'; cuadro.appendChild(b); celdas.push(b);
    }
    function pon(b, on) { if (hecho || b.classList.contains('on') === on) return; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); n += on ? 1 : -1; cuenta.textContent = TXT.pintados(n, de); }
    cuadro.addEventListener('pointerdown', function (e) { var b = e.target.closest('.per'); if (!b) return; e.preventDefault(); modo = !b.classList.contains('on'); pon(b, modo); });
    cuadro.addEventListener('pointermove', function (e) { if (modo === null) return; var x = document.elementFromPoint(e.clientX, e.clientY); x = x && x.closest && x.closest('.per'); if (x && cuadro.contains(x)) pon(x, modo); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { cuadro.addEventListener(ev, function () { modo = null; }); });
    cuadro.addEventListener('click', function (e) { if (e.detail === 0) { var b = e.target.closest('.per'); if (b) pon(b, !b.classList.contains('on')); } }); // teclado
    var ac = el('div', 'acciones'), ok = el('button', 'btn primario grande', TXT.comprobar), bo = el('button', 'btn', TXT.borrar); ok.type = bo.type = 'button';
    bo.addEventListener('click', function () { celdas.forEach(function (c) { pon(c, false); }); });
    ok.addEventListener('click', function () {
      if (hecho) return; var pintadas = n; hecho = true; ok.disabled = bo.disabled = true;
      /* Cuentan como buenas las que has pintado tú, estén donde estén (hasta llegar a la cifra real); las demás pintadas sobran.
         Si te faltan, se completan con figuras sin pintar, que salen atenuadas */
      var faltan = real;
      celdas.forEach(function (c) { if (!c.classList.contains('on')) return; if (faltan > 0) { c.classList.add('real'); faltan--; } else c.classList.add('sobra'); });
      celdas.forEach(function (c) { if (faltan > 0 && !c.classList.contains('on')) { c.classList.add('real'); faltan--; } });
      resolverNumerico(t, pintadas, de, TXT.nDe(pintadas, de));
    });
    cuenta.textContent = TXT.pintaAyuda(de); esc.appendChild(cuenta); esc.appendChild(cuadro); ac.appendChild(ok); ac.appendChild(bo); esc.appendChild(ac);
  }

  /* ---------- Mecánica 4: cara a cara (cartas ilustradas) ---------- */
  var CARTA_PERSONA = { ellas: '/img/opt/carta-chica.webp', ellos: '/img/opt/carta-chico.webp' };
  function escenaCartas(t, esc) {
    var r = t.ronda, cont = el('div', 'cartas'), hecho = false, cartas = [];
    r.opciones.forEach(function (o, i) {
      var c = el('button', 'carta'); c.type = 'button'; c.setAttribute('aria-label', TXT.carta + ': ' + L(o.etiqueta));
      var dato = o.texto ? L(o.texto) : (o.valor != null ? fmt(o.valor, o.unidad) : '—');   // «texto» (si existe) manda sobre el número: p. ej. «14 % más»
      if (CARTA_PERSONA[o.id]) { // ellas / ellos: el dibujo de la chica o del chico, con el dato debajo
        c.className = 'carta persona';
        c.innerHTML = '<span class="foto"><img src="' + CARTA_PERSONA[o.id] + '" alt="" width="460" height="752"></span>';
        var pie = el('span', 'pie'); pie.appendChild(el('span', 'etq-carta', L(o.etiqueta))); pie.appendChild(el('strong', 'val', dato)); c.appendChild(pie);
      } else { // resto: carta genérica boca abajo que se voltea
        var tapa = el('span', 'cara tapa'); tapa.appendChild(el('span', 'etq-carta', L(o.etiqueta)));
        var den = el('span', 'cara dentro'); den.appendChild(el('strong', '', dato)); den.appendChild(el('span', 'etq-carta', L(o.etiqueta)));
        c.appendChild(tapa); c.appendChild(den);
      }
      cont.appendChild(c); cartas.push(c);
      c.addEventListener('click', function () {
        if (hecho) return; hecho = true;
        cartas.forEach(function (x, k) { x.disabled = true; x.classList.add('vuelta'); var ok = r.opciones[k].id === r.correcta; x.classList.add(ok ? 'correcta' : 'fallo'); if (k === i) x.classList.add('elegida'); });
        var acierto = o.id === r.correcta, cor = r.opciones.filter(function (q) { return q.id === r.correcta; })[0], p = el('div');
        p.appendChild(el('p', 'real', L(cor.etiqueta)));
        p.appendChild(el('p', 'que', TXT.eraAsi(cor.texto ? L(cor.texto) : (cor.valor != null ? fmt(cor.valor, cor.unidad) : L(cor.etiqueta)))));
        p.appendChild(el('p', 'veredicto ' + (acierto ? 'bien' : 'mal'), (acierto ? TXT.acierto : TXT.fallo) + ' · +' + (acierto ? 100 : 0)));
        p.appendChild(el('p', 'pregunta-sorpresa', TXT.sorpresa));
        var va = r.opciones[0].valor, vb = r.opciones[1].valor, uni = r.opciones[0].unidad;   // KAN-2 2.9: diferencia entre las dos cartas, también en porcentaje
        if (va != null && vb != null && uni === r.opciones[1].unidad && !r.opciones[0].texto) {
          var dif = Math.abs(va - vb), men = Math.min(va, vb), d = fmtN(Math.round(dif * 10) / 10);
          p.appendChild(el('p', 'que', (uni === '%' ? tt('difPp', { d: d }) : tt('difUni', { d: d, u: uniTxt(uni) })) + ((uni === 'años' || uni === '€') && men > 0 ? tt('masPct', { p: fmtN(Math.round(dif / men * 1000) / 10) }) : '')));
        }
        if (r.nota) p.appendChild(el('p', 'anio', L(r.nota)));
        setTimeout(function () { cerrarRonda(acierto ? 100 : 0, p, acierto ? 0 : 50); }, reduce ? 0 : 650);
      });
    });
    esc.appendChild(cont);
  }

  /* ---------- Final ---------- */
  function final() {
    $('pJuego').hidden = true; $('pFinal').hidden = false;
    if (window.FeministLogros) { window.FeministLogros.marcar('porcentajes', { origen: $('fPuntos') }); }   // logros: actividad hecha (avanza la neurona)
    var max = seq.length * 100, pct = puntos / max;
    $('fPuntos').textContent = fmtN(puntos) + ' / ' + fmtN(max); $('fMensaje').textContent = TXT.finMsgs[pct >= .75 ? 0 : pct >= .45 ? 1 : 2];
    var ul = $('fLista'); ul.textContent = '';
    Object.keys(infoUsadas).forEach(function (k) { var f = D.infografias[k]; if (!f) return; var li = el('li'), a = el('a', '', L(f.titulo) + ' (' + L(f.fecha) + ')'); a.href = f.url; a.target = '_blank'; a.rel = 'noopener'; li.appendChild(a); ul.appendChild(li); });
    if (pct >= .75) confeti(); window.scrollTo(0, 0);
  }
  function confeti() {
    if (reduce || sinEfectos) return; var cs = ['#E8CE86', '#C9A24B', '#b9b1c9', '#8a4cc2', '#F5F5F0']; // oro, plata y violeta
    for (var i = 0; i < 26; i++) { var s = el('i', 'confeti'); s.style.left = Math.random() * 100 + 'vw'; s.style.background = cs[i % cs.length]; s.style.animationDelay = (Math.random() * .5) + 's'; s.style.animationDuration = (1.4 + Math.random()) + 's'; document.body.appendChild(s); (function (x) { setTimeout(function () { x.remove(); }, 3200); })(s); }
  }
})();
