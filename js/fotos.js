/* ==========================================================================
   Fotos de los invitados: el invitado escribe su código, elige fotos y se
   envían una por una al Apps Script (acción "foto"), que las guarda en una
   carpeta de Drive privada. Antes de subir, cada foto se reduce en el
   navegador para que pese poco.
   ========================================================================== */
(function () {
  const C = window.BODA;
  const DEMO = !C.rsvpEndpoint;
  const MAX_LADO = 2048;       // px del lado mayor tras reducir
  const MAX_SIN_REDUCIR = 12 * 1024 * 1024;

  const modal = document.getElementById("fotosModal");
  const card = modal.querySelector(".modal-card");
  const loading = modal.querySelector(".modal-loading");
  const fCodigo = document.getElementById("fotosCodigo");
  const inputCodigo = document.getElementById("fotosInputCodigo");
  const inputFotos = document.getElementById("fotosInput");
  const lista = document.getElementById("fotosList");
  const btnEnviar = document.getElementById("fotosEnviar");
  const stepSubir = modal.querySelector('[data-step="subir"]');

  let invitado = null;
  let archivos = [];
  let subiendo = false;

  /* ---------------- Abrir / cerrar ---------------- */
  function open() {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (!modal.querySelector(".step.active")) show("codigo");
    if (!inputCodigo.value) {
      try { inputCodigo.value = (JSON.parse(localStorage.getItem("boda-rsvp")) || {}).codigo || ""; } catch (e) {}
    }
    window.SFX && SFX.chime();
  }
  function close() {
    if (subiendo) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }
  function show(step) {
    modal.querySelectorAll(".step").forEach((s) => s.classList.toggle("active", s.dataset.step === step));
    modal.querySelectorAll("[data-error]").forEach((e) => (e.textContent = ""));
    card.scrollTop = 0;
  }
  const err = (el, msg) => (el.querySelector("[data-error]").textContent = msg);

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-fotos]")) { e.preventDefault(); open(); }
    if (e.target.closest("[data-fclose]")) close();
    if (e.target.closest("[data-fback]") && !subiendo) show("codigo");
    if (e.target.closest("[data-fmas]")) { reset(); show("subir"); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) close();
  });

  /* ---------------- Paso 1: código ---------------- */
  fCodigo.addEventListener("submit", async (e) => {
    e.preventDefault();
    const codigo = inputCodigo.value.trim().toUpperCase().replace(/\s+/g, "");
    if (!codigo) return err(fCodigo, "Escribe tu código de invitación.");
    loading.hidden = false;
    try {
      const r = await window.RSVP.lookup(codigo);
      if (!r.ok) return err(fCodigo, r.error || "No encontramos ese código.");
      invitado = { codigo: r.codigo || codigo, nombre: r.nombre };
      modal.querySelector("[data-fnombre]").textContent = r.nombre;
      reset();
      show("subir");
    } catch (x) {
      err(fCodigo, "No pudimos conectarnos. Intenta de nuevo en un momento.");
    } finally {
      loading.hidden = true;
    }
  });

  /* ---------------- Paso 2: elegir y subir ---------------- */
  function reset() {
    archivos = [];
    inputFotos.value = "";
    lista.innerHTML = "";
    btnEnviar.disabled = true;
    btnEnviar.textContent = "Subir fotos";
  }

  inputFotos.addEventListener("change", () => {
    const max = C.maxFotos || 30;
    const nuevos = [...inputFotos.files].filter((f) => f.type.startsWith("image/"));
    archivos = archivos.concat(nuevos).slice(0, max);
    inputFotos.value = "";
    lista.innerHTML = "";
    archivos.forEach((f) => {
      const li = document.createElement("li");
      const n = document.createElement("span");
      const st = document.createElement("span");
      n.textContent = f.name;
      st.textContent = "Lista";
      li.append(n, st);
      lista.append(li);
      f._li = li;
    });
    err(stepSubir, archivos.length >= max ? `Puedes subir hasta ${max} fotos por vez.` : "");
    btnEnviar.disabled = !archivos.length;
    btnEnviar.textContent = archivos.length ? `Subir ${archivos.length} foto${archivos.length > 1 ? "s" : ""}` : "Subir fotos";
  });

  btnEnviar.addEventListener("click", async () => {
    if (subiendo || !archivos.length) return;
    subiendo = true;
    btnEnviar.disabled = true;
    err(stepSubir, "");
    let ok = 0;
    for (let i = 0; i < archivos.length; i++) {
      const f = archivos[i];
      const st = f._li.lastChild;
      if (f._li.classList.contains("ok")) { ok++; continue; }
      btnEnviar.textContent = `Subiendo ${i + 1} de ${archivos.length}…`;
      st.textContent = "Subiendo…";
      try {
        const r = await subir(await preparar(f));
        if (!r.ok) throw new Error(r.error || "Error");
        f._li.className = "ok";
        st.textContent = "Lista ✓";
        ok++;
      } catch (x) {
        f._li.className = "err";
        st.textContent = "No se pudo";
      }
    }
    subiendo = false;
    if (ok === archivos.length) {
      modal.querySelector("[data-flisto]").textContent =
        `Recibimos ${ok} foto${ok > 1 ? "s" : ""}. Gracias por ayudarnos a guardar este día para siempre.`;
      show("listo");
    } else {
      err(stepSubir, `Se subieron ${ok} de ${archivos.length}. Toca el botón para reintentar las que faltan.`);
      btnEnviar.disabled = false;
      btnEnviar.textContent = "Reintentar";
    }
  });

  /* Reduce la foto a MAX_LADO px y la pasa a JPEG; si el navegador no puede
     leerla (p. ej. HEIC en Android), se envía tal cual si no es muy pesada. */
  async function preparar(file) {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      const k = Math.min(1, MAX_LADO / Math.max(bmp.width, bmp.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(bmp.width * k);
      cv.height = Math.round(bmp.height * k);
      cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
      bmp.close && bmp.close();
      const blob = await new Promise((res) => cv.toBlob(res, "image/jpeg", 0.86));
      if (blob) return { blob, mime: "image/jpeg" };
    } catch (e) {}
    if (file.size > MAX_SIN_REDUCIR) throw new Error("Muy pesada");
    return { blob: file, mime: file.type || "image/jpeg" };
  }

  function base64(blob) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).split(",")[1] || "");
      r.onerror = rej;
      r.readAsDataURL(blob);
    });
  }

  async function subir({ blob, mime }) {
    if (DEMO) {
      await new Promise((r) => setTimeout(r, 400));
      console.info("[Fotos demo] se subiría:", mime, Math.round(blob.size / 1024) + " KB");
      return { ok: true };
    }
    // text/plain evita el preflight CORS de Apps Script (igual que el RSVP)
    const r = await fetch(C.rsvpEndpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "foto", codigo: invitado.codigo, mime, data: await base64(blob) }),
      redirect: "follow",
    });
    return r.json();
  }
})();
