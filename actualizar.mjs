// Lee canciones.txt, busca datos y reproducciones de cada enlace y genera sitio/datos.js
//   node actualizar.mjs                      actualiza todo
//   node actualizar.mjs agregar <enlaces>    agrega una canción y actualiza
import { readFile, writeFile, appendFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ruta = (f) => fileURLToPath(new URL(f, import.meta.url));
const LISTA = ruta('./canciones.txt');
const SALIDA = ruta('./sitio/datos.js');
const PREFIJO = 'window.DATOS = ';
const ROLES = ['Productor', 'Mezcla', 'Máster', 'Beatmaker'];

const idSpotify = (u) => u.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]{22})/)?.[1];
const idYouTube = (u) => u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^ ]*&)?v=|shorts\/))([\w-]{11})/)?.[1];

function leerLinea(linea) {
  const [enlaces, roles] = linea.split('|');
  const cancion = { spotify: [], youtube: [], roles: ROLES, desconocidos: [] };
  if (roles?.trim()) cancion.roles = roles.split(',').map((r) => r.trim()).filter(Boolean);
  for (const u of enlaces.trim().split(/\s+/)) {
    if (idSpotify(u)) cancion.spotify.push(idSpotify(u));
    else if (idYouTube(u)) cancion.youtube.push(idYouTube(u));
    else cancion.desconocidos.push(u);
  }
  return cancion;
}

async function spotify(navegador, id) {
  const pagina = await navegador.newPage({ locale: 'es-ES' });
  try {
    await pagina.goto(`https://open.spotify.com/track/${id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    const contador = pagina.locator('[data-testid="playcount"]').first();
    await contador.waitFor({ timeout: 25000 });
    const n = Number((await contador.textContent()).replace(/\D/g, ''));
    const meta = await pagina.evaluate(() => {
      const m = (s) => document.querySelector(s)?.content || '';
      return {
        titulo: m('meta[property="og:title"]'),
        portada: m('meta[property="og:image"]'),
        fecha: m('meta[name="music:release_date"]'),
        artistas: m('meta[name="music:musician_description"]') || m('meta[property="og:description"]').split(' · ')[0],
      };
    });
    const ids = await pagina.locator('meta[name="music:musician"]').evaluateAll((ms) => ms.map((m) => m.content.split('/').pop()));
    return { ...meta, ids, n };
  } finally {
    await pagina.close();
  }
}

// La foto de perfil que el artista tiene hoy en Spotify.
async function artista(navegador, id) {
  const pagina = await navegador.newPage({ locale: 'es-ES' });
  try {
    await pagina.goto(`https://open.spotify.com/artist/${id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await pagina.locator('meta[property="og:image"]').waitFor({ state: 'attached', timeout: 25000 });
    return await pagina.evaluate(() => ({
      nombre: document.querySelector('meta[property="og:title"]').content,
      foto: document.querySelector('meta[property="og:image"]').content,
    }));
  } finally {
    await pagina.close();
  }
}

// Muestra de 30 segundos que Spotify publica para su reproductor. Solo se guarda el enlace.
async function muestra(id) {
  try {
    const r = await fetch(`https://open.spotify.com/embed/track/${id}`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    return (await r.text()).match(/"audioPreview":\{"url":"(https:[^"]+)"/)?.[1] || null;
  } catch {
    return null;
  }
}

async function youtube(id) {
  const clave = process.env.YOUTUBE_API_KEY;
  if (clave) {
    const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${id}&key=${clave}`);
    const v = (await r.json()).items?.[0];
    if (!v) throw new Error('video no encontrado');
    return { titulo: v.snippet.title, canal: v.snippet.channelTitle, fecha: v.snippet.publishedAt.slice(0, 10), n: Number(v.statistics.viewCount) };
  }
  const r = await fetch(`https://www.youtube.com/watch?v=${id}`, {
    headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'es', Cookie: 'SOCS=CAI' },
  });
  const html = await r.text();
  const texto = (re) => { const m = html.match(re); return m ? JSON.parse(`"${m[1]}"`) : ''; };
  // Si YouTube pide "confirmar que no eres un bot", el número sigue en originalViewCount.
  const vistas = html.match(/"viewCount":"(\d+)"/) || html.match(/"originalViewCount":"(\d+)"/);
  if (!vistas) throw new Error('YouTube no entregó las vistas');
  let oembed = {};
  if (!html.includes('"videoDetails":')) {
    const o = await fetch(`https://www.youtube.com/oembed?format=json&url=https://youtu.be/${id}`);
    if (o.ok) oembed = await o.json();
  }
  return {
    titulo: oembed.title || texto(/"videoDetails":\{"videoId":"[\w-]+","title":"((?:\\.|[^"\\])*)"/),
    canal: oembed.author_name || texto(/"author":"((?:\\.|[^"\\])*)"/),
    fecha: html.match(/"publishDate":"(\d{4}-\d{2}-\d{2})/)?.[1] || '',
    n: Number(vistas[1]),
  };
}

async function abrirNavegador() {
  // En tu PC usa Edge o Chrome ya instalados; en GitHub usa el Chromium de Playwright.
  for (const channel of ['msedge', 'chrome', undefined]) {
    try { return await chromium.launch({ channel }); } catch { /* probar el siguiente */ }
  }
  throw new Error('No encontré ningún navegador (Edge, Chrome o Chromium).');
}

