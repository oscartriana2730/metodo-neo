/* ============================================================
   CONFIGURACIÓN DE LA LANDING · cambia aquí tus datos
   La usan la página principal (vsl/) y la de agenda (vsl/agendar/).
   ============================================================ */
window.NEO_CONFIG = {

  // Tu VSL: enlace de YouTube, Vimeo, Wistia (iframe) o archivo .mp4. Vacío = recuadro de ejemplo.
  vsl: "",
  vslPoster: "",

  // Página de confirmación (vsl/confirmada/): video corto que ve la persona después de agendar.
  confirmacion: {
    video: "",                   // YouTube, Vimeo, Wistia o .mp4
    formatoVideo: "16/9",        // "16/9" horizontal o "9/16" vertical
    minutos: 3                   // se muestra en el título: "video de 3 minutos"
  },

  // Preguntas frecuentes con video. Salen en la landing y en la página de confirmación.
  // video: enlace de YouTube, Vimeo, Wistia o .mp4. Vacío = "Video en camino".
  faq: [
    { pregunta: "¿Qué hago exactamente en este trabajo?",   video: "", formato: "16/9" },
    { pregunta: "¿Necesito saber inglés?",                  video: "", formato: "16/9" },
    { pregunta: "Nunca he vendido nada. ¿Puedo hacerlo?",   video: "", formato: "16/9" },
    { pregunta: "¿Cuánto tiempo necesito al día?",          video: "", formato: "16/9" },
    { pregunta: "¿Cómo y cuánto me pagan?",                 video: "", formato: "16/9" },
    { pregunta: "¿Ustedes me ayudan a conseguir el trabajo?", video: "", formato: "16/9" },
    { pregunta: "¿Cómo sé que esto es real?",               video: "", formato: "16/9" },
    { pregunta: "¿Qué necesito para empezar?",              video: "", formato: "16/9" },
    { pregunta: "¿Qué pasa después de aplicar?",            video: "", formato: "16/9" }
  ],

  // Preguntas de la landing principal, en acordeón. Cada una muestra su respuesta escrita.
  // El video es opcional: se toma de la lista "faq" de arriba cuando "videoDe" coincide con
  // el texto de esa pregunta, o de "video" si pones un enlace aquí. Sin video, solo sale el texto.
  preguntasLanding: [
    { pregunta: "¿Qué hace exactamente un closer?", videoDe: "¿Qué hago exactamente en este trabajo?",
      respuesta: "Atiende por videollamada a personas que ya mostraron interés en el programa o servicio de una empresa. Las escucha, entiende qué necesitan y las ayuda a decidir si esa solución es para ellas." },
    { pregunta: "¿Necesito saber inglés?", videoDe: "¿Necesito saber inglés?",
      respuesta: "No. Te preparamos para trabajar con empresas que atienden clientes de habla hispana, así que las llamadas son en español." },
    { pregunta: "¿Puedo empezar sin experiencia?", videoDe: "Nunca he vendido nada. ¿Puedo hacerlo?",
      respuesta: "Sí. La formación empieza desde cero. Primero hacemos un diagnóstico de tus habilidades de comunicación para saber cuál es tu punto de partida." },
    { pregunta: "¿Cómo y cuánto me pagan?", videoDe: "¿Cómo y cuánto me pagan?",
      respuesta: "Cada empresa define su modelo. Lo más común es ganar una comisión por cada venta que cierras, y algunas también ofrecen un pago fijo. Tus ingresos dependen de la empresa, de la oferta y de tu desempeño: no hay un monto garantizado." },
    { pregunta: "¿Me ayudan a encontrar oportunidades laborales?", videoDe: "¿Ustedes me ayudan a conseguir el trabajo?",
      respuesta: "Sí. Preparas tu perfil y tus entrevistas con nosotros, accedes a nuestra bolsa de empleo y aprendes a buscar ofertas. Si destacas en el entrenamiento, te presentamos directamente a empresas. La contratación siempre la decide cada empresa." },
    { pregunta: "¿Cómo funciona el entrenamiento?",
      respuesta: "Son 9 semanas con 3 clases en vivo por semana, 27 sesiones en total. Practicas con tu mentor, recibes retroalimentación y al final presentas un examen para certificarte." },
    { pregunta: "¿Cuánto tiempo necesito?", videoDe: "¿Cuánto tiempo necesito al día?",
      respuesta: "Necesitas asistir a las 3 clases en vivo de la semana y sacar un rato para practicar. No tienes que renunciar a tu trabajo actual para formarte." },
    { pregunta: "¿Qué necesito para empezar?", videoDe: "¿Qué necesito para empezar?",
      respuesta: "Un computador, internet estable, audífonos con micrófono y disposición para practicar cada semana." },
    { pregunta: "¿Cómo sé que esto es real?", videoDe: "¿Cómo sé que esto es real?",
      respuesta: "En esta página ves a personas con nombre y apellido contando su historia en video. Y en la sesión de orientación puedes hacer todas tus preguntas antes de tomar una decisión." },
    { pregunta: "¿Qué sucede después de aplicar?", videoDe: "¿Qué pasa después de aplicar?",
      respuesta: "Respondes unas preguntas cortas y, si tu perfil encaja, eliges el día y la hora de tu sesión de orientación por Google Meet. Si no es el momento, te compartimos contenido gratuito para que avances." }
  ],

  // Preguntas de la página de confirmación (vsl/confirmada/), en este orden. La respuesta y el
  // video se toman de "preguntasLanding": "igualA" es el texto de la pregunta de esa lista.
  preguntasConfirmacion: [
    { pregunta: "¿Puedo empezar sin experiencia?",                        igualA: "¿Puedo empezar sin experiencia?" },
    { pregunta: "¿Necesito saber inglés?",                                igualA: "¿Necesito saber inglés?" },
    { pregunta: "¿Cómo funciona el entrenamiento?",                       igualA: "¿Cómo funciona el entrenamiento?" },
    { pregunta: "¿Cómo me ayudan a encontrar oportunidades laborales?",   igualA: "¿Me ayudan a encontrar oportunidades laborales?" },
    { pregunta: "¿Cómo se generan ingresos siendo closer?",               igualA: "¿Cómo y cuánto me pagan?" },
    { pregunta: "¿Qué necesito para comenzar?",                           igualA: "¿Qué necesito para empezar?" },
    { pregunta: "¿Qué hace exactamente un closer?",                       igualA: "¿Qué hace exactamente un closer?" },
    { pregunta: "¿Cuánto tiempo necesito?",                               igualA: "¿Cuánto tiempo necesito?" },
    { pregunta: "¿Cómo sé que esto es real?",                             igualA: "¿Cómo sé que esto es real?" }
  ],

  // Medición. Pega tus IDs cuando los tengas; vacíos no cargan nada.
  medicion: {
    ga4: "",                     // por ejemplo "G-XXXXXXXXXX"
    metaPixel: ""                // el número de tu píxel de Meta
  },

  // Logros reales de alumnos para la cinta que se mueve en la página de confirmación.
  logros: [
    "Duvan pagó de contado un viaje a San Andrés con su familia",
    "Yuli llegó a facturar US$5.000 en un solo mes",
    "Sergio fue el mejor del equipo a los 2 meses de empezar",
    "Camila supera los US$5.000 mensuales en comisiones",
    "Henry va de primero en el equipo de su empresa",
    "Luz cerró una venta de US$2.500 de contado",
    "Yuli pasó de closer a líder de equipo",
    "Duvan pasó de ganar US$600 al mes a trabajar desde casa",
    "Deissy hoy cierra ventas de alto valor con confianza",
    "Ingrid aprendió en meses lo que no había aprendido en años",
    "Laura aprendió a vender high ticket ayudando de verdad"
  ],

  // Botón "Quiero aplicar"
  cta: {
    texto: "Quiero aplicar",
    nota: "Aplicar toma menos de 2 minutos.",
    mostrarDespuesDe: 0          // segundos antes de mostrar el botón de arriba (0 = siempre visible)
  },

  // Hoja de cálculo "Prospectos landing VSL": pega aquí la URL /exec del Apps Script.
  hoja: {
    url: "https://script.google.com/macros/s/AKfycbylIy3VyWMKmTqyjdkohOuCivo-FCgWUGmWgVl06mPXwQOgqma4xNQ4Xb3hS2Prv02g7A/exec",
    token: "neo-vsl-2026"        // igual que TOKEN en integraciones/hoja-prospectos.gs
  },

  // Cal.com: el enlace de tu tipo de evento, por ejemplo "https://cal.com/oscar-triana/llamada".
  agenda: "https://cal.com/oscar-triana-1md5qn/llamada-de-evaluacion",

  // País que aparece por defecto en el teléfono (código ISO de 2 letras).
  paisPorDefecto: "co",

  // Si el prospecto queda como COLD no ve el calendario: va a la página vsl/siguiente-paso/
  // con tu video explicando por qué no agendamos, y debajo el botón al contenido gratuito.
  contenidoGratuito: {
    video: "",                   // tu video explicativo (YouTube, Vimeo, Wistia o .mp4)
    formatoVideo: "16/9",        // "16/9" horizontal o "9/16" vertical (grabado con el celular)
    url: "https://www.youtube.com/watch?v=hmJNCjsNmIU",   // contenido gratuito de YouTube (botón)
    boton: "Ver contenido gratuito"
  },

  // Preguntas del formulario, en orden. "columna" debe ser igual al encabezado en la hoja.
  // "resumen" es la etiqueta con la que aparece la respuesta en el párrafo para el closer.
  // Una opción puede ser texto, o { texto, puntos, abreCampo } cuando necesita algo más:
  //   puntos    → solo en las preguntas que califican (califica: "urgencia" o "inversion")
  //   abreCampo → muestra una caja para escribir cuando la eligen
  preguntas: [
    {
      columna: "¿A qué te dedicas hoy?",
      resumen: "Situación laboral",
      titulo: "¿A qué te dedicas hoy?",
      opciones: ["Tengo un empleo", "Trabajo por mi cuenta", "Estoy sin empleo", "Estudio", "Estudio y trabajo", "Otra situación"]
    },
    {
      columna: "Ingreso mensual actual",
      resumen: "Ingresos mensuales",
      titulo: "¿Cuál es tu promedio de ingresos mensuales?",
      ayuda: "En dólares. Nos ayuda a entender tu punto de partida.",
      opciones: ["Actualmente no genero ingresos", "Menos de US$500", "Entre US$500 y 1.000", "Entre US$1.000 y 2.000", "Más de US$2.000"]
    },
    {
      columna: "Experiencia en ventas",
      resumen: "Experiencia en ventas",
      titulo: "¿Has trabajado en ventas antes?",
      opciones: ["No, nunca", "Sí, en ventas presenciales", "Sí, por teléfono o por internet", "Sí, como closer de ventas"]
    },
    {
      columna: "Horas por semana",
      resumen: "Tiempo disponible",
      titulo: "¿Cuántas horas a la semana le podrías dedicar?",
      opciones: ["Menos de 5 horas", "Entre 5 y 8 horas", "Entre 8 y 10 horas", "Más de 10 horas"]
    },
    {
      columna: "¿Por qué ahora?",
      resumen: "Objetivo",
      titulo: "¿Por qué quieres empezar ahora?",
      opciones: [
        "Trabajar desde casa y tener más libertad",
        "Aumentar mis ingresos actuales",
        "Cambiar de profesión",
        "Conseguir una oportunidad laboral",
        "Mejorar mis habilidades comerciales",
        { texto: "Otro objetivo", abreCampo: true, placeholder: "Cuéntanos cuál es tu objetivo" }
      ]
    },
    {
      columna: "¿Cuándo quiere comenzar?",
      resumen: "Quiere comenzar",
      titulo: "Si descubres que este entrenamiento es adecuado para ti, ¿cuándo te gustaría comenzar?",
      califica: "urgencia",
      opciones: [
        { texto: "Lo antes posible", puntos: 30 },
        { texto: "En los próximos 30 días", puntos: 25 },
        { texto: "En los próximos 2 o 3 meses", puntos: 15 },
        { texto: "Por ahora solo estoy explorando opciones", puntos: 0 }
      ]
    },
    {
      columna: "Disposición a invertir",
      resumen: "Capacidad de inversión",
      titulo: "Si durante la llamada descubrimos que el Método NEO es adecuado para ti, ¿estás en condiciones de invertir en tu formación profesional?",
      califica: "inversion",
      opciones: [
        { texto: "Sí, cuento con los recursos para invertir", puntos: 70 },
        { texto: "Sí, si existen facilidades de pago", puntos: 60 },
        { texto: "Necesito conocer el precio para tomar una decisión", puntos: 40 },
        { texto: "Necesito ahorrar antes de poder invertir", puntos: 15 },
        { texto: "Actualmente no tengo capacidad de inversión", puntos: 0 }
      ]
    }
  ],

  // Calificación de prospectos (máximo 100 = urgencia 30 + inversión 70).
  // Estados de más caliente a más frío: HOT, WARM, NURTURE, COOL, COLD.
  // Solo las preguntas con "califica" suman puntos; las demás son informativas.
  calificacion: {
    // de mayor a menor: el primer rango cuyo "desde" alcance el puntaje es el que aplica
    niveles: [
      { estado: "HOT",     desde: 90, llamada: true,  accion: "Prioridad alta: contactar y confirmar la llamada cuanto antes." },
      { estado: "WARM",    desde: 70, llamada: true,  accion: "Buen perfil: confirmar la cita y llegar con la oferta clara." },
      { estado: "NURTURE", desde: 40, llamada: true,  accion: "Interesado: en la llamada resolver dudas de precio y de tiempo." },
      { estado: "COOL",    desde: 15, llamada: true,  accion: "Quiere empezar pronto pero necesita ahorrar: en la llamada mostrar opciones de pago y un plan para arrancar." },
      { estado: "COLD",    desde: 0,  llamada: false, accion: "No califica para llamada por ahora: enviar contenido gratuito." }
    ],
    // Reglas que mandan sobre el puntaje. Se revisan en orden; la primera que se cumpla decide.
    // "si" compara con el texto exacto de la respuesta; una lista significa "cualquiera de estas".
    reglas: [
      { si: { inversion: "Actualmente no tengo capacidad de inversión" },
        estado: "COLD", motivo: "No tiene capacidad de inversión" },
      { si: { inversion: "Necesito ahorrar antes de poder invertir", urgencia: ["Por ahora solo estoy explorando opciones", "En los próximos 2 o 3 meses"] },
        estado: "COLD", motivo: "Necesita ahorrar y no tiene urgencia" },
      { si: { inversion: "Necesito ahorrar antes de poder invertir", urgencia: ["Lo antes posible", "En los próximos 30 días"] },
        estado: "COOL", motivo: "" }
    ]
  }
};
