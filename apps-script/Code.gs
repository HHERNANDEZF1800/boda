/**
 * Backend de RSVP para la boda — Google Apps Script + Google Sheets
 *
 * Hojas:
 *  - Invitados:  Codigo | Nombre | Pases | Telefono | Notas
 *  - Respuestas: Codigo | Nombre | Asiste | Acompañantes | Total confirmados | Extras solicitados | Mensaje | Actualizado
 *  - Extras:     Codigo | Invitado | Nombre extra | Estado | Solicitado
 *    (Estado: Pendiente / Aprobado / Rechazado — lo cambian los novios a mano)
 *  - Reconfirmados: quienes confirmaron DOS veces (antes y durante la segunda etapa).
 *    Se crea sola; Respuestas conserva lo que contestaron la primera vez.
 *
 * Instalación: ver LEEME.md
 */

const MAX_ACOMP = 3;  // tope por invitación: el invitado + 3 (incluye adicionales solicitados)
const MAX_EXTRAS = 3;
// Carpeta de Drive donde se guardan las fotos de los invitados (el ID va en la URL de la carpeta)
const FOTOS_FOLDER_ID = "1IDNcdKZHJi1BCYGDjLpiKD6BsasgMlG6";
const MAX_FOTO_BYTES = 15 * 1024 * 1024;
// Protección contra adivinar códigos: tras MAX_FALLOS códigos inválidos en VENTANA_SEG segundos
// (contando a todos los visitantes juntos) se bloquean las consultas un rato.
const LONG_CODIGO = 8;  // caracteres de los códigos NUEVOS (los ya creados siguen funcionando)
const MAX_FALLOS = 40;
const VENTANA_SEG = 300;
// Tope de fotos por invitación y en total (protege tu cuota de Drive)
const MAX_FOTOS_INV = 40;
const MAX_FOTOS_TOTAL = 3000;
// Segunda etapa de confirmaciones: una semana antes de la boda (hora del centro de México).
// Si cambias la fecha, cámbiala también en js/config.js → reconfirmacionDesde.
const RECONFIRMACION_DESDE = new Date("2027-01-16T00:00:00-06:00");
const SH = { inv: "Invitados", resp: "Respuestas", ext: "Extras", reconf: "Reconfirmados" };
const HEAD_RECONF = ["Codigo", "Nombre", "Asiste", "Acompañantes", "Total confirmados", "Extras solicitados", "Mensaje", "Reconfirmado",
  "1a vez: Asiste", "1a vez: Total", "1a vez: Fecha"];

/* ---------- Ejecutar UNA vez desde el editor para crear las hojas ---------- */
function setup() {
  const ss = SpreadsheetApp.getActive();
  const mk = (name, headers, sample) => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.appendRow(headers);
      sh.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#F2C4C0");
      sh.setFrozenRows(1);
      (sample || []).forEach((r) => sh.appendRow(r));
    }
    return sh;
  };
  mk(SH.inv, ["Codigo", "Nombre", "Pases", "Telefono", "Notas"], [
    [generarCodigo_(), "Familia Ejemplo", 2, "", ""],
    [generarCodigo_(), "Juan Pérez", 2, "", ""],
  ]);
  mk(SH.resp, ["Codigo", "Nombre", "Asiste", "Acompañantes", "Total confirmados", "Extras solicitados", "Mensaje", "Actualizado"]);
  mk(SH.reconf, HEAD_RECONF);
  const ext = mk(SH.ext, ["Codigo", "Invitado", "Nombre extra", "Estado", "Solicitado"]);
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(["Pendiente", "Aprobado", "Rechazado"], true).build();
  ext.getRange("D2:D1000").setDataValidation(rule);
}

/* ---------- Llena códigos vacíos en la hoja Invitados ---------- */
function generarCodigosFaltantes() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.inv);
  const data = sh.getDataRange().getValues();
  const usados = new Set(data.slice(1).map((r) => String(r[0]).trim()).filter(Boolean));
  for (let i = 1; i < data.length; i++) {
    if (!String(data[i][0]).trim() && String(data[i][1]).trim()) {
      let c;
      do { c = generarCodigo_(); } while (usados.has(c));
      usados.add(c);
      sh.getRange(i + 1, 1).setValue(c);
      if (!data[i][2]) sh.getRange(i + 1, 3).setValue(2); // por defecto: persona + 1
    }
  }
}

function generarCodigo_() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O/1/I para evitar confusiones
  let s = "";
  for (let i = 0; i < LONG_CODIGO; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return s;
}

/* ---------- API ---------- */
function doGet(e) {
  const p = e.parameter || {};
  if (p.action === "lookup") return json_(lookup_(p.codigo));
  return json_({ ok: true, msg: "RSVP API" });
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: "JSON inválido" }); }
  if (body.action === "rsvp") return json_(guardar_(body));
  if (body.action === "foto") return json_(guardarFoto_(body));
  return json_({ ok: false, error: "Acción desconocida" });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function norm_(c) { return String(c || "").trim().toUpperCase().replace(/\s+/g, ""); }
