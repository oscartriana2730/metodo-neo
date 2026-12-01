/**
 * Recibe los datos del formulario de la landing VSL y los webhooks de Cal.com,
 * y los guarda en la pestaña "Prospectos": una fila por persona que se va
 * actualizando a medida que avanza. Cada evento recibido queda en "Registro".
 *
 * INSTALACIÓN / ACTUALIZACIÓN
 *  1. En la hoja: Extensiones → Apps Script. Reemplaza todo el código por este archivo y guarda.
 *  2. Arriba, en el selector de funciones, elige "configurar" y pulsa Ejecutar (una sola vez).
 *     También muestra la clave del panel de prospectos (panel/ en la landing).
 *     En el registro de ejecución aparece lo que debes agregar al final de tu URL /exec
 *     para el webhook de Cal.com (?origen=cal&clave=...).
 *  3. Implementar → Gestionar implementaciones → lápiz (editar) → Versión: "Nueva versión" → Implementar.
 *     Así la URL /exec sigue siendo la misma pero corre este código nuevo.
 *
 * SOBRE EL "302" DE CAL.COM
 *  Google siempre responde a una aplicación web /exec con una redirección 302 hacia
 *  script.googleusercontent.com, donde entrega la respuesta. El código de este archivo
 *  YA SE EJECUTÓ cuando llega esa redirección, así que el aviso se guarda igual.
 *  La prueba "Ping" de Cal.com muestra 302 porque no sigue la redirección, pero las
 *  reservas sí quedan registradas (míralo en la pestaña "Registro").
 *  Si quieres que Cal.com vea un 200 limpio y verificar su firma, usa el relevo
 *  gratuito de integraciones/cal-relevo-cloudflare.js.
 *
 * SEGURIDAD
 *  - Apps Script no deja leer los encabezados HTTP, así que no puede comprobar la firma
 *    X-Cal-Signature-256. En su lugar, el webhook lleva una clave secreta en la URL
 *    (?origen=cal&clave=...) guardada en las propiedades del script, no en este código.
 *  - Los avisos repetidos (reintentos, doble clic, la página y Cal.com avisando la misma
 *    cita) se reconocen por su clave y no se aplican dos veces.
 */

const HOJA = 'Prospectos';
const REGISTRO = 'Registro';
const TOKEN = 'neo-vsl-2026';          // igual que hoja.token en vsl/config.js (filtro antispam de la landing)
const AVISAR_POR_CORREO = true;        // te llega un correo cuando alguien agenda

/* ================================================================
   CONFIGURACIÓN (ejecutar una vez desde el editor)
   ================================================================ */
function configurar() {
  const props = PropertiesService.getScriptProperties();
  let clave = props.getProperty('CAL_CLAVE');
  if (!clave) {
    clave = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    props.setProperty('CAL_CLAVE', clave);
  }
  let clavePanel = props.getProperty('DASH_CLAVE');
  if (!clavePanel) {
    clavePanel = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    props.setProperty('DASH_CLAVE', clavePanel);
  }
  Logger.log('Clave del panel (la pegas una sola vez en el panel de prospectos):\n\n' + clavePanel + '\n');
  hojaRegistro();                      // crea la pestaña Registro si no existe
  // Desde el editor, Google no siempre devuelve la URL de la implementación publicada,
  // así que solo mostramos lo que hay que agregar al final de tu URL /exec.
  Logger.log('Agrega esto al final de tu URL /exec (Implementar → Gestionar implementaciones → URL de la aplicación web):\n\n' +
             '?origen=cal&clave=' + clave + '\n\n' +
             'Ejemplo: https://script.google.com/macros/s/TU_ID/exec?origen=cal&clave=' + clave);
}

/** Cambia la clave del panel si alguna vez se filtra. Luego pega la nueva en el panel. */
function cambiarClavePanel() {
  PropertiesService.getScriptProperties().deleteProperty('DASH_CLAVE');
  configurar();
}

/** Cambia la clave si alguna vez se filtra. Luego actualiza la URL en Cal.com. */
function cambiarClave() {
  PropertiesService.getScriptProperties().deleteProperty('CAL_CLAVE');
  configurar();
}

/* ================================================================
   ENTRADA
   ================================================================ */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.accion === 'panel') return panel(p);
  return ContentService.createTextOutput('ok');
}

/* Panel de prospectos: entrega las filas solo a quien tenga la clave del panel.
   La clave se guarda en Configuración del proyecto → Propiedades del script → DASH_CLAVE
   (nunca en este archivo, que está publicado en GitHub).
   Tras 10 intentos fallidos en 15 minutos el panel se bloquea 15 minutos, para que nadie
   pueda adivinar la clave probando muchas. */
