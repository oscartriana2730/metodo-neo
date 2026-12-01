/* ============================================================
   CONFIGURACIÓN DE LA LANDING · cambia aquí tus datos
   La usan la página principal (vsl/) y la de agenda (vsl/agendar/).
   ============================================================ */
window.NEO_CONFIG = {

  // Tu VSL: enlace de YouTube, Vimeo, Wistia (iframe) o archivo .mp4. Vacío = recuadro de ejemplo.
  vsl: "",
  vslPoster: "",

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

  // Preguntas del formulario, en orden. "columna" debe ser igual al encabezado en la hoja.
  // Preguntas con "opciones" se responden con un toque; tipo "texto" deja escribir.
  preguntas: [
    {
      columna: "¿A qué te dedicas hoy?",
      titulo: "¿A qué te dedicas hoy?",
      opciones: ["Tengo un empleo", "Trabajo por mi cuenta", "Estoy sin empleo", "Estudio", "Otra cosa"]
    },
    {
      columna: "Ingreso mensual actual",
      titulo: "¿Cuánto ganas al mes hoy, más o menos?",
      ayuda: "En dólares. Nos ayuda a entender tu punto de partida.",
      opciones: ["Menos de US$ 500", "Entre US$ 500 y 1.000", "Entre US$ 1.000 y 2.000", "Más de US$ 2.000"]
    },
    {
      columna: "Experiencia en ventas",
      titulo: "¿Has trabajado en ventas antes?",
      opciones: ["No, nunca", "Sí, en ventas presenciales", "Sí, por teléfono o por internet"]
    },
    {
      columna: "Horas por semana",
      titulo: "¿Cuántas horas a la semana le podrías dedicar?",
      opciones: ["Menos de 5", "Entre 5 y 10", "Entre 10 y 20", "Más de 20"]
    },
    {
      columna: "¿Por qué ahora?",
      titulo: "¿Por qué quieres empezar ahora?",
      ayuda: "Cuéntanos en pocas palabras qué te gustaría cambiar.",
      tipo: "texto"
    },
    {
      columna: "Disposición a invertir",
      titulo: "Si en la llamada vemos que tienes el perfil, ¿estás en condiciones de invertir en tu formación?",
      opciones: ["Sí, tengo cómo invertir", "Sí, si hay facilidades de pago", "No por ahora"]
    }
  ]
};
