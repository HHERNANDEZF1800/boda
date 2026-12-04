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
  fecha: "2027-01-23T17:00:00",       // usada por la cuenta regresiva
  fechaTexto: "Sábado 23 enero de 2027",

  frase: "Y en medio de todo, nos encontramos.",

  // Foto principal (portada y pantalla de entrada)
  portada: "assets/img/fotos/portada.jpg",

  /* ---------------- Los novios ----------------
     Un par de fotos de cada quien (puedes poner más de 2).
     Las fotos están en assets/img/fotos/ */
  perfiles: [
    {
      nombre: "Héctor",
      rol: "El novio",
      texto: "Unas líneas sobre él: lo que le apasiona, cómo es y qué lo hace sonreír. Texto de ejemplo.",
      fotos: ["assets/img/fotos/novio-1.jpg", "assets/img/fotos/novio-2.jpg"],
    },
    {
      nombre: "Xoch",
      rol: "La novia",
      texto: "Unas líneas sobre ella: lo que le apasiona, cómo es y qué la hace sonreír. Texto de ejemplo.",
      fotos: ["assets/img/fotos/novia-1.jpg", "assets/img/fotos/novia-2.jpg"],
    },
  ],

  /* ---------------- Historia (capítulos) ----------------
     Cada capítulo aparece en la sección "Nuestra historia".
     foto: ruta a la imagen (fotos en assets/img/fotos/) */
  historia: [
    {
      fecha: "2019",
      titulo: "Cómo nos conocimos",
      texto:
        "Aquí va el inicio de nuestra historia: el lugar, el momento y esa primera impresión que ninguno de los dos olvida. Este texto es de ejemplo y lo cambiaremos después.",
      foto: "assets/img/fotos/historia-1.jpg",
    },
    {
      fecha: "2020",
      titulo: "Nuestra primera cita",
      texto:
        "La primera cita, los nervios, la plática que se alargó hasta tarde y la certeza de que habría una segunda.",
      foto: "assets/img/fotos/historia-2.jpg",
    },
    {
      fecha: "2022",
      titulo: "Aventuras juntos",
      texto:
        "Viajes, mudanzas, risas y días difíciles que nos hicieron más fuertes. Cada paso, de la mano.",
      foto: "assets/img/fotos/historia-3.jpg",
    },
    {
      fecha: "2026",
      titulo: "La propuesta",
      texto:
        "Y un día, con el corazón acelerado, llegó la pregunta. La respuesta ya la saben.",
      foto: "assets/img/fotos/historia-4.jpg",
    },
  ],

  // Capítulo especial para la perrita
  mascota: {
    nombre: "Clamidio",   // TODO
    titulo: "Y la familia creció",
    texto:
      "Él llegó a nuestras vidas para enseñarnos que el amor también se mide en patitas. Experto en siestas, cobijas y en robarse el corazón de todos. Por supuesto, estará presente en este gran día.",
    foto: "assets/img/perrita.jpg",
  },

  /* ---------------- El gran día ---------------- */
  eventos: [
    {
      tipo: "Ceremonia religiosa",
      hora: "Horario por confirmar",           // TODO: hora de la misa
      lugar: "Parroquia y Exconvento San Agustín de Hipona",
      direccion: "Calz. de los Agustinos s/n, Centro, 55870 Acolman de Nezahualcóyotl, Méx.",
      coords: [19.6323706, -98.9128511],       // para el mapa embebido
      mapa: "https://maps.app.goo.gl/w1bqaFayqfpEskus7",
      foto: "assets/img/iglesia-acolman.jpg",
      credito: "Foto: Wonkadav · CC BY-SA 4.0 · Wikimedia Commons",
    },
    {
      tipo: "Comida y fiesta",
      hora: "Horario por confirmar",           // TODO: hora de la recepción
      lugar: "Ex Hacienda San Pedro",
      direccion: "Manzana 041, 55894 Acolman de Nezahualcóyotl, Méx.",
      coords: [19.6234492, -98.8911685],
      mapa: "https://maps.app.goo.gl/k78rkhhEX2Z8VBJH8",
      foto: "assets/img/hacienda-san-pedro.svg", // TODO: reemplazar por foto real (.jpg)
    },
  ],

  vestimenta: {
    codigo: "Formal",
    nota: "Te sugerimos tonos de nuestra paleta. Por favor reserva el blanco y marfil para la novia.",
  },

  galeria: [
    "assets/img/fotos/galeria-1.jpg",
    "assets/img/fotos/galeria-2.jpg",
    "assets/img/fotos/galeria-3.jpg",
    "assets/img/fotos/galeria-4.jpg",
    "assets/img/fotos/galeria-5.jpg",
    "assets/img/fotos/galeria-6.jpg",
    "assets/img/fotos/galeria-7.jpg",
    "assets/img/fotos/galeria-8.jpg",
    "assets/img/fotos/galeria-9.jpg",
  ],

  /* ---------------- Música ----------------
     Si pones un archivo (ej. "assets/audio/cancion.mp3") se reproduce en loop.
     Si se deja vacío, suena una melodía ambiental generada en el navegador. */
  musica: "",

  /* ---------------- RSVP / Google Sheets ----------------
     Pega aquí la URL del Web App de Apps Script (ver apps-script/LEEME.md).
     Mientras esté vacío, la página funciona en MODO DEMO con los códigos
     de abajo y guarda las respuestas sólo en este navegador. */
  rsvpEndpoint: "",
  fechaLimiteRsvp: "23 de enero de 2027",
  maxExtras: 4, // máximo de personas adicionales que se pueden solicitar

  demoInvitados: {
    DEMO01: { nombre: "Familia Ejemplo", pases: 2 },
    DEMO02: { nombre: "Juan Pérez", pases: 2 },
  },
};