const MAX_FALLOS = 10;
function panel(p) {
  const cache = CacheService.getScriptCache();
  const fallos = Number(cache.get('panel_fallos') || 0);
  if (fallos >= MAX_FALLOS) return json({ ok: false, error: 'bloqueado' });
  const clave = PropertiesService.getScriptProperties().getProperty('DASH_CLAVE');
  if (!clave || String(p.clave || '') !== clave) {
    cache.put('panel_fallos', String(fallos + 1), 900);
    return json({ ok: false, error: 'clave' });
  }
  const sh = hoja();
  const filas = sh.getLastRow(), cols = sh.getLastColumn();
  const vals = filas ? sh.getRange(1, 1, filas, cols).getDisplayValues() : [[]];
  return json({
    ok: true,
    generado: new Date().toISOString(),
    columnas: vals[0],
    filas: vals.slice(1).filter(r => r[0])
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return json({ ok: false, error: 'ocupado' });
  try {
    const prm = (e && e.parameter) || {};
    let body;
    try {
      body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    } catch (err) {
      registrar('Desconocido', '', '', 'Rechazado: el cuerpo no es JSON');
      return json({ ok: false, error: 'json' });
    }

    // ---- Cal.com ----
    if (prm.origen === 'cal' || body.triggerEvent) {
      const clave = PropertiesService.getScriptProperties().getProperty('CAL_CLAVE');
      if (!clave || prm.clave !== clave) {
        registrar('Cal.com', body.triggerEvent || '', '', 'Rechazado: clave ausente o incorrecta');
        return json({ ok: false, error: 'no autorizado' });
      }
      return json(desdeCal(body));
    }

    // ---- Landing ----
    if (body.token !== TOKEN || !body.id || !/^[\w-]{6,40}$/.test(String(body.id))) {
      return json({ ok: false, error: 'no autorizado' });
    }
    desdeLanding(body);
    return json({ ok: true });

  } catch (err) {
    registrar('Error', '', '', 'Error: ' + err.message);
    return json({ ok: false, error: 'interno' });
  } finally {
    lock.releaseLock();
  }
}

/* ================================================================
   EVENTOS DE LA LANDING
   ================================================================ */
function desdeLanding(b) {
  const ahora = new Date();
  const fila = buscarOCrear(b.id, ahora);
  const v = {};

  if (b.evento === 'datos') {
    Object.assign(v, {
      'Nombre': limpiar(b.nombre),
      'Correo': limpiar(b.correo).toLowerCase(),
      'País': limpiar(b.pais),
      'Indicativo': Number(String(b.indicativo || '').replace(/\D/g, '')) || '',
      'Teléfono': String(b.telefono || '').replace(/\D/g, '').slice(0, 15),
      'Fuente': limpiar(b.utm && b.utm.utm_source),
      'Campaña': limpiar(b.utm && b.utm.utm_campaign),
      'Anuncio': limpiar(b.utm && b.utm.utm_content),
      'Dispositivo': limpiar(b.dispositivo)
    });
    if (!leer(fila, 'Estado')) {
      v['Estado'] = 'Dejó sus datos';
      v['Formulario completo'] = 'No';
      v['Agendó llamada'] = 'No';
    }
    if (leer(fila, 'Formulario completo') !== 'Sí') v['Se quedó en'] = limpiar(b.paso);
  }

  if (b.evento === 'respuesta' || b.evento === 'completo') {
    const cols = columnas();
    Object.keys(b.respuestas || {}).forEach(k => {
      if (cols[k] && !PROTEGIDAS[k]) v[k] = limpiar(b.respuestas[k]);   // solo columnas de preguntas
    });
    if (b.accion !== undefined) v['Qué debe hacer el closer'] = limpiar(b.accion).slice(0, 500);
  }

  if (b.evento === 'respuesta' && leer(fila, 'Formulario completo') !== 'Sí') {
    v['Estado'] = 'Respondiendo formulario';
    v['Se quedó en'] = limpiar(b.paso);
  }

  if (b.evento === 'completo') {
    v['Formulario completo'] = 'Sí';
    if (!leer(fila, 'Fecha formulario completo')) v['Fecha formulario completo'] = ahora;
    const cal = calificacionValida(b.calificacion);
    if (cal) {
      Object.assign(v, {
        'Lead Status': cal.estado,
        'Lead Score': cal.score,
        '% de calificación': cal.score / 100,
        'Urgency Score': cal.urgencia,
        'Investment Score': cal.inversion,
        'Qualified for Call': cal.llamada ? 'Sí' : 'No',
        'Disqualification Reason': cal.llamada ? '' : cal.motivo
      });
    }
    if (leer(fila, 'Agendó llamada') !== 'Sí') {
      if (cal && !cal.llamada) {
        v['Estado'] = 'No calificado';
        v['Se quedó en'] = 'Se le mostró contenido gratuito, sin acceso al calendario';
      } else {
        v['Estado'] = 'Completó formulario';
        v['Se quedó en'] = 'Falta agendar la llamada';
      }
    }
  }

  if (b.evento === 'agendado') marcarAgendado(fila, b.inicio, b.cita, ahora, v);

  v['Última actividad'] = ahora;
  escribir(fila, v);
  if (b.evento === 'respuesta' || b.evento === 'completo') escribirResumen(fila, b);
}

/* Resumen para el closer: una línea por pregunta, la pregunta en rojo y la respuesta en negro. */
const COLOR_PREGUNTA = '#C81626';
const COLOR_RESPUESTA = '#000000';
function escribirResumen(fila, b) {
  const c = columnas()['Resumen para el closer'];
  if (!c) return;
  const celda = hoja().getRange(fila, c);
  const items = Array.isArray(b.resumenItems) ? b.resumenItems.slice(0, 25) : null;
  if (!items) {                                    // versión anterior de la página: texto plano
    if (b.resumen) celda.setValue(limpiar(b.resumen).slice(0, 2000));
    return;
  }
  let texto = '';
  const rangos = [];
  items.forEach((it, i) => {
    const p = limpiar(it && it.p).slice(0, 80);
    const r = limpiar(it && it.r).slice(0, 400);
    if (!p && !r) return;
    if (texto) texto += '\n';
    const ini = texto.length;
    texto += p + ': ';
    rangos.push([ini, texto.length]);
    texto += r;
  });
  if (!texto) return;
  const base = SpreadsheetApp.newTextStyle().setForegroundColor(COLOR_RESPUESTA).setBold(false).build();
  const pregunta = SpreadsheetApp.newTextStyle().setForegroundColor(COLOR_PREGUNTA).setBold(true).build();
  const rich = SpreadsheetApp.newRichTextValue().setText(texto).setTextStyle(0, texto.length, base);
  rangos.forEach(([a, z]) => rich.setTextStyle(a, z, pregunta));
  celda.setRichTextValue(rich.build());
}

// la calificación la calcula la página con las reglas de vsl/config.js; aquí solo se valida.
// Acepta cualquier estado en MAYÚSCULAS (HOT, WARM, NURTURE, COOL, COLD…) para que cambiar
// los estados en config.js no obligue a actualizar este script.
function calificacionValida(c) {
  if (!c || !/^[A-Z]{3,12}$/.test(String(c.estado || ''))) return null;
  const n = x => Math.max(0, Math.min(100, Math.round(Number(x) || 0)));
  return {
    estado: c.estado, score: n(c.score), urgencia: n(c.urgencia), inversion: n(c.inversion),
    llamada: c.estado !== 'COLD' && c.llamada !== false,
    motivo: limpiar(c.motivo).slice(0, 200)
  };
}

// columnas que solo escribe este script, nunca una "respuesta" que llegue de la página
const PROTEGIDAS = {
  'ID': 1, 'Fecha de registro': 1, 'Nombre': 1, 'Correo': 1, 'País': 1, 'Indicativo': 1, 'Teléfono': 1,
  'WhatsApp': 1, 'Estado': 1, 'Se quedó en': 1, 'Formulario completo': 1, 'Fecha formulario completo': 1,
  'Agendó llamada': 1, 'Fecha en que agendó': 1, 'Fecha de la llamada': 1, 'Última actividad': 1,
  'Fuente': 1, 'Campaña': 1, 'Anuncio': 1, 'Dispositivo': 1, 'ID de la cita': 1,
  'Lead Status': 1, 'Lead Score': 1, '% de calificación': 1, 'Urgency Score': 1, 'Investment Score': 1,
  'Qualified for Call': 1, 'Disqualification Reason': 1, 'Resumen para el closer': 1, 'Qué debe hacer el closer': 1
};

/* ================================================================
   WEBHOOK DE CAL.COM
   ================================================================ */
function desdeCal(body) {
  const ev = String(body.triggerEvent || '');
  const p = body.payload || {};

  if (ev === 'PING') {
    registrar('Cal.com', 'PING', '', 'Prueba recibida correctamente');
    return { ok: true, ping: true };
  }
  if (['BOOKING_CREATED', 'BOOKING_RESCHEDULED', 'BOOKING_CANCELLED'].indexOf(ev) < 0) {
    registrar('Cal.com', ev, '', 'Ignorado: evento no usado');
    return { ok: true, ignorado: true };
  }

  const uid = String(p.uid || '');
  if (!uid) {
    registrar('Cal.com', ev, '', 'Rechazado: el aviso no trae ID de cita');
    return { ok: false, error: 'sin uid' };
  }

  // misma cita + mismo evento + misma hora = mismo aviso repetido
  const claveEvento = [ev, uid, p.startTime || ''].join('|');
  if (yaProcesado(claveEvento)) {
    registrar('Cal.com', ev, claveEvento, 'Duplicado ignorado');
    return { ok: true, duplicado: true };
  }

  const ahora = new Date();
  const asistente = (p.attendees && p.attendees[0]) || {};
  const resp = p.responses || {};
  const correo = String(asistente.email || valorResp(resp.email)).trim().toLowerCase();
  const leadId = p.metadata && p.metadata.leadId;
  const uidAnterior = p.rescheduleUid || p.fromReschedule || (p.rescheduledFrom && p.rescheduledFrom.uid) || '';

  let fila = 0;
  if (leadId) fila = buscarEn('ID', leadId);
  if (!fila) fila = buscarEn('ID de la cita', uid);
  if (!fila && uidAnterior) fila = buscarEn('ID de la cita', uidAnterior);
  if (!fila && correo) fila = buscarPorCorreo(correo);

  if (ev === 'BOOKING_CANCELLED') {
    if (!fila) {
      registrar('Cal.com', ev, claveEvento, 'Sin fila para esta cita, no se cambió nada');
      return { ok: true };
    }
    const citaActual = String(leer(fila, 'ID de la cita') || '');
    if (citaActual && citaActual !== uid) {        // cancelaron una cita vieja; la vigente es otra
      registrar('Cal.com', ev, claveEvento, 'Ignorado: la fila ' + fila + ' ya tiene otra cita vigente');
      return { ok: true };
    }
    escribir(fila, {
      'Estado': 'Canceló la llamada',
      'Agendó llamada': 'No',
      'Se quedó en': 'Canceló, hay que volver a contactarlo',
      'Última actividad': ahora
    });
    registrar('Cal.com', ev, claveEvento, 'Fila ' + fila + ': cancelada');
    return { ok: true };
  }

  // BOOKING_CREATED o BOOKING_RESCHEDULED
  if (!fila) {                                      // agendó sin pasar por el formulario
    fila = buscarOCrear('cal-' + uid.slice(0, 30), ahora);
    escribir(fila, {
      'Nombre': limpiar(asistente.name || valorResp(resp.name)),
      'Correo': correo,
      'Teléfono': String(valorResp(resp.attendeePhoneNumber) || asistente.phoneNumber || '').replace(/\D/g, ''),
      'Formulario completo': 'No',
      'Fuente': 'Cal.com directo'
    });
  }
  const v = { 'Última actividad': ahora };
  marcarAgendado(fila, p.startTime, uid, ahora, v);
  if (ev === 'BOOKING_RESCHEDULED') v['Se quedó en'] = 'Llamada reagendada';
  escribir(fila, v);
  registrar('Cal.com', ev, claveEvento, 'Fila ' + fila + (ev === 'BOOKING_RESCHEDULED' ? ': reagendada' : ': agendada'));
  return { ok: true };
}

/* ================================================================
   AGENDADO (lo usan la página y Cal.com; aplicarlo dos veces no cambia nada)
   ================================================================ */
function marcarAgendado(fila, inicio, uid, ahora, v) {
  const yaEstaba = leer(fila, 'Agendó llamada') === 'Sí';
  const citaAntes = String(leer(fila, 'ID de la cita') || '');
  v['Agendó llamada'] = 'Sí';
  v['Estado'] = 'Agendó llamada';
  v['Se quedó en'] = 'Llamada agendada';
  if (!leer(fila, 'Fecha en que agendó')) v['Fecha en que agendó'] = ahora;
  const fecha = inicio ? new Date(inicio) : null;
  if (fecha && !isNaN(fecha)) v['Fecha de la llamada'] = fecha;
  if (uid) v['ID de la cita'] = String(uid);

  const esNueva = !yaEstaba || (uid && citaAntes && citaAntes !== String(uid));
  if (AVISAR_POR_CORREO && esNueva) {
    const nombre = leer(fila, 'Nombre') || 'Un prospecto';
    const estado = leer(fila, 'Lead Status');
    const resumenCloser = [leer(fila, 'Resumen para el closer'), leer(fila, 'Qué debe hacer el closer')].filter(String).join('\n\n');
    const cuando = fecha && !isNaN(fecha)
      ? Utilities.formatDate(fecha, SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), "dd/MM/yyyy 'a las' HH:mm")
      : '';
    try {
      MailApp.sendEmail(Session.getEffectiveUser().getEmail(),
        (yaEstaba ? 'Llamada reagendada: ' : 'Nueva llamada agendada: ') + nombre + (estado ? ' (' + estado + ')' : ''),
        nombre + (yaEstaba ? ' cambió su llamada' : ' agendó su llamada') + (cuando ? ' para el ' + cuando : '') + '.\n\n' +
        'Correo: ' + (leer(fila, 'Correo') || '') + '\n' +
        'WhatsApp: +' + (leer(fila, 'Indicativo') || '') + ' ' + (leer(fila, 'Teléfono') || '') + '\n\n' +
        (resumenCloser ? resumenCloser + '\n\n' : '') +
        SpreadsheetApp.getActiveSpreadsheet().getUrl());
    } catch (err) {
      registrar('Correo', '', '', 'No se pudo enviar el aviso: ' + err.message);
    }
  }
}

/* ================================================================
   REGISTRO DE EVENTOS Y DUPLICADOS
   ================================================================ */
function hojaRegistro() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(REGISTRO);
  if (!sh) {
    sh = ss.insertSheet(REGISTRO);
    sh.getRange(1, 1, 1, 5).setValues([['Fecha', 'Origen', 'Evento', 'Clave del evento', 'Resultado']]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function registrar(origen, evento, clave, resultado) {
  hojaRegistro().appendRow([new Date(), origen, evento, clave, resultado]);
}

function yaProcesado(clave) {
  const sh = hojaRegistro();
  if (sh.getLastRow() < 2) return false;
  const encontrados = sh.getRange(2, 4, sh.getLastRow() - 1, 1)
    .createTextFinder(clave).matchEntireCell(true).findAll();
  return encontrados.some(r => {
    const res = String(sh.getRange(r.getRow(), 5).getValue());
    return !/^(Rechazado|Error)/.test(res) && res !== 'Duplicado ignorado';
  });
}

/* ================================================================
   UTILIDADES DE LA HOJA
   ================================================================ */
function hoja() { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA); }

let cacheColumnas = null;
function columnas() {
  if (cacheColumnas) return cacheColumnas;
  const sh = hoja();
  const enc = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  const m = {};
  enc.forEach((h, i) => { if (h) m[String(h).trim()] = i + 1; });
  return (cacheColumnas = m);
}

function buscarEn(col, valor) {
  const sh = hoja(), c = columnas()[col];
  if (!c || !valor || sh.getLastRow() < 2) return 0;
  const r = sh.getRange(2, c, sh.getLastRow() - 1, 1)
    .createTextFinder(String(valor)).matchEntireCell(true).findNext();
  return r ? r.getRow() : 0;
}

function buscarPorCorreo(correo) {
  const sh = hoja(), c = columnas()['Correo'];
  if (!c || sh.getLastRow() < 2) return 0;
  const vals = sh.getRange(2, c, sh.getLastRow() - 1, 1).getValues();
  for (let i = vals.length - 1; i >= 0; i--) {     // la más reciente primero
    if (String(vals[i][0]).trim().toLowerCase() === correo) return i + 2;
  }
  return 0;
}

function buscarOCrear(id, ahora) {
  const f = buscarEn('ID', id);
  if (f) return f;
  const sh = hoja(), c = columnas();
  const nueva = sh.getLastRow() + 1;
  sh.getRange(nueva, c['ID']).setNumberFormat('@').setValue(String(id));
  sh.getRange(nueva, c['Fecha de registro']).setValue(ahora);
  return nueva;
}

function leer(fila, col) {
  const c = columnas()[col];
  return c ? hoja().getRange(fila, c).getValue() : '';
}

function escribir(fila, valores) {
  const sh = hoja(), c = columnas();
  Object.keys(valores).forEach(k => {
    if (!c[k] || k === 'WhatsApp' || valores[k] === undefined) return;
    const celda = sh.getRange(fila, c[k]);
    if (k === 'Teléfono' || k === 'ID de la cita') celda.setNumberFormat('@');
    celda.setValue(valores[k]);
  });
}

function valorResp(r) {
  if (r == null) return '';
  return typeof r === 'object' ? (r.value == null ? '' : r.value) : r;
}

// quita caracteres que harían que la hoja lo interprete como fórmula
function limpiar(t) {
  return String(t == null ? '' : t).replace(/^[=+\-@\s]+/, '').slice(0, 1000).trim();
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
