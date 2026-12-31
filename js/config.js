/* ==========================================================================
   CONFIGURACIÓN DE LA BODA
   Todo el contenido editable vive aquí. Cambia textos, fechas y fotos
   sin tocar el resto del código.
   ========================================================================== */
window.BODA = {
  novios: {
    el: "Héctor",
    ella: "Xoch",      // TODO: nombre de tu novia
    iniciales: "H & X",
  },

  // Fecha y hora de la ceremonia (formato ISO, hora local)
  fecha: "2027-01-23T15:00:00",       // usada por la cuenta regresiva
  fechaTexto: "Sábado 23 de enero de 2027",

  frase: "De todos los caminos posibles, el mejor fue el que nos llevó el uno al otro.",

  // Foto de la portada (sección "Inicio", al entrar al sitio)
  portada: "assets/img/fotos/portada-hero.jpg",
  // Foto de la pantalla de entrada (antes de abrir la invitación); distinta a la portada
  entrada: "assets/img/fotos/entrada.jpg",

  /* ---------------- Los novios ----------------
     Un par de fotos de cada quien (puedes poner más de 2).
     Las fotos están en assets/img/fotos/ */
  perfiles: [
    {
      nombre: "Héctor",
      rol: "El novio",
      texto: "Amante de las motos y de todo lo que tenga motor. Puede pasar horas hablando de autos, pero desde que la conoció, su tema favorito es ella. Tranquilo, curioso y siempre listo para la siguiente rodada… ahora con copiloto para toda la vida.",
      fotos: ["assets/img/fotos/novio-v2-1.jpg", "assets/img/fotos/novio-v2-2.jpg", "assets/img/fotos/novio-v2-3.jpg"],
    },
    {
      nombre: "Xoch",
      rol: "La novia",
      texto: "Apasionada de la medicina y del estudio: cuida a los demás con el mismo corazón con el que ama. Le encanta manejar sin prisa, descubrir lugares nuevos y empezar el día con ejercicio. Fuerte, dulce y valiente, es la persona con la que él quiere recorrer cada kilómetro.",
      fotos: ["assets/img/fotos/novia-v2-1.jpg", "assets/img/fotos/novia-v2-2.jpg", "assets/img/fotos/novia-v2-3.jpg"],
    },
  ],

  /* ---------------- Historia (capítulos) ----------------
     Cada capítulo aparece en la sección "Nuestra historia".
     foto: ruta a la imagen (fotos en assets/img/fotos/) */
  historia: [
    {
      fecha: "Marzo 2017",
      titulo: "Cómo nos conocimos",
      texto:
        "Fue en marzo de 2017. Ninguno de los dos lo estaba buscando, pero bastó una plática para sentir que algo había cambiado. A veces la vida te pone a la persona correcta en el momento justo, y tú solo tienes que darte cuenta.",
      foto: "assets/img/fotos/historia-1.jpg",
    },
    {
      fecha: "Julio 2017",
      titulo: "Nuestra primera cita",
      texto:
        "Llegó julio y con él, la primera cita. Hubo nervios, risas y una plática que no quería terminar. Esa noche los dos volvimos a casa con la misma certeza: habría una segunda, y muchas más.",
      foto: "assets/img/fotos/galeria-4.jpg",
    },
    {
      fecha: "Desde 2017",
      titulo: "Aventuras juntos",
      texto:
        "Desde entonces hemos sumado kilómetros: carreteras, montañas, lugares nuevos y días de estudio y desvelo. Él al volante o en la moto, ella eligiendo el próximo destino. Aprendimos que no importa el camino, siempre que sea juntos.",
      foto: "assets/img/fotos/historia-aventura.jpg",
    },
    {
      fecha: "Enero 2026",
      titulo: "La propuesta",
      texto:
        "En enero de 2026, con nervios y el corazón en la mano, llegó la pregunta más importante de nuestras vidas. Ella dijo que sí, y desde ese día no hemos dejado de contar los días para este momento.",
      foto: "assets/img/fotos/historia-propuesta.jpg",
    },
  ],

  // Capítulo especial para la perrita
  mascota: {
    nombre: "Clamidio",   // TODO
    titulo: "Y la familia creció",
    texto:
      "Él llegó a nuestras vidas para enseñarnos que el amor también se mide en patitas. Experto en siestas, cobijas y en robarse el corazón de todos. Por supuesto, estará presente en este gran día.",
    fotos: [
      "assets/img/fotos/clamidio-1.jpg",
      "assets/img/fotos/clamidio-2.jpg",
      "assets/img/fotos/clamidio-3.jpg",
      "assets/img/fotos/clamidio-4.jpg",
      "assets/img/fotos/clamidio-5.jpg",
      "assets/img/fotos/clamidio-6.jpg",
      "assets/img/fotos/clamidio-7.jpg",
      "assets/img/fotos/clamidio-8.jpg",
      "assets/img/fotos/clamidio-9.jpg",
      "assets/img/fotos/clamidio-10.jpg",
      "assets/img/fotos/clamidio-11.jpg",
      "assets/img/fotos/clamidio-12.jpg",
      "assets/img/fotos/clamidio-13.jpg",
      "assets/img/fotos/clamidio-14.jpg",
      "assets/img/fotos/clamidio-15.jpg",
    ],
  },

  /* ---------------- Padres y padrinos ----------------
     † delante del nombre = en memoria (se dibuja una cruz). Para agregar más padrinos, suma otro bloque a `padrinos`. */
  padres: [
    {
      de: "Padres del novio",
      hijo: "Héctor Omar Hernández Franco",
      nombres: ["Santos Hernández Bautista", "Reyna Franco Franco"],
    },
    {
      de: "Padres de la novia",
      hijo: "Xochitl Cuevas Guerrero",
      nombres: ["† José Antonio Cuevas Fuentes", "† Laura Guerrero Ramírez"],
    },
  ],
  padrinos: [
    {
      tipo: "Padrinos de Velación",
      nombres: ["Jerónimo Mejia Villagrán", "Verónica Alejandra Guerrero Ramírez"],
    },
  ],

  /* ---------------- Mesa de regalos ---------------- */
  regalos: {
    mensaje: "Tu presencia en nuestra boda es el mejor regalo. Si deseas tener un detalle con nosotros, te ofrecemos las siguientes opciones:",
    liverpool: {
      codigo: "60086215", // número de evento (vacío = "Próximamente")
      url: "https://mesaderegalos.liverpool.com.mx/milistaderegalos/60086215",
      qr: "assets/img/qr-liverpool.svg", // si cambia la url, regenerar: qrencode -t SVG -o <archivo> "<url>"
    },
    sobres: "El día del evento podrás entregar tu regalo en efectivo en un sobre que te proporcionaremos.",
  },

  /* ---------------- El gran día ---------------- */
  eventos: [
    {
      tipo: "Ceremonia religiosa",
      hora: "15:00 horas",
      lugar: "Parroquia y Exconvento San Agustín de Hipona",
      direccion: "Calz. de los Agustinos s/n, Centro, 55870 Acolman de Nezahualcóyotl, Méx.",
      coords: [19.6323706, -98.9128511],       // para el mapa embebido
      mapa: "https://maps.app.goo.gl/w1bqaFayqfpEskus7",
      foto: "assets/img/iglesia-acolman.jpg",
      credito: "Foto: Wonkadav · CC BY-SA 4.0 · Wikimedia Commons",
    },
    {
      tipo: "Comida y fiesta",
      hora: "16:00 horas",
      lugar: "Ex Hacienda San Pedro",
      direccion: "Manzana 041, 55894 Acolman de Nezahualcóyotl, Méx.",
      coords: [19.6234492, -98.8911685],
      mapa: "https://maps.app.goo.gl/k78rkhhEX2Z8VBJH8",
      foto: "assets/img/hacienda-san-pedro.svg", // TODO: reemplazar por foto real (.jpg)
    },
  ],

  vestimenta: {
    codigo: "Formal",
    nota: "Nos encantaría verte en los tonos de nuestra paleta. Con cariño, te pedimos reservar el blanco y el marfil para la novia.",
  },

  galeria: [
    "assets/img/fotos/galeria-pareja-1.jpg",
    "assets/img/fotos/galeria-pareja-2.jpg",
    "assets/img/fotos/galeria-1.jpg",
    "assets/img/fotos/galeria-2.jpg",
    "assets/img/fotos/galeria-3.jpg",
    "assets/img/fotos/historia-2.jpg",
    "assets/img/fotos/galeria-5.jpg",
    "assets/img/fotos/galeria-6.jpg",
    "assets/img/fotos/galeria-7.jpg",
    "assets/img/fotos/galeria-8.jpg",
    "assets/img/fotos/galeria-9.jpg",
  ],

  /* ---------------- Música ----------------
     Si pones un archivo (ej. "assets/audio/cancion.mp3") se reproduce en loop.
     Si se deja vacío, suena una melodía ambiental generada en el navegador. */
  // Salut d'amour (Elgar), interpretada por Emanuel Salvador y Pau Casan (2011) · CC BY 3.0 · Wikimedia Commons
  // La licencia exige el crédito: está en el pie de página de index.html (cambiarlo si cambia la canción).
  musica: "assets/audio/salut-d-amour.mp3",

  /* ---------------- RSVP / Google Sheets ----------------
     Pega aquí la URL del Web App de Apps Script (ver apps-script/LEEME.md).
     Mientras esté vacío, la página funciona en MODO DEMO con los códigos
     de abajo y guarda las respuestas sólo en este navegador. */
  rsvpEndpoint: "https://script.google.com/macros/s/AKfycbxtKMqMYAntEqu15mMacbBgcmLMOi3dtXMqP-rrrGtMamH2x-0GxiBUAE8P14tQ9AD-RQ/exec",

  /* ---------------- Fotos de los invitados ----------------
     Los invitados suben fotos desde la página con su código; el Apps Script
     las guarda en la carpeta de Drive (FOTOS_FOLDER_ID en Code.gs).
     Los invitados nunca ven la carpeta, así que no pueden borrar nada.
     false = se oculta el botón. */
  subirFotos: true,
  maxFotos: 30, // fotos por envío
  fechaLimiteRsvp: "10 de enero de 2027",
  // Segunda etapa (una semana antes): la página pide reconfirmar a partir de esta fecha.
  // Debe coincidir con RECONFIRMACION_DESDE en apps-script/Code.gs.
  reconfirmacionDesde: "2027-01-16T00:00:00-06:00",
  maxAcompanantes: 3, // tope por invitación: el invitado + 3 (incluye adicionales solicitados)
  maxExtras: 3, // máximo de personas adicionales que se pueden solicitar

  demoInvitados: {
    DEMO01: { nombre: "Familia Ejemplo", pases: 2 },
    DEMO02: { nombre: "Juan Pérez", pases: 2 },
    DEMO03: { nombre: "Familia Prueba", pases: 4 },
  },
};
