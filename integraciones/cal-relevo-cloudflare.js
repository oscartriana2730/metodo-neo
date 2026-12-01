/**
 * RELEVO OPCIONAL Cal.com → Google Apps Script (Cloudflare Workers, plan gratuito)
 *
 * Para qué sirve: Apps Script siempre contesta 302, y Cal.com lo marca como fallido
 * aunque el dato sí se guardó. Este relevo recibe el webhook, comprueba la firma
 * X-Cal-Signature-256 de Cal.com, se lo pasa a Apps Script siguiendo la redirección
 * y le contesta a Cal.com con un 200 limpio. El plan gratuito permite 100.000 avisos al día.
 *
 * Cómo instalarlo:
 *  1. Crea una cuenta gratis en dash.cloudflare.com → Workers & Pages → Create → Worker.
 *  2. Pega este archivo como código del Worker y pulsa Deploy.
 *  3. En el Worker: Settings → Variables and Secrets, agrega dos secretos:
 *       CAL_SECRETO   = una frase secreta larga que inventes (la misma que pondrás en Cal.com)
 *       APPS_SCRIPT   = la URL que te dio la función configurar(), con ?origen=cal&clave=...
 *  4. En Cal.com → Settings → Developer → Webhooks: Subscriber URL = la URL del Worker
 *     (https://algo.workers.dev) y Secret = el mismo CAL_SECRETO.
 */
export default {
  async fetch(request, env) {
    if (request.method !== "POST") return new Response("ok");

    const cuerpo = await request.text();
    const firma = (request.headers.get("x-cal-signature-256") || "").toLowerCase();

    if (!env.CAL_SECRETO || !(await firmaValida(cuerpo, firma, env.CAL_SECRETO))) {
      return respuesta(401, { ok: false, error: "firma inválida" });
    }

    try {
      // fetch sigue el 302 de Google y trae la respuesta real del script
      const r = await fetch(env.APPS_SCRIPT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: cuerpo,
        redirect: "follow"
      });
      const texto = await r.text();
      let datos = {};
      try { datos = JSON.parse(texto); } catch (e) { /* Google devolvió HTML: algo falló */ }
      if (!r.ok || datos.ok === false) return respuesta(502, { ok: false, apps_script: texto.slice(0, 300) });
      return respuesta(200, datos);
    } catch (e) {
      return respuesta(502, { ok: false, error: "no se pudo contactar Apps Script" });
    }
  }
};

async function firmaValida(cuerpo, firma, secreto) {
  if (!/^[0-9a-f]{64}$/.test(firma)) return false;
  const llave = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secreto), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", llave, new TextEncoder().encode(cuerpo)));
  const esperada = [...mac].map(b => b.toString(16).padStart(2, "0")).join("");
  // comparación en tiempo constante
  let dif = 0;
  for (let i = 0; i < 64; i++) dif |= esperada.charCodeAt(i) ^ firma.charCodeAt(i);
  return dif === 0;
}

function respuesta(status, obj) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });
}
