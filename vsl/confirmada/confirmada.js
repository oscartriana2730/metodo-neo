/* ============================================================
   CONFIRMACIÓN DE LA CITA
   Lee la reserva real que guarda vsl/agendar/ al agendar (neo_cita) y el nombre del
   formulario (neo_lead). La medición (NEO_evento) la define landing.js y nunca lleva
   nombre, correo ni teléfono.
   ============================================================ */
(function(){
  const C = window.NEO_CONFIG || {}, M = window.NEO_medios;
  const $ = s => document.querySelector(s);
  const evento = (n, d) => { if (window.NEO_evento) window.NEO_evento(n, d); };
  const leer = (clave, dias) => {
    try{ const d = JSON.parse(localStorage.getItem(clave) || "{}"); return Date.now() - (d.ts || 0) < dias * 864e5 ? d : {}; }catch(e){ return {}; }
  };

  /* ---------- saludo ---------- */
  const primero = String(leer("neo_lead", 30).nombre || "").trim().split(/\s+/)[0];
  if (/^[\p{L}\p{M}'’-]{2,20}$/u.test(primero))
    $("[data-nombre]").textContent = primero.toLocaleLowerCase("es").replace(/(^|[-'’])\p{L}/gu, m => m.toLocaleUpperCase("es")) + ", ";

  /* ---------- datos de la reserva ---------- */
  const cita = leer("neo_cita", 30);
  const inicio = new Date(cita.inicio || NaN);
  const hayFecha = !isNaN(inicio);
  let fin = new Date(cita.fin || NaN);
  if (isNaN(fin) || fin <= inicio) fin = new Date(+inicio + 45 * 6e4);

  if (hayFecha){
    const zona = cita.zona || Intl.DateTimeFormat().resolvedOptions().timeZone;
    const f = o => new Intl.DateTimeFormat("es-CO", { timeZone: zona, ...o });
    const dia = f({ weekday: "long", day: "numeric", month: "long" }).format(inicio);
    $("[data-fecha]").textContent = dia.charAt(0).toUpperCase() + dia.slice(1);
    $("[data-hora]").textContent = f({ hour: "numeric", minute: "2-digit", hour12: true }).format(inicio);
    try{ $("[data-zona]").textContent = f({ timeZoneName: "longGeneric" }).formatToParts(inicio).find(p => p.type === "timeZoneName").value.replace(/ (estándar|de verano)/, ""); }catch(e){}
    $("[data-duracion]").textContent = Math.round((fin - inicio) / 6e4);
    document.querySelectorAll("[data-con-fecha]").forEach(e => { e.hidden = false; });
  } else {
    $("[data-sin-fecha]").hidden = false;
    $(".datos").classList.add("sin");
  }

  /* ---------- reprogramar: enlace real de Cal.com para esta reserva ---------- */
  const reprograma = /^[\w-]{6,}$/.test(cita.uid || "") ? "https://cal.com/reschedule/" + cita.uid : "";
  if (reprograma){ $("#reprogramar a").href = reprograma; $("#reprogramar").hidden = false; }

  /* ---------- agregar al calendario ---------- */
  if (hayFecha){
    const utc = d => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
    const enlace = /^https:\/\//.test(cita.enlace || "") ? cita.enlace : "";
    const titulo = "Sesión de orientación profesional con Oscar Triana";
    const lugar = enlace || "Google Meet";
    const nota = (enlace ? "Conéctate aquí: " + enlace : "El enlace de Google Meet está en tu correo de confirmación.") +
      "\nEntra dos minutos antes, desde un computador y con audífonos." + (reprograma ? "\nSi necesitas cambiar la hora: " + reprograma : "");
    const url = (base, p) => base + "?" + new URLSearchParams(p);
    $("[data-google]").href = url("https://calendar.google.com/calendar/render", { action: "TEMPLATE", text: titulo, dates: utc(inicio) + "/" + utc(fin), details: nota, location: lugar });
    $("[data-outlook]").href = url("https://outlook.live.com/calendar/0/deeplink/compose", { path: "/calendar/action/compose", rru: "addevent", subject: titulo, startdt: inicio.toISOString(), enddt: fin.toISOString(), body: nota, location: lugar });
    const ics = $("[data-ics]");
    if (/Instagram|FBAN|FBAV/i.test(navigator.userAgent)) ics.hidden = true;   // el navegador de Instagram y Facebook no descarga archivos
    else {
      const t = s => s.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
      ics.href = URL.createObjectURL(new Blob([["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Remote Closing Institute//ES", "BEGIN:VEVENT",
        "UID:" + (cita.uid || utc(inicio)) + "@remoteclosinginstitute.com", "DTSTAMP:" + utc(new Date()), "DTSTART:" + utc(inicio), "DTEND:" + utc(fin),
        "SUMMARY:" + t(titulo), "DESCRIPTION:" + t(nota), "LOCATION:" + t(lugar),
        "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + t(titulo), "TRIGGER:-PT15M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n")], { type: "text/calendar;charset=utf-8" }));
    }
    $("#agregar").hidden = false;
    document.querySelectorAll("#agregar a").forEach(a => a.addEventListener("click", () => evento("cita_agregar_calendario", { calendario: a.textContent })));
  }

  /* ---------- medir un video: inicio, 50 % y completo (mp4, YouTube o Vimeo) ---------- */
  function medir(el, nombre){
    const hecho = {};
    const marca = m => { if (!hecho[m]){ hecho[m] = 1; evento("video_" + m, { video: nombre }); } };
    const avance = (t, total) => { if (total > 0 && t / total >= .5) marca("50"); if (total > 0 && t / total >= .98) marca("completo"); };
    if (el.tagName === "VIDEO"){
      el.addEventListener("play", () => marca("inicio"));
      el.addEventListener("timeupdate", () => avance(el.currentTime, el.duration));
      el.addEventListener("ended", () => marca("completo"));
      return;
    }
    const yt = /youtube/.test(el.src), vm = /vimeo/.test(el.src);
    if (!yt && !vm) return;
    if (yt) el.src += "&enablejsapi=1&origin=" + encodeURIComponent(location.origin);
    const enviar = o => el.contentWindow && el.contentWindow.postMessage(JSON.stringify(o), yt ? "https://www.youtube-nocookie.com" : "https://player.vimeo.com");
    el.addEventListener("load", () => {
      if (yt) enviar({ event: "listening" });
      else ["play", "timeupdate", "ended"].forEach(value => enviar({ method: "addEventListener", value }));
    });
    let total = 0;
    window.addEventListener("message", e => {
      if (e.source !== el.contentWindow) return;
      let d = e.data; try{ if (typeof d === "string") d = JSON.parse(d); }catch(x){ return; }
      if (!d) return;
      if (yt){
        const i = d.info && typeof d.info === "object" ? d.info : {};
        const estado = d.event === "onStateChange" ? d.info : i.playerState;
        if (estado === 1) marca("inicio");
        if (estado === 0) marca("completo");
        if (i.duration) total = i.duration;
        if (i.currentTime) avance(i.currentTime, total);
      } else {
        if (d.event === "ready") ["play", "timeupdate", "ended"].forEach(value => enviar({ method: "addEventListener", value }));
        if (d.event === "play") marca("inicio");
        if (d.event === "ended" || d.event === "finish") marca("completo");
        if (d.data && d.data.duration) avance(d.data.seconds, d.data.duration);
      }
    });
  }

  /* ---------- video de preparación: sin enlace en config.js la sección no se muestra ---------- */
  const conf = C.confirmacion || {};
  $("[data-min]").textContent = conf.minutos || 3;
  if ((conf.video || "").trim()){
    const caja = $("#video-corto");
    if (conf.formatoVideo === "9/16") caja.classList.add("is-vertical");
    M.montar(caja, conf.video, { formato: conf.formatoVideo, titulo: "Video antes de tu llamada", texto: "Ver el video", alCrear: el => medir(el, "preparacion") });
    $("#preparacion").hidden = false;
  }

  /* ---------- cinta de logros: se duplica para que el bucle no tenga fin ---------- */
  const trofeo = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>';
  const logros = C.logros || [], track = $("#ticker");
  [0, 1].forEach(copia => logros.forEach(t => {
    const li = document.createElement("li");
    li.innerHTML = trofeo; li.append(t);
    if (copia) li.setAttribute("aria-hidden", "true");
    track.append(li);
  }));
  track.style.setProperty("--dur", Math.max(40, logros.length * 9) + "s");
  $("#pausa").addEventListener("click", e => {
    const quieta = $(".ticker").classList.toggle("is-pausa");
    e.currentTarget.setAttribute("aria-pressed", quieta);
  });

  /* ---------- preguntas: respuesta escrita y, si hay enlace, su video (se carga al tocarlo) ---------- */
  const lista = $("#preguntas");
  (C.preguntasConfirmacion || []).forEach(q => {
    const base = (C.preguntasLanding || []).find(x => x.pregunta === q.igualA);
    if (!base) return;
    const v = (C.faq || []).find(x => x.pregunta === base.videoDe) || {};
    const video = (base.video || v.video || "").trim(), formato = base.formato || v.formato || "16/9";
    const d = document.createElement("details"), s = document.createElement("summary"), p = document.createElement("p");
    s.innerHTML = '<span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
    s.firstChild.textContent = q.pregunta; p.textContent = base.respuesta;
    d.append(s, p);
    if (video){
      const caja = document.createElement("div"); caja.className = "faq-video" + (formato === "9/16" ? " is-vertical" : "");
      d.append(caja);
      const poner = () => M.montar(caja, video, { formato, titulo: q.pregunta, alCrear: el => medir(el, q.pregunta) });
      poner(); d.addEventListener("toggle", () => { if (!d.open) poner(); });   // al cerrar se detiene y descarga
    }
    d.addEventListener("toggle", () => { if (d.open) evento("pregunta_abrir", { pregunta: q.pregunta }); });
    lista.append(d);
  });

  $("#year").textContent = new Date().getFullYear();
})();