async function datosAnteriores() {
  try {
    const t = await readFile(SALIDA, 'utf8');
    return JSON.parse(t.slice(t.indexOf(PREFIJO) + PREFIJO.length).replace(/;\s*$/, ''));
  } catch {
    return { canciones: [], cuentas: {}, historial: [] };
  }
}

async function actualizar() {
  const lineas = (await readFile(LISTA, 'utf8')).split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith('#'));
  const previo = await datosAnteriores();
  const cuentas = {}; // lo último conocido de cada enlace
  const fallos = [];
  const navegador = await abrirNavegador();

  async function consultar(clave, pedir) {
    if (cuentas[clave]) return cuentas[clave];
    for (let intento = 1; intento <= 2; intento++) {
      try {
        const d = await pedir();
        return (cuentas[clave] = d);
      } catch (e) {
        if (intento === 2) {
          const viejo = previo.cuentas?.[clave];
          fallos.push(`${clave}: ${e.message.split('\n')[0]}${viejo ? ' (se mantiene el número anterior)' : ''}`);
          if (viejo) return (cuentas[clave] = viejo);
        }
      }
    }
    return null;
  }

  const canciones = [];
  const usados = new Set(); // un mismo enlace nunca se cuenta dos veces
  const fotos = {}; // nombre en minúsculas -> foto de Spotify
  try {
    for (const [i, linea] of lineas.entries()) {
      const c = leerLinea(linea);
      c.desconocidos.forEach((u) => fallos.push(`Enlace no reconocido: ${u}`));
      const sp = [], yt = [];
      for (const id of c.spotify) if (!usados.has(id)) { usados.add(id); const d = await consultar(`sp:${id}`, () => spotify(navegador, id)); if (d) sp.push({ id, ...d }); }
      for (const id of c.youtube) if (!usados.has(id)) { usados.add(id); const d = await consultar(`yt:${id}`, () => youtube(id)); if (d) yt.push({ id, ...d }); }
      if (!sp.length && !yt.length) continue;
      const suma = (l) => l.reduce((t, x) => t + x.n, 0);
      const cancion = {
        titulo: sp[0]?.titulo || yt[0].titulo,
        artistas: sp[0]?.artistas || yt[0].canal.replace(/ - Topic$/, ''),
        portada: sp[0]?.portada || `https://i.ytimg.com/vi/${yt[0].id}/hqdefault.jpg`,
        fecha: sp[0]?.fecha || yt[0].fecha,
        roles: c.roles,
        spotifyId: sp[0]?.id || null,
        youtubeId: yt[0]?.id || null,
        muestra: sp.length ? (await muestra(sp[0].id)) || previo.canciones.find((x) => x.spotifyId === sp[0].id)?.muestra || null : null,
        spotify: suma(sp),
        youtube: suma(yt),
      };
      canciones.push(cancion);
      console.log(`[${i + 1}/${lineas.length}] ${cancion.titulo}: ${(cancion.spotify + cancion.youtube).toLocaleString('es-AR')}`);
    }

    const ids = new Set(Object.values(cuentas).flatMap((d) => d.ids || []));
    for (const id of ids) {
      try {
        const a = await artista(navegador, id);
        fotos[a.nombre.toLowerCase()] = a.foto;
      } catch {
        console.log(`No pude leer la foto del artista ${id}; se mantiene la anterior.`);
      }
    }
  } finally {
    await navegador.close();
  }

  if (!canciones.length) throw new Error('No se pudo leer ninguna canción; no se cambió nada.');

  const total = canciones.reduce((t, c) => t + c.spotify + c.youtube, 0);
  const hoy = new Date().toISOString().slice(0, 10);
  const historial = (previo.historial || []).filter((h) => h.dia !== hoy);
  // Un día con fallos sin número guardado daría un total falso: no entra en el historial.
  if (!fallos.some((f) => !f.includes('anterior') && !f.startsWith('Enlace'))) historial.push({ dia: hoy, total, canciones: canciones.length });

  const datos = { actualizado: new Date().toISOString(), canciones, fotos: { ...previo.fotos, ...fotos }, historial: historial.slice(-365), cuentas };
  await writeFile(SALIDA, `// Generado por actualizar.mjs: no editar a mano.\n${PREFIJO}${JSON.stringify(datos, null, 1)};\n`);
  console.log(`\nListo: ${canciones.length} canciones, ${total.toLocaleString('es-AR')} reproducciones.`);
  if (fallos.length) console.log(`\nAvisos:\n - ${fallos.join('\n - ')}`);
}

const [orden, ...enlaces] = process.argv.slice(2);
if (orden === 'agregar') {
  const c = leerLinea(enlaces.join(' '));
  if (c.desconocidos.length || !(c.spotify.length + c.youtube.length)) {
    console.error('Pega enlaces de canciones de Spotify (/track/...) o videos de YouTube.');
    process.exit(1);
  }
  await appendFile(LISTA, `\n${enlaces.join(' ').trim()}\n`);
  console.log('Canción agregada. Buscando números...\n');
}
await actualizar();