function clean_(s, max) { return String(s || "").replace(/\s+/g, " ").trim().slice(0, max || 80); }

function buscarInvitado_(codigo) {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.inv);
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (norm_(rows[i][0]) === codigo) {
      const pases = Math.min(1 + MAX_ACOMP, Math.max(1, Number(rows[i][2]) || 2));
      return { codigo, nombre: String(rows[i][1]), pases };
    }
  }
  return null;
}

/* ---------- Segunda etapa ---------- */
function etapa_() { return new Date() >= RECONFIRMACION_DESDE ? 2 : 1; }

// Devuelve { n: número de fila, v: valores } de un código, o null
function buscarFila_(sh, codigo) {
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (norm_(rows[i][0]) === codigo) return { n: i + 1, v: rows[i] };
  }
  return null;
}

// Cuenta como segunda vez sólo si la respuesta en Respuestas es anterior a la segunda etapa.
// Quien contesta por primera vez durante la segunda etapa se queda en Respuestas.
function esSegundaVez_(primera) {
  return etapa_() === 2 && !!primera && !(new Date(primera.v[7]) >= RECONFIRMACION_DESDE);
}

function hojaReconf_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SH.reconf);
  if (!sh) sh = ss.insertSheet(SH.reconf);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEAD_RECONF);
    sh.getRange(1, 1, 1, HEAD_RECONF.length).setFontWeight("bold").setBackground("#F2C4C0");
    sh.setFrozenRows(1);
  }
  return sh;
}

/* ---------- Límite de intentos fallidos (global, en caché) ---------- */
const MSG_BLOQUEO = "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.";
function fallos_() {
  try {
    const f = JSON.parse(CacheService.getScriptCache().get("fallos") || "null");
    if (f && Date.now() - f.t < VENTANA_SEG * 1000) return f;
  } catch (e) {}
  return { n: 0, t: Date.now() };
}
function bloqueado_() { return fallos_().n >= MAX_FALLOS; }
function registrarFallo_() {
  const f = fallos_();
  f.n++;
  CacheService.getScriptCache().put("fallos", JSON.stringify(f), VENTANA_SEG);
}
// Busca el invitado respetando el bloqueo; devuelve { inv } o { error }
function validar_(codigo) {
  if (bloqueado_()) return { error: MSG_BLOQUEO };
  const inv = buscarInvitado_(codigo);
  if (!inv) { registrarFallo_(); return { error: "Código no válido." }; }
  return { inv };
}

function lookup_(raw) {
  const codigo = norm_(raw);
  if (!codigo) return { ok: false, error: "Escribe tu código de invitación." };
  const v = validar_(codigo);
  if (v.error) return { ok: false, error: v.error === "Código no válido." ? "No encontramos ese código. Revisa tu invitación." : v.error };
  const inv = v.inv;

  const ss = SpreadsheetApp.getActive();
  let respuesta = null;
  const primera = buscarFila_(ss.getSheetByName(SH.resp), codigo);
  const segundaVez = esSegundaVez_(primera);
  // Si ya reconfirmó, se muestra esa última respuesta
  const segunda = segundaVez ? buscarFila_(hojaReconf_(), codigo) : null;
  const fila = segunda || primera;
  if (fila) {
    const r = fila.v;
    respuesta = {
      asiste: r[2] === "Sí",
      acompanantes: String(r[3] || "").split(" | ").filter(Boolean),
      numAcompanantes: r[2] === "Sí" ? Math.max(0, (Number(r[4]) || 1) - 1) : 0,
      mensaje: String(r[6] || ""),
      extras: [],
    };
  }
  if (respuesta) {
    const ext = ss.getSheetByName(SH.ext).getDataRange().getValues();
    for (let i = 1; i < ext.length; i++) {
      if (norm_(ext[i][0]) === codigo) respuesta.extras.push({ nombre: String(ext[i][2]), estado: String(ext[i][3] || "Pendiente") });
    }
  }
  return { ok: true, codigo: inv.codigo, nombre: inv.nombre, pases: inv.pases, respuesta, segundaVez, reconfirmado: !!segunda };
}

