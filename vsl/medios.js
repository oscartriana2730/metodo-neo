/* ============================================================
   VIDEOS COMPARTIDOS
   - NEO_medios.montar(caja, enlace, {formato, titulo, texto}): muestra un botón de
     reproducir y carga el video solo cuando la persona le da clic.
   - Llena cada [data-faq] con las preguntas de NEO_CONFIG.faq.
   Lo usan la landing (vsl/) y la página de confirmación (vsl/confirmada/).
   ============================================================ */
(function(){
  const C = window.NEO_CONFIG || {};
  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';

  // convierte un enlace en el reproductor correcto
  function crear(src, titulo, autoplay){
    let el;
    const yt = src.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
    const vm = src.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (/\.(mp4|webm|mov)(\?|$)/i.test(src)){
      el = document.createElement("video");
      el.src = src; el.controls = true; el.playsInline = true; el.preload = "metadata";
    } else {
      const auto = autoplay ? "&autoplay=1" : "";
      el = document.createElement("iframe");
      el.src = yt ? `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&modestbranding=1&playsinline=1${auto}`
             : vm ? `https://player.vimeo.com/video/${vm[1]}?title=0&byline=0&portrait=0${auto}`
             : src;
      el.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media";
      el.allowFullscreen = true;
    }
    el.title = titulo || "Video";
    return el;
  }

  function montar(caja, src, opts = {}){
    src = (src || "").trim();
    caja.style.setProperty("--ratio", opts.formato || "16/9");
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "faq-play";
    btn.innerHTML = "<i>" + PLAY + "</i><span></span>";
    caja.replaceChildren(btn);
    if (!src){
      btn.disabled = true;
      btn.querySelector("span").textContent = opts.vacio || "Video en camino";
      btn.setAttribute("aria-label", (opts.vacio || "Video en camino") + (opts.titulo ? ": " + opts.titulo : ""));
      return;
    }
    btn.querySelector("span").textContent = opts.texto || "Ver la respuesta";
    btn.setAttribute("aria-label", "Reproducir: " + (opts.titulo || "video"));
    btn.addEventListener("click", () => {
      document.querySelectorAll("video").forEach(v => v.pause());
      const el = crear(src, opts.titulo, true);
      if (opts.alCrear) opts.alCrear(el);           // opcional: medir la reproducción
      caja.replaceChildren(el);
      if (el.tagName === "VIDEO") el.play().catch(() => {});
    });
  }

  // preguntas frecuentes
  document.querySelectorAll("[data-faq]").forEach(cont => {
    (C.faq || []).forEach(f => {
      const fig = document.createElement("figure"); fig.className = "faq-card";
      const cap = document.createElement("figcaption"); cap.className = "faq-q";
      cap.textContent = "“" + f.pregunta + "”";
      const caja = document.createElement("div"); caja.className = "faq-video";
      fig.append(cap, caja);
      cont.append(fig);
      montar(caja, f.video, { formato: f.formato, titulo: f.pregunta });
    });
  });

  window.NEO_medios = { montar, crear };
})();
