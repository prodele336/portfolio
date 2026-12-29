const P = window.PERFIL;
const D = window.DATOS || { canciones: [], historial: [] };
const $ = (id) => document.getElementById(id);
const entero = new Intl.NumberFormat('es-AR');
const corto = new Intl.NumberFormat('es-AR', { notation: 'compact', maximumFractionDigits: 1 });
const suma = (c) => c.spotify + c.youtube;

// Crea elementos sin interpretar HTML: los títulos vienen de fuera.
function el(etiqueta, props = {}, ...hijos) {
  const e = Object.assign(document.createElement(etiqueta), props);
  e.append(...hijos.filter((h) => h != null));
  return e;
}
const enlace = (texto, href, className) => el('a', { textContent: texto, href, className: className || '', target: '_blank', rel: 'noopener' });

$('sobre').replaceChildren(el('span', { textContent: P.titular }), el('span', { textContent: P.ubicacion }));
// Spotify ofrece cada imagen en varios tamaños: pedimos el que se ve, no el de 640 px.
const chica = (u) => u.replace('ab67616d0000b273', 'ab67616d00001e02').replace('ab6761610000e5eb', 'ab6761610000f178');
$('nombre').textContent = P.nombre;
$('intro').textContent = P.intro;
if ($('foto').getAttribute('src') !== P.foto) $('foto').src = P.foto;
$('foto').alt = `${P.nombre}, ${P.titular.toLowerCase()} de ${P.ubicacion.split(',')[0]}`;
document.querySelectorAll('[data-contacto]').forEach((a) => (a.href = P.contacto));