function guardar_(b) {
  const codigo = norm_(b.codigo);
  const v = validar_(codigo);   // antes de tomar el lock
  if (v.error) return { ok: false, error: v.error };
  const inv = v.inv;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {

    const asiste = b.asiste === true;
    // Número de acompañantes: lo elegido, sin pasar del pase; si no viene, se cuentan los nombres
    const nombres = (b.acompanantes || []).map((s) => clean_(s)).filter(Boolean);
    const pedido = b.numAcompanantes == null ? nombres.length : Math.floor(Number(b.numAcompanantes) || 0);
    const num = asiste ? Math.max(0, Math.min(pedido, inv.pases - 1)) : 0;
    const acomp = nombres.slice(0, num);
    const extras = asiste ? (b.extras || []).map((s) => clean_(s)).filter(Boolean).slice(0, Math.min(MAX_EXTRAS, MAX_ACOMP - num)) : [];
    const mensaje = clean_(b.mensaje, 500);
    const total = asiste ? 1 + num : 0;
    const now = new Date();

    const ss = SpreadsheetApp.getActive();
    // Respuestas: actualizar o insertar. Si es la segunda confirmación, va a Reconfirmados
    // y la fila original de Respuestas no se toca.
    const rs = ss.getSheetByName(SH.resp);
    const primera = buscarFila_(rs, codigo);
    const segundaVez = esSegundaVez_(primera);
    const fila = [codigo, inv.nombre, asiste ? "Sí" : "No", acomp.join(" | "), total, extras.length, mensaje, now];
    if (segundaVez) fila.push(primera.v[2], primera.v[4], primera.v[7]);
    const destino = segundaVez ? hojaReconf_() : rs;
    const previa = segundaVez ? buscarFila_(destino, codigo) : primera;
    if (previa) destino.getRange(previa.n, 1, 1, fila.length).setValues([fila]);
    else destino.appendRow(fila);

    // Extras: conservar Aprobado/Rechazado, quitar pendientes que ya no vienen, agregar nuevos
    const es = ss.getSheetByName(SH.ext);
    const ev = es.getDataRange().getValues();
    const wanted = new Set(extras.map((n) => n.toLowerCase()));
    const existing = new Set();
    for (let i = ev.length - 1; i >= 1; i--) {
      if (norm_(ev[i][0]) !== codigo) continue;
      const name = String(ev[i][2]).toLowerCase();
      const estado = String(ev[i][3] || "Pendiente");
      if (!wanted.has(name) && estado === "Pendiente") es.deleteRow(i + 1);
      else existing.add(name);
    }
    extras.forEach((n) => {
      if (!existing.has(n.toLowerCase())) es.appendRow([codigo, inv.nombre, n, "Pendiente", now]);
    });

    return { ok: true, segundaVez };
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Fotos de los invitados ----------
   Recibe una foto (base64) y la guarda en la carpeta FOTOS_FOLDER_ID.
   Sólo con un código válido; el invitado nunca tiene acceso a la carpeta. */
function guardarFoto_(b) {
  const codigo = norm_(b.codigo);
  const v = validar_(codigo);
  if (v.error) return { ok: false, error: v.error };
  const inv = v.inv;
  let bytes;
  try { bytes = Utilities.base64Decode(String(b.data || "")); } catch (err) { return { ok: false, error: "Archivo dañado." }; }
  if (!bytes.length || bytes.length > MAX_FOTO_BYTES) return { ok: false, error: "La foto es demasiado grande." };
  // El tipo se decide por el contenido real, no por lo que declare el navegador
  const tipo = tipoImagen_(bytes);
  if (!tipo) return { ok: false, error: "Sólo se aceptan fotos (JPG, PNG, WebP o HEIC)." };

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const props = PropertiesService.getScriptProperties();
    const kInv = "fotos_" + codigo;
    const nInv = Number(props.getProperty(kInv) || 0);
    const nTot = Number(props.getProperty("fotos_total") || 0);
    if (nInv >= MAX_FOTOS_INV) return { ok: false, error: "Ya alcanzaste el máximo de fotos por invitación." };
    if (nTot >= MAX_FOTOS_TOTAL) return { ok: false, error: "Se alcanzó el límite de fotos. Escríbenos y las recibimos por otro medio." };

    const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyyMMdd-HHmmss");
    const nombre = `${clean_(inv.nombre, 60)} - ${codigo} - ${stamp}-${Math.floor(Math.random() * 1e4)}.${tipo.ext}`;
    DriveApp.getFolderById(FOTOS_FOLDER_ID).createFile(Utilities.newBlob(bytes, tipo.mime, nombre));
    props.setProperty(kInv, String(nInv + 1));
    props.setProperty("fotos_total", String(nTot + 1));
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

// Reconoce JPEG, PNG, WebP y HEIC/HEIF por sus primeros bytes
function tipoImagen_(b) {
  const u = (i) => (b[i] || 0) & 0xFF;
  const txt = (a, n) => String.fromCharCode.apply(null, Array.from({ length: n }, (_, k) => u(a + k)));
  if (u(0) === 0xFF && u(1) === 0xD8 && u(2) === 0xFF) return { mime: "image/jpeg", ext: "jpg" };
  if (u(0) === 0x89 && txt(1, 3) === "PNG") return { mime: "image/png", ext: "png" };
  if (txt(0, 4) === "RIFF" && txt(8, 4) === "WEBP") return { mime: "image/webp", ext: "webp" };
  if (txt(4, 4) === "ftyp" && /^(heic|heix|heim|heis|hevc|hevx|mif1|msf1)$/.test(txt(8, 4))) return { mime: "image/heic", ext: "heic" };
  return null;
}
