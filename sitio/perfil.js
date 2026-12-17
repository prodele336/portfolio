// TUS DATOS: cambia los textos entre comillas y guarda.
window.PERFIL = {
  nombre: 'Prod Ele',
  titular: 'Productor musical',
  ubicacion: 'Buenos Aires, Argentina',
  desde: 2019,
  cancionesTrabajadas: '+200',
  intro: 'Beats a medida, producción de voces, mezcla y máster. De tu habitación a Spotify y YouTube.',
  foto: 'img/ele.jpg',
  // Las fotos de artistas salen solas de Spotify. Para forzar otra: 'Nombre': 'img/archivo.jpg'
  fotosArtistas: {},
  contacto: 'https://wa.link/7opx9o',
  redes: [
    { icono: 'tiktok', texto: 'TikTok', usuario: '@prod.ele', url: 'https://www.tiktok.com/@prod.ele' },
    { icono: 'instagram', texto: 'Producciones', usuario: '@ele.prod', url: 'https://www.instagram.com/ele.prod/' },
    { icono: 'instagram', texto: 'Mentorías', usuario: '@ele.mixing', url: 'https://www.instagram.com/ele.mixing/' },
    { icono: 'youtube', texto: 'YouTube', usuario: '@Prod_ELE', url: 'https://www.youtube.com/@Prod_ELE' },
  ],
  pasos: [
    { titulo: 'Me escribís', texto: 'Me contás tu idea por WhatsApp.' },
    { titulo: 'Definimos el sonido', texto: 'Elegimos referencias y acordamos los detalles.' },
    { titulo: 'Recibís tu tema', texto: 'Listo para publicar, con revisiones incluidas.' },
  ],
  resenas: [
    { nombre: 'Mati', usuario: 'matiixil', foto: 'img/resenas/matiixil.jpg', texto: 'Es un placer trabajar contigo hermano, súper bueno el sonido y muy atento' },
    { nombre: 'Michigal', usuario: 'michiigal', foto: 'img/resenas/michiigal.jpg', texto: 'Mis temas quedaron como los tenía en mente, una locura! eres un productor excelente' },
    { nombre: 'Gaby', usuario: 'gaby_riboldii', foto: 'img/resenas/gaby_riboldii.jpg', texto: 'Sos un genio amigo, las voces quedaron joya! y siempre atento a los cambios que pedía' },
  ],
  // Nombres que sos vos: no aparecen en "Trabajé con".
  alias: ['Prod Ele', 'ELE', 'Prod. ELE 336'],
  servicios: [
    {
      titulo: 'Mezcla y máster vocal',
      resumen: 'Edición de voces, mezcla y máster listos para publicar.',
      incluye: ['Videollamada para entender el proyecto', 'Guía para grabar en tu home studio', 'Afinación y ajuste de tiempos', 'Mezcla de voces e integración con el beat', 'Versiones instrumental, acapella y performance', 'Clip de 15 segundos masterizado para promocionar', 'Devolución de tu toma antes de mezclar', 'Video vertical con portada y onda de audio', '10% de descuento en tu segundo tema', '2 revisiones · entrega en hasta 10 días'],
    },
    {
      titulo: 'Beat exclusivo',
      resumen: 'Hecho a la medida de tu voz, con el 100% de los derechos de master a tu nombre.',
      incluye: ['Beat en WAV de alta calidad', 'Stems por pistas separadas', 'Versión corta para TikTok y Reels', 'Ajuste de tono y BPM a tu voz', 'Definimos el sonido juntos con 2 o 3 temas de referencia', 'Video vertical con portada y onda de audio', '10% de descuento en tu segundo tema', 'Versión para shows en vivo', 'Licencia legal de exclusividad para el artista', 'Seguimiento por WhatsApp', '2 revisiones · entrega en hasta 10 días'],
    },
    {
      titulo: 'Producción completa',
      resumen: 'Tu canción de principio a fin: beat, voces, mezcla y máster.',
      incluye: ['Beat exclusivo a medida', 'Producción y edición de voces', 'Máster e instrumental en WAV', '100% de los derechos de master a tu nombre', '4 revisiones · entrega en hasta 15 días'],
    },
  ],
};