// Redes (iconos propios, dibujados con trazos simples)
const iconos = {
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  tiktok: '<path d="M14 4v11a4 4 0 1 1-4-4M14 4c.5 3 2.5 4.8 5.5 5"/>',
  youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5l5 2.5-5 2.5z"/>',
};
$('listaRedes').append(...P.redes.map((r) => {
  const a = el('a', { href: r.url, target: '_blank', rel: 'noopener' });
  a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${iconos[r.icono]}</svg>`;
  a.append(el('span', {}, el('strong', { textContent: r.texto }), el('small', { textContent: r.usuario })));
  return a;
}));

// Contador
const spotify = D.canciones.reduce((t, c) => t + c.spotify, 0);
const youtube = D.canciones.reduce((t, c) => t + c.youtube, 0);
const total = spotify + youtube;
$('barraSpotify').style.flex = spotify;
$('barraYoutube').style.flex = youtube;

const cifra = (nombre, valor, clase) => el('div', { className: clase || '' }, el('dt', { textContent: nombre }), el('dd', { textContent: valor }));
const cifras = [cifra('Spotify', corto.format(spotify), 'sp'), cifra('YouTube', corto.format(youtube), 'yt'), cifra('Canciones', P.cancionesTrabajadas || D.canciones.length), cifra('Desde', P.desde)];

// Crecimiento: compara con el registro más antiguo de los últimos 30 días.
const hace30 = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
const recientes = D.historial.filter((h) => h.dia >= hace30);
const primero = recientes[0];
// Solo si no cambió el número de canciones: agregar una no es "crecer".
// Recién con una semana de historial el dato de crecimiento dice algo.
if (primero && recientes.length > 1 && Date.now() - new Date(primero.dia) >= 7 * 864e5 && primero.canciones === D.canciones.length && total > primero.total) {
  const dias = Math.round((Date.now() - new Date(primero.dia)) / 864e5);
  cifras.push(cifra(`Últimos ${dias} días`, `+${corto.format(total - primero.total)}`));
  const min = Math.min(...recientes.map((h) => h.total));
  const max = Math.max(...recientes.map((h) => h.total));
  const puntos = recientes.map((h, i) => `${(i / (recientes.length - 1)) * 600},${57 - ((h.total - min) / (max - min || 1)) * 54}`);
  $('grafico').querySelector('polyline').setAttribute('points', puntos.join(' '));
  $('grafico').removeAttribute('hidden');
}
$('cifras').append(...cifras);

$('prueba').replaceChildren(el('strong', { textContent: `+${Math.floor(total / 1e6)} M` }), el('span', { textContent: 'reproducciones en temas que trabajé' }));

// Entre una lectura y otra el número sigue subiendo despacio, con el ritmo de los últimos días.
// Es una estimación: arranca un poco por debajo del dato real y avanza a ese ritmo.
const misma = recientes.filter((h) => h.canciones === D.canciones.length);
let ritmo = 1.3; // reproducciones por segundo mientras no haya historial suficiente
if (misma.length > 1) {
  const a = misma[0], b = misma[misma.length - 1];
  const segundos = (new Date(b.dia) - new Date(a.dia)) / 1000;
  if (segundos >= 3 * 864e2 && b.total > a.total) ritmo = Math.min(6, Math.max(0.2, (b.total - a.total) / segundos));
}
const arranque = total - Math.round(ritmo * 1500);

// Total como contador mecánico: cada dígito es una columna que rueda hasta su número.
const texto = entero.format(arranque);
const marcador = $('total');
marcador.setAttribute('role', 'img');
marcador.setAttribute('aria-label', texto);
const columnas = [];
marcador.replaceChildren(...[...texto].map((ch) => {
  if (!/\d/.test(ch)) return el('span', { textContent: ch, ariaHidden: 'true' });
  const columna = el('i', {}, ...Array.from({ length: 30 }, (_, n) => el('b', { textContent: n % 10 })));
  const cifra = Number(ch);
  columnas.push({ columna, cifra, pos: 10 + cifra });
  return el('span', { className: 'digito', ariaHidden: 'true' }, columna);
}));
const mover = (c) => (c.columna.style.transform = `translateY(${-c.pos * 1.2}em)`);

// Después de rodar, cada tanto suma lo que corresponde. Al pasar de 9 a 0 la columna sigue hacia adelante.
function seguirContando() {
  const inicio = Date.now();
  columnas.forEach((c) => {
    c.columna.style.transitionDelay = '0ms';
    c.columna.style.transitionDuration = '.7s';
    c.columna.addEventListener('transitionend', () => {
      if (c.pos < 20) return;
      c.pos -= 10;
      c.columna.style.transition = 'none';
      mover(c);
      void c.columna.offsetHeight;
      c.columna.style.transition = '';
      c.columna.style.transitionDuration = '.7s';
    });
  });
  setInterval(() => {
    if (document.hidden) return;
    const digitos = String(arranque + Math.floor((ritmo * (Date.now() - inicio)) / 1000));
    if (digitos.length !== columnas.length) return;
    columnas.forEach((c, n) => {
      const nuevo = Number(digitos[n]);
      const pasos = (nuevo - c.cifra + 10) % 10;
      if (!pasos) return;
      c.pos += pasos;
      c.cifra = nuevo;
      mover(c);
    });
  }, 700);
}

// Al llegar a la sección: ruedan los dígitos, se llena la barra y suben Spotify y YouTube.
function arrancarContador() {
  columnas.forEach((c, n) => {
    c.columna.style.transitionDelay = `${n * 70}ms`;
    mover(c);
  });
  setTimeout(seguirContando, 2800);
  document.querySelector('.contador').classList.add('lleno');
  const partes = [[cifras[0], spotify], [cifras[1], youtube]];
  const inicio = performance.now();
  requestAnimationFrame(function paso(ahora) {
    const t = Math.min(1, Math.max(0, (ahora - inicio) / 1600));
    partes.forEach(([caja, valor]) => (caja.querySelector('dd').textContent = corto.format(Math.round(valor * (1 - (1 - t) ** 3)))));
    if (t < 1) requestAnimationFrame(paso);
  });
}

// Ejecuta algo una sola vez, cuando el elemento entra en pantalla.
function alVerse(elemento, hacer, umbral = 0.35) {
  const vista = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    vista.disconnect();
    hacer();
  }, { threshold: umbral });
  vista.observe(elemento);
}
alVerse(document.querySelector('.contador'), arrancarContador);

// Artistas, ordenados por reproducciones
const propios = new Set(P.alias.map((a) => a.toLowerCase()));
const artistas = new Map();
for (const c of D.canciones) {
  for (const nombre of c.artistas.split(', ')) {
    if (!propios.has(nombre.toLowerCase())) artistas.set(nombre, (artistas.get(nombre) || 0) + suma(c));
  }
}
// Fotos de Spotify; lo que pongas en perfil.js tiene prioridad.
const manuales = Object.fromEntries(Object.entries(P.fotosArtistas || {}).map(([n, f]) => [n.toLowerCase(), f]));
const fotos = { ...D.fotos, ...manuales };
$('artistas').append(...[...artistas].sort((a, b) => b[1] - a[1]).map(([n]) => el('li', { className: fotos[n.toLowerCase()] ? 'con-foto' : '' },
  fotos[n.toLowerCase()] ? el('img', { src: chica(fotos[n.toLowerCase()]), alt: '', loading: 'lazy', width: 44, height: 44 }) : null,
  el('span', { textContent: n }))));

// Canciones
const mayor = Math.max(...D.canciones.map(suma), 1);

// Un solo reproductor para toda la lista. La muestra se pide a Spotify recién al tocar play.
const audio = new Audio();
audio.preload = 'none';
let activa = null; // la pista abierta

function cerrar() {
  if (!activa) return;
  audio.pause();
  activa.li.querySelector('.detalle').remove();
  activa.li.classList.remove('activa');
  marcar(false);
  activa = null;
}

function marcar(sonando) {
  if (!activa) return;
  activa.boton.textContent = sonando ? '❚❚' : '▶';
  activa.boton.ariaLabel = `${sonando ? 'Pausar' : 'Escuchar'} ${activa.c.titulo}`;
}

// Si no hay muestra (o falla), suena el video de YouTube.
function video(c, caja) {
  const marco = el('iframe', { src: `https://www.youtube-nocookie.com/embed/${c.youtubeId}?autoplay=1&playsinline=1`, title: c.titulo, allow: 'autoplay; encrypted-media; fullscreen' });
  caja.prepend(marco);
}

function abrir(pista) {
  cerrar();
  const { c, li } = pista;
  activa = pista;
  li.classList.add('activa');
  const pie = el('p', {},
    c.spotifyId && enlace('Completa en Spotify', `https://open.spotify.com/track/${c.spotifyId}`),
    c.youtubeId && enlace('Ver en YouTube', `https://youtu.be/${c.youtubeId}`),
    el('span', { textContent: c.roles.join(' · ') }));
  const caja = el('div', { className: 'detalle' }, pie);
  li.append(caja);
  const sinMuestra = () => {
    if (activa !== pista || caja.querySelector('iframe')) return;
    caja.querySelector('.avance')?.remove();
    marcar(false);
    if (c.youtubeId) video(c, caja);
  };
  if (!c.muestra) return sinMuestra();
  caja.prepend(el('div', { className: 'avance' }, el('i')));
  audio.src = c.muestra;
  audio.onerror = sinMuestra;
  audio.play().catch((e) => { if (e.name === 'NotSupportedError') sinMuestra(); });
}

audio.addEventListener('play', () => marcar(true));
audio.addEventListener('pause', () => marcar(false));
audio.addEventListener('timeupdate', () => {
  const barra = activa?.li.querySelector('.avance i');
  if (barra && audio.duration) barra.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
});

const pistas = D.canciones.map((c) => {
  const num = el('span', { className: 'num' });
  const boton = el('button', { className: 'play', textContent: '▶', ariaLabel: `Escuchar ${c.titulo}` });
  const nivel = el('i');
  nivel.style.width = `${(suma(c) / mayor) * 100}%`;
  const li = el('li', { className: 'pista' },
    el('div', { className: 'fila' },
      num,
      el('img', { src: chica(c.portada), alt: '', loading: 'lazy', width: 56, height: 56 }),
      el('div', { className: 'info' },
        el('strong', { textContent: c.titulo, title: c.titulo }),
        el('span', { textContent: c.artistas }),
        el('div', { className: 'nivel' }, nivel)),
      el('div', { className: 'escuchas', title: entero.format(suma(c)) }, corto.format(suma(c)), el('small', { textContent: c.fecha.slice(0, 4) })),
      boton));
  const pista = { c, li, num, boton };
  boton.addEventListener('click', () => {
    if (activa !== pista) return abrir(pista);
    if (!c.muestra || li.querySelector('iframe')) return cerrar();
    if (audio.paused) audio.play(); else audio.pause();
  });
  return pista;
});

const destacadas = [...pistas].sort((a, b) => suma(b.c) - suma(a.c)).slice(0, 3);
$('destacados').append(...destacadas.map((p) => p.li));
const resto = pistas.filter((p) => !destacadas.includes(p));

function ordenar(por) {
  resto.sort((a, b) => (por === 'fecha' ? b.c.fecha.localeCompare(a.c.fecha) : suma(b.c) - suma(a.c)));
  resto.forEach((p, i) => (p.num.textContent = String(i + 4).padStart(2, '0')));
  $('pistas').append(...resto.map((p) => p.li));
  document.querySelectorAll('[data-orden]').forEach((b) => (b.ariaPressed = String(b.dataset.orden === por)));
}
document.querySelectorAll('[data-orden]').forEach((b) => b.addEventListener('click', () => ordenar(b.dataset.orden)));
ordenar('escuchas');

const fecha = D.actualizado ? new Date(D.actualizado).toLocaleDateString('es-AR', { day: 'numeric', month: 'numeric', year: 'numeric' }) : '';
$('pie').textContent = fecha ? `Spotify y YouTube · al ${fecha}` : P.nombre;

// Pasos y reseñas
$('listaPasos').append(...P.pasos.map((p) => el('li', {}, el('strong', { textContent: p.titulo }), el('span', { textContent: p.texto }))));
$('listaResenas').append(...P.resenas.map((r) => el('figure', {},
  el('figcaption', {},
    // Con foto en perfil.js se muestra la foto; si no, la inicial.
    r.foto ? el('img', { className: 'avatar', src: r.foto, alt: '', loading: 'lazy', width: 48, height: 48 })
      : el('span', { className: 'avatar', textContent: r.nombre[0], ariaHidden: 'true' }),
    el('div', {}, el('strong', { textContent: r.nombre }), enlace(`@${r.usuario}`, `https://www.instagram.com/${r.usuario}/`))),
  el('p', { className: 'estrellas', textContent: '★★★★★', role: 'img', ariaLabel: '5 de 5 estrellas' }),
  el('blockquote', { textContent: `“${r.texto}”` }))));

// Servicios
$('listaServicios').append(...P.servicios.map((s) => el('article', { className: 'servicio' },
  el('h3', { textContent: s.titulo }),
  el('p', { textContent: s.resumen }),
  el('ul', {}, ...s.incluye.map((i) => el('li', { textContent: i }))))));

// Tarjetas de servicios: entran una tras otra y un brillo sigue al cursor.
const tarjetas = [...$('listaServicios').children];
tarjetas.forEach((t, n) => {
  t.classList.add('espera');
  t.style.setProperty('--turno', `${n * 160}ms`);
  t.addEventListener('pointermove', (e) => {
    const r = t.getBoundingClientRect();
    t.style.setProperty('--x', `${e.clientX - r.left}px`);
    t.style.setProperty('--y', `${e.clientY - r.top}px`);
  });
  // En el celular se ven 4 puntos y el resto con "Ver todo".
  const puntos = t.querySelectorAll('li').length;
  if (puntos > 4) {
    const boton = el('button', { className: 'ver-todo', type: 'button', textContent: `Ver todo (${puntos})`, ariaExpanded: 'false' });
    boton.addEventListener('click', () => {
      const abierto = t.classList.toggle('abierto');
      boton.textContent = abierto ? 'Ver menos' : `Ver todo (${puntos})`;
      boton.ariaExpanded = String(abierto);
    });
    t.append(boton);
  }
  alVerse(t, () => t.classList.remove('espera'), 0.1);
});

// El humo se carga después que la página y solo se mueve mientras está a la vista.
addEventListener('load', () => {
  const vista = new IntersectionObserver((entradas) => entradas.forEach((e) => {
    if (e.isIntersecting) e.target.play().catch(() => {});
    else e.target.pause();
  }));
  document.querySelectorAll('.humo video').forEach((v) => vista.observe(v));
});

// Camino de "Cómo trabajamos": avanza con el cursor; sin cursor, al bajar la página.
{
  const camino = $('camino');
  const pasos = [...$('listaPasos').children];
  const ancho = matchMedia('(min-width: 861px)');
  const conCursor = matchMedia('(hover: hover)');
  const avanzar = (n) => {
    const p = Math.min(1, Math.max(0, n));
    camino.style.setProperty('--avance', p);
    camino.classList.toggle('andando', p > 0 && p < 1);
    // Cada paso se enciende cuando el camino llega a su número.
    pasos.forEach((li, i) => li.classList.toggle('hecho', p > 0 && p >= i / (pasos.length - 1) - 0.02));
  };
  const usaCursor = () => ancho.matches && conCursor.matches;
  camino.addEventListener('pointermove', (e) => {
    if (!usaCursor()) return;
    const r = camino.querySelector('.ruta').getBoundingClientRect();
    avanzar(Math.max(0.001, (e.clientX - r.left) / r.width));
  });
  const porScroll = () => {
    if (usaCursor()) return;
    const r = camino.querySelector('.ruta').getBoundingClientRect();
    avanzar((innerHeight * 0.7 - r.top) / r.height);
  };
  addEventListener('scroll', porScroll, { passive: true });
  addEventListener('resize', porScroll);
  porScroll();
}
