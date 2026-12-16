// TUS DATOS: cambia los textos entre comillas y guarda.
window.PERFIL = {
  nombre: 'Prod Ele',
  titular: 'Productor musical',
  ubicacion: 'Buenos Aires, Argentina',
  desde: 2021,
  intro: 'Beats a medida, producción de voces, mezcla y máster. De tu habitación a Spotify y YouTube.',
  foto: 'img/ele.jpg',
  // Fotos de artistas en "Trabajé con". El nombre debe coincidir con el de Spotify o YouTube.
  fotosArtistas: {
    'The La Planta': 'img/la-planta.webp',
    'Roze Oficial': 'img/roze.webp',
    'Amigo de Artistas': 'img/amigo-de-artistas.webp',
    'Callejero Fino': 'img/callejero-fino.webp',
    'Kaleb Di Masi': 'img/kaleb.webp',
    'Klim': 'img/klim.webp',
  },
  contacto: 'https://www.instagram.com/ele.prod/',
  enlaces: [
    { texto: 'Instagram', url: 'https://www.instagram.com/ele.prod/' },
    { texto: 'Mentorías', url: 'https://www.instagram.com/ele.mixing/' },
  ],
  // Nombres que sos vos: no aparecen en "Trabajé con".
  alias: ['Prod Ele', 'ELE', 'Prod. ELE 336'],
  servicios: [
    {
      titulo: 'Mezcla y máster vocal',
      resumen: 'Edición de voces, mezcla y máster listos para publicar.',
      incluye: ['Videollamada para entender el proyecto', 'Guía para grabar en tu home studio', 'Afinación y ajuste de tiempos', 'Mezcla de voces e integración con el beat', '2 revisiones · entrega en hasta 10 días'],
    },
    {
      titulo: 'Beat exclusivo',
      resumen: 'Hecho a la medida de tu voz, con el 100% de los derechos de master a tu nombre.',
      incluye: ['Beat en WAV de alta calidad', 'Versión para shows en vivo', 'Documento firmado por ambos', 'Seguimiento por WhatsApp', '2 revisiones · entrega en hasta 10 días'],
    },
    {
      titulo: 'Producción completa',
      resumen: 'Tu canción de principio a fin: beat, voces, mezcla y máster.',
      incluye: ['Beat exclusivo a medida', 'Producción y edición de voces', 'Máster e instrumental en WAV', '100% de los derechos de master a tu nombre', '4 revisiones · entrega en hasta 15 días'],
    },
  ],
};
