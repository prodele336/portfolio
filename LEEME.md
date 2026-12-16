# Portfolio de Prod Ele

## Ver la web
Abre `sitio/index.html` con doble clic.

## Agregar una canción
Doble clic en `Agregar cancion.bat` y pega los enlaces (Spotify, YouTube o ambos).
También puedes escribirlos en `canciones.txt`: una canción por línea.

## Actualizar las reproducciones
Doble clic en `Actualizar numeros.bat`. Tarda un par de minutos.

## Cambiar textos, foto o servicios
Edita `sitio/perfil.js`.

## Subir tus cambios
Después de agregar canciones o cambiar textos en tu PC, doble clic en `Publicar cambios.bat`.

## Fotos de artistas
Se toman solas del perfil de cada artista en Spotify y se renuevan en cada actualización.

## Publicar en internet con actualización diaria (gratis, con GitHub)
1. Crea un repositorio en GitHub y sube esta carpeta a la rama `main` (sin `node_modules`).
2. En el repositorio: Settings → Pages → Source: **GitHub Actions**.
3. Listo: se publica solo y actualiza las cifras cada día. Para agregar una canción,
   edita `canciones.txt` en la web de GitHub y guarda.

Si YouTube bloquea las consultas desde GitHub, crea una clave gratuita de
"YouTube Data API v3" y guárdala como secreto `YOUTUBE_API_KEY` en el repositorio.

## Límites
- Las cifras salen de las páginas públicas de Spotify y YouTube. Si cambian su diseño,
  el lector puede dejar de funcionar; en ese caso se conserva el último número conocido.
- El crecimiento y el gráfico aparecen cuando haya cifras de al menos dos días distintos.
