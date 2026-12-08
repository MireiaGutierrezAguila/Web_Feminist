/* Sistema de logros (idea de Mireia): el camino de neuronas de la cabecera, las medallas de las tarjetas de la portada
   y el viento de polvo dorado que empuja la neurona al terminar una actividad.
   Lo hecho se guarda solo en este navegador, siempre con try/catch:
     localStorage «feminist-logros» = { hechas: ['anuncios', …], pendientes: ['pancarta', …] }
     · hechas: actividades terminadas (cada una cuenta una sola vez; los puntos no cambian cuánto se avanza).
     · pendientes: hechas cuyo viento todavía no se ha visto; se sopla al volver a la portada (la pancarta cuenta con solo entrar).
     · sinapsis: true cuando ya se ha visto la sinapsis final con su cartel (sale una sola vez).
   Cada actividad, al terminar, llama a window.FeministLogros.marcar('su-ruta', { origen: elementoDeLosPuntos }).
   Cuando están todas hechas: sinapsis (chispazo y latido de luz) y un cartel final. */
(function () {
  'use strict';
  var CLAVE = 'feminist-logros';
  // en la portada (la que tiene las tarjetas con medalla) se sopla el viento de las actividades pendientes
  function esPortada() { return !!document.querySelector('[data-logro]'); }

  function leer() {
    try {
      var d = JSON.parse(localStorage.getItem(CLAVE));
      if (d && Array.isArray(d.hechas)) { if (!Array.isArray(d.pendientes)) { d.pendientes = []; } return d; }
    } catch (e) { /* sin acceso o datos estropeados: como si no hubiera nada hecho */ }
    return { hechas: [], pendientes: [] };
  }
  function guardar(d) {
    try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) { /* sin guardar: la página sigue igual */ }
  }

  /* Sin polvo si se han quitado los efectos (botón de la web) o el sistema pide menos movimiento */
  function sinEfectos() {
    var quitados = false;
    try { quitados = localStorage.getItem('feminist-sin-efectos') === '1'; } catch (e) { /* sin acceso: con efectos */ }
    return quitados || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function pintar() {
    var d = leer();
    // en la portada, lo pendiente aún no cuenta: la neurona avanza (y sale la medalla) cuando llega su viento
    var hechas = esPortada() ? d.hechas.filter(function (id) { return d.pendientes.indexOf(id) < 0; }) : d.hechas;
    // el camino: la neurona avanza un trozo igual por cada actividad hecha
    document.querySelectorAll('.logros-camino').forEach(function (c) {
      var acts = JSON.parse(c.dataset.actividades || '[]');
      // solo cuentan las actividades que existen ahora (si se quita alguna, no se pasa del final)
      var n = acts.filter(function (id) { return hechas.indexOf(id) >= 0; }).length, total = acts.length;
      c.style.setProperty('--pos', total ? n / total : 0);
      c.classList.toggle('completo', total > 0 && n === total);
      c.querySelector('.logros-txt').textContent = c.dataset.plantilla.replace('{n}', n).replace('{t}', total);
    });
    // las medallas de las tarjetas de la portada (y lo que dicen a los lectores de pantalla)
    document.querySelectorAll('[data-logro]').forEach(function (a) {
      var hecha = hechas.indexOf(a.dataset.logro) >= 0;
      a.classList.toggle('hecha', hecha);
      a.setAttribute('aria-label', a.dataset.etiqueta + (hecha ? ' · ' + a.dataset.hecha : ''));
    });
  }

  /* La neurona brilla un momento al recibir el empujón (y su avance lo hace la transición de logros.css) */
  function empujar() {
    pintar();
    document.querySelectorAll('.logros-camino').forEach(function (c) {
      c.classList.remove('empuje'); void c.offsetWidth; c.classList.add('empuje');
      setTimeout(function () { c.classList.remove('empuje'); }, 1600);
    });
    comprobarSinapsis();   // si era la última, llega la sinapsis
  }

  /* ================= Viento de polvo dorado («como en Colores en el viento», Mireia) =================
     Una cinta de polvo que sale del origen, recorre la pantalla con curvas irregulares (distintas cada vez, con algún
     remolino) y llega a la neurona por detrás para empujarla. Se dibuja en un lienzo encima de todo que no se puede tocar. */
  var soplando = false, cola = [];

  function azar(a, b) { return a + Math.random() * (b - a); }

  /* Puntos de paso: origen → 2 o 3 puntos al azar por la pantalla (uno con un remolino) → detrás de la neurona → neurona */
  function puntosDePaso(o, f) {
    var W = innerWidth, H = innerHeight, m = Math.min(70, W * .12), p = [o];
    var n = W < 600 ? 2 : 3, remolino = Math.floor(azar(0, n));
    for (var i = 0; i < n; i++) {
      // cada punto, un poco más cerca del destino, pero desviado a un lado u otro: curvas irregulares
      var k = (i + 1) / (n + 1);
      var x = Math.min(W - m, Math.max(m, o.x + (f.x - o.x) * k + azar(-.35, .35) * W));
      var y = Math.min(H - m, Math.max(m, o.y + (f.y - o.y) * k + azar(-.25, .25) * H));
      if (i === remolino) {
        // remolino: tres puntos alrededor de un centro, la curva da una vuelta
        var r = Math.min(55, W * .09), s = Math.random() < .5 ? 1 : -1;
        p.push({ x: x + r, y: y }, { x: x, y: y - r * s }, { x: x - r, y: y }, { x: x, y: y + r * s * .6 });
      } else { p.push({ x: x, y: y }); }
    }
    p.push({ x: Math.max(10, f.x - Math.min(140, W * .18)), y: f.y + 26 });   // detrás de la neurona, un poco por debajo
    p.push(f);
    return p;
  }

  /* Curva suave que pasa por todos los puntos (Catmull-Rom), convertida en muchos puntitos con su distancia acumulada */
  function curva(p) {
    var out = [], dist = [0];
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
      for (var s = 0; s < 24; s++) {
        var t = s / 24, t2 = t * t, t3 = t2 * t;
        out.push({
          x: .5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
          y: .5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)
        });
      }
    }
    out.push(p[p.length - 1]);
    for (var j = 1; j < out.length; j++) { dist.push(dist[j - 1] + Math.hypot(out[j].x - out[j - 1].x, out[j].y - out[j - 1].y)); }
    return { pts: out, dist: dist, largo: dist[dist.length - 1] };
  }

  /* Punto y dirección de la curva a una distancia dada */
  function enCurva(c, d) {
    var lo = 0, hi = c.dist.length - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (c.dist[mid] < d) { lo = mid; } else { hi = mid; } }
    var a = c.pts[lo], b = c.pts[hi], tramo = (c.dist[hi] - c.dist[lo]) || 1, t = (d - c.dist[lo]) / tramo;
    var dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
    return { x: a.x + dx * t, y: a.y + dy * t, tx: dx / l, ty: dy / l };
  }

  var COLORES = ['255,243,196', '243,220,154', '232,206,134', '201,162,75', '255,255,255'];

  /* Lienzo transparente encima de toda la pantalla (no se puede tocar; se quita al acabar) */
  function crearLienzo() {
    var lienzo = document.createElement('canvas'), ctx = lienzo.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    lienzo.setAttribute('aria-hidden', 'true');
    lienzo.style.cssText = 'position:fixed;left:0;top:0;width:' + innerWidth + 'px;height:' + innerHeight + 'px;pointer-events:none;z-index:9999';
    lienzo.width = innerWidth * dpr; lienzo.height = innerHeight * dpr; ctx.scale(dpr, dpr);
    document.body.appendChild(lienzo);
    return { lienzo: lienzo, ctx: ctx };
  }
  function particula(parts, x, y, vx, vy, vida, tam) {
    parts.push({ x: x, y: y, vx: vx, vy: vy, edad: 0, vida: vida, tam: tam, col: COLORES[Math.floor(Math.random() * COLORES.length)], fase: Math.random() * 6.3, chispa: Math.random() < .06 });
  }
  /* Mueve y dibuja las partículas; devuelve las que siguen vivas */
  function dibujarPolvo(ctx, parts, dt) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.globalCompositeOperation = 'lighter';
    parts = parts.filter(function (p) { return p.edad < p.vida; });
    parts.forEach(function (p) {
      p.edad += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; p.vy *= .985;
      var vida = 1 - p.edad / p.vida, brillo = Math.max(0, vida * (.65 + .35 * Math.sin(p.edad * .03 + p.fase)));
      // halo suave y punto brillante
      ctx.fillStyle = 'rgba(' + p.col + ',' + (brillo * .16).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.tam * 3.2, 0, 6.283); ctx.fill();
      ctx.fillStyle = 'rgba(' + p.col + ',' + brillo.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.tam, 0, 6.283); ctx.fill();
      if (p.chispa) {   // algunas, con forma de estrellita
        var l = p.tam * 4 * vida;
        ctx.fillRect(p.x - l, p.y - .5, l * 2, 1); ctx.fillRect(p.x - .5, p.y - l, 1, l * 2);
      }
    });
    return parts;
  }

  function soplar(origen, destino, alLlegar) {
    var L = crearLienzo(), lienzo = L.lienzo, ctx = L.ctx;
    var c = curva(puntosDePaso(origen, destino));
    var dur = Math.max(1900, Math.min(3400, c.largo / .7));   // ms que tarda la cabeza de la cinta en llegar
    var t0 = performance.now(), antes = t0, llegado = false, parts = [];

    function nueva(x, y, vx, vy, vida, tam) { particula(parts, x, y, vx, vy, vida, tam); }

    function paso(ahora) {
      var dt = Math.min(40, ahora - antes); antes = ahora;
      var t = Math.min(1, (ahora - t0) / dur), e = .5 - .5 * Math.cos(Math.PI * t);   // suave al salir y al llegar
      if (!llegado) {
        var cab = enCurva(c, e * c.largo), nx = -cab.ty, ny = cab.tx;
        // dos hebras que se retuercen alrededor de la curva (la cinta que gira), más polvo suelto
        for (var h = 0; h < 2; h++) {
          var giro = Math.sin(ahora * .011 + h * Math.PI) * 15;
          for (var k = 0; k < 4; k++) {
            nueva(cab.x + nx * (giro + azar(-4, 4)), cab.y + ny * (giro + azar(-4, 4)),
              -cab.tx * azar(.01, .06) + azar(-.03, .03), -cab.ty * azar(.01, .06) + azar(-.03, .03) - .008, azar(650, 1400), azar(.7, 2.3));
          }
        }
        if (t >= 1) {
          llegado = true;
          // al tocar la neurona: un soplo de chispas hacia delante y el empujón
          for (var b = 0; b < 46; b++) { var ang = azar(-1.1, 1.1), v = azar(.08, .32); nueva(destino.x, destino.y, Math.cos(ang) * v, Math.sin(ang) * v, azar(500, 1100), azar(.8, 2.6)); }
          alLlegar();
        }
      }
      parts = dibujarPolvo(ctx, parts, dt);
      if (!llegado || parts.length) { requestAnimationFrame(paso); } else { lienzo.remove(); siguienteViento(); }
    }
    requestAnimationFrame(paso);
  }

  /* Centro de un elemento en pantalla; si se ha quedado fuera de la vista, desde el borde más cercano */
  function centro(el) {
    var W = innerWidth, H = innerHeight;
    if (!el || !el.getBoundingClientRect) { return { x: W / 2, y: H - 40 }; }
    var r = el.getBoundingClientRect();
    if (!r.width && !r.height) { return { x: W / 2, y: H - 40 }; }
    return { x: Math.min(W - 20, Math.max(20, r.left + r.width / 2)), y: Math.min(H - 30, Math.max(30, r.top + r.height / 2)) };
  }
  /* La cabeza de la neurona que avanza (donde la empuja el viento) */
  function cabezaNeurona() {
    var n = document.querySelector('.neurona-inicio');
    if (!n) { return null; }
    var r = n.getBoundingClientRect();
    return { x: r.left + r.width * .2, y: r.top + r.height * .35 };
  }

  /* ===== Pantalla quieta mientras dura la animación (Mireia): si no, se puede seguir bajando y la neurona no se ve ===== */
  var bloqueo = false, ancla = null, seguro = null, enSinapsis = false;
  var TECLAS = [' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'];
  function frenar(e) { e.preventDefault(); }
  function frenarTecla(e) { if (TECLAS.indexOf(e.key) >= 0) { e.preventDefault(); } }
  // si algo mueve la página (barra lateral o la propia actividad), vuelve donde está la neurona
  function volver() { if (ancla !== null && Math.abs(window.scrollY - ancla) > 2) { window.scrollTo({ top: ancla, behavior: 'instant' }); } }
  function bloquear() {
    clearTimeout(seguro); seguro = setTimeout(liberar, 12000);   // por si algo fallara: nunca se queda bloqueada
    if (bloqueo) { return; }
    bloqueo = true;
    window.addEventListener('wheel', frenar, { passive: false });
    window.addEventListener('touchmove', frenar, { passive: false });
    window.addEventListener('keydown', frenarTecla);
    window.addEventListener('scroll', volver);
  }
  function liberar() {
    clearTimeout(seguro); bloqueo = false; ancla = null;
    window.removeEventListener('wheel', frenar, { passive: false });
    window.removeEventListener('touchmove', frenar, { passive: false });
    window.removeEventListener('keydown', frenarTecla);
    window.removeEventListener('scroll', volver);
  }
  /* Altura a la que hay que dejar la página para ver el camino de neuronas */
  function alturaCamino() {
    var c = document.querySelector('.logros-camino');
    if (!c) { return 0; }
    var r = c.getBoundingClientRect(), max = document.documentElement.scrollHeight - innerHeight;
    var y = r.bottom + window.scrollY < innerHeight * .8 ? 0 : r.top + window.scrollY - 90;
    return Math.max(0, Math.min(max, y));
  }

  /* Sube hasta la neurona, deja la pantalla quieta y después sopla; los vientos van de uno en uno */
  function viento(origenEl, alLlegar) {
    cola.push({ origenEl: origenEl, alLlegar: alLlegar });
    if (!soplando) { siguienteViento(); }
  }
  function siguienteViento() {
    var v = cola.shift();
    if (!v) { soplando = false; if (!enSinapsis) { liberar(); } return; }
    soplando = true;
    bloquear(); ancla = null;
    var inicio = performance.now(), destinoY = alturaCamino();
    if (Math.abs(window.scrollY - destinoY) > 2) { window.scrollTo({ top: destinoY, behavior: 'smooth' }); }
    (function esperar() {
      // espera a llegar (o como mucho 1,2 s) para que se vea la neurona
      if (Math.abs(window.scrollY - destinoY) > 2 && performance.now() - inicio < 1200) { requestAnimationFrame(esperar); return; }
      ancla = destinoY; volver();
      var f = cabezaNeurona();
      if (!f) { v.alLlegar(); siguienteViento(); return; }
      soplar(centro(v.origenEl), f, v.alLlegar);
    })();
  }

  /* ================= Sinapsis: cuando están todas hechas (sale una sola vez) ================= */
  function caminoCompleto() { var c = document.querySelector('.logros-camino'); return !!c && c.classList.contains('completo'); }

  function comprobarSinapsis() {
    var d = leer();
    if (d.sinapsis || !caminoCompleto()) { return; }
    d.sinapsis = true; guardar(d);
    if (sinEfectos()) { cartel(); } else { enSinapsis = true; bloquear(); setTimeout(sinapsis, 1700); }   // espera a que la neurona acabe de avanzar
  }

  /* Chispazo dorado en el punto donde la cola de la primera toca las ramitas de la segunda, y las dos laten de luz */
  function sinapsis() {
    var c = document.querySelector('.logros-camino'), f = document.querySelector('.neurona-final');
    if (!c || !f) { enSinapsis = false; liberar(); cartel(); return; }
    var r = f.getBoundingClientRect(), p = { x: r.left + r.width * .12, y: r.top + r.height * .62 };
    c.classList.add('sinapsis');
    var L = crearLienzo(), parts = [], antes = performance.now(), t0 = antes;
    for (var i = 0; i < 110; i++) {
      var ang = Math.random() * 6.283, v = azar(.04, .3);
      particula(parts, p.x, p.y, Math.cos(ang) * v, Math.sin(ang) * v, azar(600, 1500), azar(.8, 2.8));
    }
    (function paso(ahora) {
      var dt = Math.min(40, ahora - antes); antes = ahora;
      parts = dibujarPolvo(L.ctx, parts, dt);
      // un anillo de luz que se abre desde el punto de contacto
      var t = (ahora - t0) / 900;
      if (t < 1) {
        L.ctx.strokeStyle = 'rgba(255,243,196,' + (1 - t).toFixed(3) + ')'; L.ctx.lineWidth = 2;
        L.ctx.beginPath(); L.ctx.arc(p.x, p.y, 8 + t * 70, 0, 6.283); L.ctx.stroke();
      }
      if (parts.length || t < 1) { requestAnimationFrame(paso); } else { L.lienzo.remove(); }
    })(antes);
    setTimeout(function () { c.classList.remove('sinapsis'); enSinapsis = false; liberar(); cartel(); }, 2300);
  }

  /* Cartel final, con las dos neuronas unidas (textos de Mireia en logros.fin*) */
  function cartel() {
    var c = document.querySelector('.logros-camino');
    if (!c || document.querySelector('.logros-cartel')) { return; }
    var dlg = document.createElement('dialog'), dibujo = document.createElement('div');
    dlg.className = 'logros-cartel'; dlg.setAttribute('aria-labelledby', 'logrosCartelTit'); dlg.setAttribute('aria-describedby', 'logrosCartelTxt');
    dibujo.className = 'logros-cartel-neuronas'; dibujo.setAttribute('aria-hidden', 'true');
    ['inicio', 'final'].forEach(function (n) { var img = document.createElement('img'); img.src = '/img/opt/neurona-' + n + '.webp'; img.alt = ''; dibujo.appendChild(img); });
    var tit = document.createElement('p'), txt = document.createElement('p'), btn = document.createElement('button');
    tit.className = 'logros-cartel-tit'; tit.id = 'logrosCartelTit'; tit.setAttribute('role', 'heading'); tit.setAttribute('aria-level', '2'); tit.textContent = c.dataset.finTit;
    txt.id = 'logrosCartelTxt'; txt.textContent = c.dataset.finTexto;
    btn.type = 'button'; btn.textContent = c.dataset.finBoton;
    btn.addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('close', function () { dlg.remove(); });
    dlg.appendChild(dibujo); dlg.appendChild(tit); dlg.appendChild(txt); dlg.appendChild(btn);
    document.body.appendChild(dlg);
    if (dlg.showModal) { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
    btn.focus();
  }

  /* Marca una actividad como hecha. Opciones: origen (elemento de donde sale el viento; los puntos si los hay)
     y viento:false para guardarlo hasta volver a la portada. Devuelve true si es la primera vez. */
  function marcar(id, op) {
    op = op || {};
    var d = leer();
    if (d.hechas.indexOf(id) >= 0) { return false; }
    d.hechas.push(id);
    if (op.viento === false) { d.pendientes.push(id); }
    guardar(d);
    if (op.viento === false) { pintar(); return true; }
    if (sinEfectos()) { pintar(); comprobarSinapsis(); return true; }
    viento(op.origen, empujar);
    return true;
  }

  /* En la portada: viento de las actividades que se hicieron sin verlo (sale de su tarjeta) */
  function soplarPendientes() {
    if (!esPortada() || document.hidden || soplando) { return; }
    var d = leer();
    if (!d.pendientes.length) { comprobarSinapsis(); return; }   // (por si se completó sin verla, p. ej. en otra pestaña con la pancarta)
    if (sinEfectos()) { d.pendientes = []; guardar(d); pintar(); comprobarSinapsis(); return; }
    d.pendientes.forEach(function (id) {
      viento(document.querySelector('[data-logro="' + id + '"]'), function () {
        var e = leer(); e.pendientes = e.pendientes.filter(function (x) { return x !== id; }); guardar(e); empujar();
      });
    });
  }

  window.FeministLogros = { marcar: marcar };
  pintar();
  // este script va en la cabecera: las tarjetas de la portada aún no existen, así que se repinta cuando ya está todo
  document.addEventListener('DOMContentLoaded', function () { pintar(); setTimeout(soplarPendientes, 700); });
  // las actividades se abren en otra pestaña: cuando allí se guarda algo, esta pestaña se pone al día sola
  window.addEventListener('storage', function (e) { if (e.key === CLAVE) { pintar(); soplarPendientes(); } });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { setTimeout(soplarPendientes, 400); } });
})();
