/* ============================================================
   PRECARGA DE LA AGENDA
   El calendario de Cal.com pesa ~1,6 MB en ~80 archivos. Se descargan en segundo plano
   mientras la persona responde las preguntas, para que la agenda abra casi al instante.
   - Usa el mecanismo oficial de Cal.com ("preload"): solo trae los archivos, NO consulta
     la disponibilidad. Los horarios se piden una sola vez, al abrir vsl/agendar/.
   - La llama formulario.js cuando la persona envía sus datos. Corre una sola vez.
   - Con el ahorro de datos del celular activado no hace nada.
   ============================================================ */
(function(){
  let hecha = false;
  window.NEO_precargarAgenda = function(){
    const src = ((window.NEO_CONFIG || {}).agenda || "").trim();
    if (hecha || !src || (navigator.connection && navigator.connection.saveData)) return;
    hecha = true;
    const cargar = () => { try{
      const url = new URL(src);
      if (!/(^|\.)cal\.com$/.test(url.hostname)) return;

      // la página de agenda y su hoja de fuentes
      [["agendar/" + location.search, "document"],
       ["https://fonts.googleapis.com/css2?family=Anton&family=Corinthia:wght@400;700&family=Instrument+Sans:wght@400;500;600;700&display=swap", "style"]
      ].forEach(([href, as]) => { const l = document.createElement("link"); l.rel = "prefetch"; l.as = as; l.href = href; document.head.append(l); });

      // cargador oficial de Cal.com
      (function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
      window.Cal("init", "llamada", { origin: "https://app.cal.com" });
      window.Cal.ns.llamada("preload", { calLink: url.pathname.replace(/^\//, "") });
    } catch(e){ /* si falla, la agenda carga como siempre */ } };
    if (window.requestIdleCallback) requestIdleCallback(cargar, { timeout: 1500 }); else setTimeout(cargar, 300);
  };
})();
