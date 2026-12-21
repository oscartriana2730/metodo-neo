/* ============================================================
   LANDING · medición, preguntas en acordeón y visor de capturas
   ============================================================ */
(function(){
  const C = window.NEO_CONFIG || {};
  const M = window.NEO_medios;

  /* ---------- medición: GA4 y píxel de Meta, solo si hay IDs en config.js ---------- */
  const med = C.medicion || {};
  const script = src => { const s = document.createElement("script"); s.async = true; s.src = src; document.head.append(s); };
  if (med.ga4){
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", med.ga4);
    script("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(med.ga4));
  }
  if (med.metaPixel && !window.fbq){
    const n = window.fbq = function(){ n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    window._fbq = n; n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
    script("https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", String(med.metaPixel));
    window.fbq("track", "PageView");
  }
  // eventos: vsl_reproducir, testimonio_reproducir, cta_clic, formulario_datos_enviados, formulario_completado, pregunta_abrir
  const META = { formulario_datos_enviados: "Lead", formulario_completado: "CompleteRegistration" };
  window.NEO_evento = function(nombre, datos){
    try{
      if (window.gtag) window.gtag("event", nombre, datos || {});
      if (window.fbq) META[nombre] ? window.fbq("track", META[nombre]) : window.fbq("trackCustom", nombre, datos || {});
    } catch(e){ /* la medición nunca frena a la persona */ }
  };
  const evento = window.NEO_evento;

  document.querySelectorAll("[data-cta-link]").forEach(a =>
    a.addEventListener("click", () => evento("cta_clic", { ubicacion: a.dataset.ctaLink || "" })));

  /* ---------- reproducción de la VSL (mp4, YouTube o Vimeo), una sola vez ---------- */
  const vsl = document.querySelector("#vsl-player > video, #vsl-player > iframe");
  if (vsl){
    let visto = false;
    const play = () => { if (!visto){ visto = true; evento("vsl_reproducir"); } };
    if (vsl.tagName === "VIDEO") vsl.addEventListener("play", play);
    else {
      const yt = /youtube/.test(vsl.src), vm = /vimeo/.test(vsl.src);
      if (yt) vsl.src += (vsl.src.includes("?") ? "&" : "?") + "enablejsapi=1";
      vsl.addEventListener("load", () => {
        if (yt) vsl.contentWindow.postMessage('{"event":"listening"}', "https://www.youtube-nocookie.com");
        if (vm) vsl.contentWindow.postMessage('{"method":"addEventListener","value":"play"}', "https://player.vimeo.com");
      });
      window.addEventListener("message", e => {
        if (e.source !== vsl.contentWindow) return;
        let d = e.data; try{ if (typeof d === "string") d = JSON.parse(d); } catch(x){ return; }
        if (!d) return;
        const estado = d.event === "onStateChange" ? d.info : d.info && d.info.playerState;
        if (estado === 1 || d.event === "play") play();
      });
    }
  }
  document.querySelectorAll(".clip video").forEach(v => v.addEventListener("play", () =>
    evento("testimonio_reproducir", { persona: (v.getAttribute("aria-label") || "").replace("Testimonio de ", "") }), { once: true }));

  /* ---------- preguntas: acordeón; el video se carga al abrir y se descarga al cerrar ---------- */
  const caja = document.getElementById("dudas");
  if (caja) (C.preguntasLanding || []).forEach(q => {
    const base = (C.faq || []).find(f => f.pregunta === q.videoDe) || {};
    const video = (q.video || base.video || "").trim();
    const formato = q.formato || base.formato || "16/9";
    const d = document.createElement("details");
    const s = document.createElement("summary");
    s.innerHTML = '<span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
    s.firstChild.textContent = q.pregunta;
    const r = document.createElement("div"); r.className = "duda";
    const p = document.createElement("p"); p.textContent = q.respuesta;
    r.append(p); d.append(s, r); caja.append(d);
    let marco = null;
    if (video && M){
      marco = document.createElement("div"); marco.className = "duda-video";
      marco.style.setProperty("--ratio", formato);
      if (formato === "9/16") marco.style.setProperty("--ancho", "300px");
      r.append(marco);
    }
    d.addEventListener("toggle", () => {
      if (d.open) evento("pregunta_abrir", { pregunta: q.pregunta });
      if (marco) marco.replaceChildren(...(d.open ? [M.crear(video, q.pregunta, false)] : []));
    });
  });

  /* ---------- visor de capturas ---------- */
  const visor = document.getElementById("visor");
  const botones = [...document.querySelectorAll("#chats button")];
  if (visor && visor.showModal && botones.length){
    const img = document.getElementById("visor-img");
    let i = 0;
    const ver = n => {
      i = (n + botones.length) % botones.length;
      img.src = botones[i].dataset.grande;
      img.alt = botones[i].querySelector("img").alt;
      visor.scrollTop = 0;
    };
    const mover = n => ver(i + n);
    botones.forEach((b, n) => b.addEventListener("click", () => {
      ver(n); visor.showModal(); document.documentElement.style.overflow = "hidden";
    }));
    visor.addEventListener("close", () => { document.documentElement.style.overflow = ""; botones[i].focus({ preventScroll: true }); });
    visor.querySelector(".visor-cerrar").addEventListener("click", () => visor.close());
    visor.querySelector(".visor-ant").addEventListener("click", () => mover(-1));
    visor.querySelector(".visor-sig").addEventListener("click", () => mover(1));
    visor.addEventListener("click", e => { if (e.target === visor) visor.close(); });
    visor.addEventListener("keydown", e => { if (e.key === "ArrowLeft") mover(-1); if (e.key === "ArrowRight") mover(1); });
  }
})();
