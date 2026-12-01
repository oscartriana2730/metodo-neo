/* ============================================================
   FORMULARIO DE APLICACIÓN
   Paso 1: nombre, correo y teléfono (se guardan apenas los envía).
   Pasos 2…: una pregunta por pantalla. Cada respuesta actualiza la hoja.
   Al terminar: pasa a vsl/agendar/ para elegir la hora en Cal.com.
   ============================================================ */
(function(){
  const C = window.NEO_CONFIG;
  const PAISES = window.NEO_PAISES;
  const PREGUNTAS = C.preguntas;
  const LATAM = 21;                                  // los primeros de NEO_PAISES van arriba
  const total = PREGUNTAS.length + 1;
  const flag = iso => `https://flagcdn.com/w40/${iso}.png`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));

  /* ---------- envío a la hoja ---------- */
  const lead = { id: "", respuestas: {} };
  const utm = {};
  new URLSearchParams(location.search).forEach((v, k) => { if (k.startsWith("utm_")) utm[k] = v; });
  const dispositivo = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "Celular" : "Computador";

  function enviar(evento, extra = {}){
    if (!C.hoja.url) return;
    const body = JSON.stringify({ token: C.hoja.token, id: lead.id, evento, ...extra });
    try{
      fetch(C.hoja.url, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body });
    } catch(e){ /* sin conexión: no bloquea al usuario */ }
  }
  const etiquetaPaso = i => i < PREGUNTAS.length
    ? `Pregunta ${i + 1} de ${PREGUNTAS.length}: ${PREGUNTAS[i].columna}`
    : "Terminó el formulario";

  /* ---------- estructura ---------- */
  const root = document.createElement("div");
  root.className = "apply";
  root.hidden = true;
  root.innerHTML = `
    <div class="apply-panel" role="dialog" aria-modal="true" aria-labelledby="apply-title">
      <div class="apply-progress" aria-hidden="true"><span></span></div>
      <div class="apply-bar">
        <button type="button" class="apply-icon" data-back aria-label="Volver a la pregunta anterior">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <p class="apply-count" aria-live="polite"></p>
        <button type="button" class="apply-icon" data-close aria-label="Cerrar formulario">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
      <div class="apply-stage"></div>
    </div>`;
  document.body.appendChild(root);

  const stage = root.querySelector(".apply-stage");
  const bar = root.querySelector(".apply-progress span");
  const count = root.querySelector(".apply-count");
  const backBtn = root.querySelector("[data-back]");
  let paso = 0, lastFocus = null;

  /* ---------- paso 1: datos de contacto ---------- */
  function opcionesPaises(sel){
    const op = p => `<option value="${p.iso}" ${p.iso === sel ? "selected" : ""}>${esc(p.nombre)} (+${p.codigo})</option>`;
    const resto = PAISES.slice(LATAM).slice().sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    return `<optgroup label="Latinoamérica, España y EE. UU.">${PAISES.slice(0, LATAM).map(op).join("")}</optgroup>
            <optgroup label="Todos los países">${resto.map(op).join("")}</optgroup>`;
  }

  function pantallaContacto(){
    const d = lead.contacto || { nombre: "", correo: "", pais: C.paisPorDefecto || "co", telefono: "" };
    const p = PAISES.find(x => x.iso === d.pais) || PAISES.find(x => x.iso === "co");
    stage.innerHTML = `
      <form class="apply-step" novalidate>
        <h2 id="apply-title" class="apply-title">Cuéntanos quién eres</h2>
        <p class="apply-help">Así te contactamos para tu llamada. Tus datos no se comparten con nadie.</p>

        <div class="field">
          <label for="f-nombre">Nombre y apellido</label>
          <input id="f-nombre" name="nombre" type="text" autocomplete="name" autocapitalize="words" value="${esc(d.nombre)}" aria-describedby="e-nombre" required>
          <p class="field-error" id="e-nombre" role="alert"></p>
        </div>

        <div class="field">
          <label for="f-correo">Correo electrónico</label>
          <input id="f-correo" name="correo" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" value="${esc(d.correo)}" aria-describedby="e-correo" required>
          <p class="field-error" id="e-correo" role="alert"></p>
        </div>

        <div class="field">
          <label for="f-tel">WhatsApp</label>
          <div class="phone">
            <div class="phone-country">
              <img src="${flag(p.iso)}" alt="" width="24" height="18" data-flag onerror="this.style.visibility='hidden'">
              <span data-code>+${p.codigo}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
              <select name="pais" aria-label="País del número de teléfono">${opcionesPaises(p.iso)}</select>
            </div>
            <input id="f-tel" name="telefono" type="tel" autocomplete="tel-national" inputmode="tel" placeholder="300 123 4567" value="${esc(d.telefono)}" aria-describedby="e-tel" required>
          </div>
          <p class="field-error" id="e-tel" role="alert"></p>
        </div>

        <button type="submit" class="cta apply-next">Continuar</button>
      </form>`;

    const form = stage.querySelector("form");
    const sel = form.pais;
    sel.addEventListener("change", () => {
      const q = PAISES.find(x => x.iso === sel.value);
      const img = form.querySelector("[data-flag]"); img.style.visibility = ""; img.src = flag(q.iso);
      form.querySelector("[data-code]").textContent = "+" + q.codigo;
      form.telefono.focus();
    });

    form.addEventListener("submit", e => {
      e.preventDefault();
      const nombre = form.nombre.value.trim().replace(/\s+/g, " ");
      const correo = form.correo.value.trim();
      const tel = form.telefono.value.replace(/\D/g, "");
      const errores = {
        nombre: nombre.length < 3 ? "Escribe tu nombre para saber cómo llamarte." : "",
        correo: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo) ? "Revisa el correo: debe verse como nombre@correo.com." : "",
        tel: tel.length < 6 || tel.length > 14 ? "Escribe tu número sin el indicativo, solo los dígitos." : ""
      };
      let primero = null;
      [["nombre", "f-nombre"], ["correo", "f-correo"], ["tel", "f-tel"]].forEach(([k, id]) => {
        const input = document.getElementById(id);
        stage.querySelector(`#e-${k}`).textContent = errores[k];
        input.setAttribute("aria-invalid", errores[k] ? "true" : "false");
        if (errores[k] && !primero) primero = input;
      });
      if (primero){ primero.focus(); return; }

      const pais = PAISES.find(x => x.iso === sel.value);
      lead.contacto = { nombre, correo, pais: pais.iso, telefono: tel };
      if (!lead.id) lead.id = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/[^\w-]/g, "").slice(0, 16);
      enviar("datos", {
        nombre, correo, pais: pais.nombre, indicativo: pais.codigo, telefono: tel,
        utm, dispositivo, paso: etiquetaPaso(0)
      });
      ir(1);
    });
  }

  /* ---------- calificación y resumen ---------- */
  const textoDe = o => typeof o === "string" ? o : o.texto;
  const CAL = C.calificacion;

  function calificar(){
    const puntos = { urgencia: 0, inversion: 0 }, resp = {};
    PREGUNTAS.filter(q => q.califica).forEach(q => {
      const r = lead.respuestas[q.columna] || "";
      const o = q.opciones.find(x => textoDe(x) === r);
      resp[q.califica] = r;
      puntos[q.califica] = o && typeof o.puntos === "number" ? o.puntos : 0;
    });
    const score = Math.max(0, Math.min(100, puntos.urgencia + puntos.inversion));
    const cumple = (valor, esperado) => Array.isArray(esperado) ? esperado.includes(valor) : valor === esperado;
    const regla = CAL.reglas.find(rg => Object.keys(rg.si).every(k => cumple(resp[k], rg.si[k])));
    const nivel = regla
      ? CAL.niveles.find(n => n.estado === regla.estado)
      : CAL.niveles.find(n => score >= n.desde) || CAL.niveles[CAL.niveles.length - 1];
    return {
      score, estado: nivel.estado, llamada: !!nivel.llamada, accion: nivel.accion || "",
      urgencia: puntos.urgencia, inversion: puntos.inversion,
      motivo: regla && regla.motivo ? regla.motivo : (nivel.llamada ? "" : `Puntuación de ${score} sobre 100`)
    };
  }

  // párrafo para el closer con lo que ha respondido hasta ahora
  function resumen(cal){
    const c = lead.contacto || {};
    const pais = (PAISES.find(x => x.iso === c.pais) || {}).nombre;
    const partes = [`${c.nombre || "Prospecto"}${pais ? ` (${pais})` : ""}.`];
    PREGUNTAS.forEach(q => {
      const r = lead.respuestas[q.columna];
      if (r) partes.push(`${q.resumen || q.columna}: ${r.replace(/\.$/, "")}.`);
    });
    if (cal){
      partes.push(`Calificación: ${cal.estado} LEAD con ${cal.score}/100 (urgencia ${cal.urgencia}/30, inversión ${cal.inversion}/70).`);
      if (cal.motivo) partes.push(`Motivo: ${cal.motivo}.`);
      if (cal.accion) partes.push(cal.accion);
    } else {
      partes.push("Todavía no termina el formulario.");
    }
    return partes.join(" ");
  }

  /* ---------- preguntas ---------- */
  function pantallaPregunta(i){
    const q = PREGUNTAS[i];
    const actual = lead.respuestas[q.columna] || "";
    const letras = "ABCDEFGHIJ";
    const elegida = o => actual === textoDe(o) || (o.abreCampo && actual.startsWith(textoDe(o) + ":"));
    const extra = q.opciones.find(o => o.abreCampo);
    const textoExtra = extra && actual.startsWith(extra.texto + ":") ? actual.slice(extra.texto.length + 1).trim() : "";

    const cuerpo = q.tipo === "texto"
      ? `<form class="apply-text">
           <label class="sr-only" for="f-texto">${esc(q.titulo)}</label>
           <textarea id="f-texto" rows="4" maxlength="600" placeholder="Escribe aquí tu respuesta">${esc(actual)}</textarea>
           <p class="field-error" id="e-texto" role="alert"></p>
           <button type="submit" class="cta apply-next">Continuar</button>
         </form>`
      : `<div class="choices" role="group" aria-labelledby="apply-title">
           ${q.opciones.map((o, k) => `<button type="button" class="choice${elegida(o) ? " is-picked" : ""}" data-value="${esc(textoDe(o))}" ${o.abreCampo ? 'data-campo="1" aria-controls="f-otro" aria-expanded="' + elegida(o) + '"' : ""} aria-pressed="${elegida(o)}">
              <kbd aria-hidden="true">${letras[k]}</kbd><span>${esc(textoDe(o))}</span></button>`).join("")}
         </div>
         ${extra ? `<form class="apply-text apply-other" id="f-otro" ${textoExtra ? "" : "hidden"}>
           <label class="sr-only" for="f-otro-texto">${esc(extra.texto)}</label>
           <textarea id="f-otro-texto" rows="3" maxlength="400" placeholder="${esc(extra.placeholder || "Escríbelo aquí")}">${esc(textoExtra)}</textarea>
           <p class="field-error" id="e-otro" role="alert"></p>
           <button type="submit" class="cta apply-next">Continuar</button>
         </form>` : ""}`;
    stage.innerHTML = `<div class="apply-step">
        <h2 id="apply-title" class="apply-title">${esc(q.titulo)}</h2>
        ${q.ayuda ? `<p class="apply-help">${esc(q.ayuda)}</p>` : ""}
        ${cuerpo}
      </div>`;

    const responder = valor => {
      lead.respuestas[q.columna] = valor;
      const ultimo = i === PREGUNTAS.length - 1;
      if (ultimo){
        lead.cal = calificar();
        enviar("completo", { respuestas: { [q.columna]: valor }, paso: etiquetaPaso(i + 1), resumen: resumen(lead.cal), calificacion: lead.cal });
        terminar();
      } else {
        enviar("respuesta", { respuestas: { [q.columna]: valor }, paso: etiquetaPaso(i + 1), resumen: resumen() });
        ir(i + 2);
      }
    };

    if (q.tipo === "texto"){
      const f = stage.querySelector("form");
      f.addEventListener("submit", e => {
        e.preventDefault();
        const v = f.querySelector("textarea").value.trim();
        if (v.length < 3){ stage.querySelector("#e-texto").textContent = "Cuéntanos al menos una frase."; f.querySelector("textarea").focus(); return; }
        responder(v);
      });
      return;
    }

    const otro = stage.querySelector("#f-otro");
    stage.querySelectorAll(".choice").forEach(b => b.addEventListener("click", () => {
      stage.querySelectorAll(".choice").forEach(x => { x.classList.toggle("is-picked", x === b); x.setAttribute("aria-pressed", x === b); });
      if (b.dataset.campo){                                   // "Otro objetivo": abre la caja y espera
        b.setAttribute("aria-expanded", "true");
        otro.hidden = false;
        otro.querySelector("textarea").focus();
        otro.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }
      if (otro){ otro.hidden = true; const c = stage.querySelector("[data-campo]"); if (c) c.setAttribute("aria-expanded", "false"); }
      setTimeout(() => responder(b.dataset.value), 220);      // deja ver la opción marcada
    }));
    if (otro) otro.addEventListener("submit", e => {
      e.preventDefault();
      const v = otro.querySelector("textarea").value.trim();
      if (v.length < 3){ stage.querySelector("#e-otro").textContent = "Cuéntanos tu objetivo en pocas palabras."; otro.querySelector("textarea").focus(); return; }
      responder(`${extra.texto}: ${v}`);
    });
  }

  /* ---------- final ---------- */
  function terminar(){
    paso = total;
    bar.style.transform = "scaleX(1)";
    count.textContent = "";
    backBtn.hidden = true;
    const c = lead.contacto, cal = lead.cal;
    try{
      localStorage.setItem("neo_lead", JSON.stringify({ id: lead.id, nombre: c.nombre, correo: c.correo, telefono: "+" + (PAISES.find(x => x.iso === c.pais) || {}).codigo + c.telefono, estado: cal.estado, llamada: cal.llamada, ts: Date.now() }));
    } catch(e){ /* navegador sin almacenamiento: la agenda pedirá los datos de nuevo */ }
    const nombre = esc(c.nombre.split(" ")[0]);

    if (!cal.llamada){                                          // COLD: sin calendario, contenido gratuito
      const g = C.contenidoGratuito || {};
      stage.innerHTML = `<div class="apply-step apply-end">
          <span class="apply-check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
          <h2 id="apply-title" class="apply-title">Gracias, ${nombre}</h2>
          <p class="apply-help">Por tus respuestas, este no es el mejor momento para agendar una llamada. ${g.url
            ? "Para que avances mientras tanto, te compartimos contenido gratuito donde explicamos cómo funciona este trabajo y cómo prepararte."
            : "Te escribiremos con contenido gratuito para que avances mientras tanto y puedas prepararte."}</p>
          ${g.url ? `<a class="cta apply-next" href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.boton || "Ver contenido gratuito")}</a>` : ""}
        </div>`;
      const a = stage.querySelector("a"); if (a) a.focus();
      return;
    }

    const destino = { href: "agendar/" + location.search };   // conserva los UTM del anuncio
    stage.innerHTML = `<div class="apply-step apply-end">
        <span class="apply-check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
        <h2 id="apply-title" class="apply-title">¡Gracias, ${nombre}!</h2>
        <p class="apply-help">Último paso: elige el día y la hora de tu llamada.</p>
        <a class="cta apply-next" href="${destino.href}">Elegir mi hora</a>
      </div>`;
    stage.querySelector("a").focus();
    setTimeout(() => { location.href = destino.href; }, 1800);
  }

  /* ---------- navegación ---------- */
  function ir(n){
    paso = n;
    bar.style.transform = `scaleX(${(n) / total})`;
    count.textContent = `Paso ${n + 1} de ${total}`;
    backBtn.hidden = n === 0;
    n === 0 ? pantallaContacto() : pantallaPregunta(n - 1);
    stage.firstElementChild.classList.add("is-in");
    const foco = stage.querySelector("input, textarea, .choice.is-picked, .choice");
    if (foco) foco.focus({ preventScroll: true });
  }

  function abrir(){
    lastFocus = document.activeElement;
    root.hidden = false;
    document.documentElement.classList.add("apply-open");
    ir(lead.id ? Math.min(paso, total - 1) : 0);
  }
  function cerrar(){
    root.hidden = true;
    document.documentElement.classList.remove("apply-open");
    if (lastFocus) lastFocus.focus();
  }

  backBtn.addEventListener("click", () => { if (paso > 0) ir(paso - 1); });
  root.querySelector("[data-close]").addEventListener("click", cerrar);
  root.addEventListener("keydown", e => {
    if (e.key === "Escape"){ cerrar(); return; }
    // atajos A, B, C… en preguntas de opciones
    if (/^[a-j]$/i.test(e.key) && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){
      const b = stage.querySelectorAll(".choice")["abcdefghij".indexOf(e.key.toLowerCase())];
      if (b){ b.click(); return; }
    }
    if (e.key === "Tab"){                                    // mantiene el foco dentro del formulario
      const f = [...root.querySelectorAll("button:not([hidden]), a[href], input, select, textarea")].filter(x => x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]){ e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]){ e.preventDefault(); f[0].focus(); }
    }
  });

  document.querySelectorAll("[data-cta-link]").forEach(a => {
    a.setAttribute("href", "#aplicar");
    a.addEventListener("click", e => { e.preventDefault(); abrir(); });
  });
  if (location.hash === "#aplicar") abrir();
})();
