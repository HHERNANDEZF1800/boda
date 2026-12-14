/* ==========================================================================
   Página principal: contenido, scroll suave, vista diagonal/vertical,
   pantalla de entrada, navegación, cuenta regresiva y pétalos.
   ========================================================================== */
(function () {
  const C = window.BODA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const body = document.body;

  /* ---------------- 1. Contenido desde config.js ---------------- */
  const binds = {
    nombres: `${C.novios.el} & ${C.novios.ella}`,
    nombresHtml: `${esc(C.novios.el)}<span class="amp">&amp;</span>${esc(C.novios.ella)}`,
    iniciales: C.novios.iniciales,
    fechaTexto: C.fechaTexto,
    frase: C.frase,
    vestimentaCodigo: C.vestimenta.codigo,
    vestimentaNota: C.vestimenta.nota,
    fechaLimiteRsvp: C.fechaLimiteRsvp,
    regalosMensaje: C.regalos.mensaje,
  };
  $$("[data-bind]").forEach((el) => {
    const k = el.dataset.bind;
    if (k.endsWith("Html")) el.innerHTML = binds[k];
    else el.textContent = binds[k] ?? "";
  });
  document.title = `${C.novios.el} & ${C.novios.ella} · Nuestra boda`;
  $$("[data-bind-src]").forEach((el) => { if (C[el.dataset.bindSrc]) el.src = C[el.dataset.bindSrc]; });

  /* Los novios: cada perfil con su pila de fotos */
  const perfiles = C.perfiles || [];
  $("#couple").innerHTML = perfiles
    .map(
      (p, i) => `
    ${i === 1 ? '<div class="couple-amp rv"><span>&amp;</span></div>' : ""}
    <article class="person rv">
      <div class="stack" tabindex="0" role="button" aria-label="Ver otra foto de ${esc(p.nombre)}">
        ${(p.fotos || []).map((f, k) => `<figure class="photo" style="--i:${k}"><img src="${esc(f)}" alt="${esc(p.nombre)} ${k + 1}" loading="lazy"></figure>`).join("")}
      </div>
      <p class="eyebrow">${esc(p.rol)}</p>
      <h3 class="person-name">${esc(p.nombre)}</h3>
      <p class="muted">${esc(p.texto)}</p>
    </article>`
    )
    .join("");

  $("#timeline").innerHTML = C.historia
    .map(
      (h) => `
    <article class="chapter">
      <div class="chapter-photo rv"><figure class="photo"><img src="${esc(h.foto)}" alt="${esc(h.titulo)}" loading="lazy"></figure></div>
      <div class="chapter-text rv">
        <div class="chapter-year">${esc(h.fecha)}</div>
        <h3>${esc(h.titulo)}</h3>
        <p>${esc(h.texto)}</p>
      </div>
    </article>`
    )
    .join("");

  const m = C.mascota;
  $("#pet").innerHTML = `
    <div class="rv">
      <div class="stack" tabindex="0" role="button" aria-label="Ver otra foto de ${esc(m.nombre)}">
        ${m.fotos.map((f, k) => `<figure class="photo" style="--i:${k}"><img src="${esc(f)}" alt="${esc(m.nombre)} ${k + 1}" loading="lazy"></figure>`).join("")}
      </div>
    </div>
    <div class="rv">
      <svg class="pet-paw"><use href="#paw"/></svg>
      <p class="pet-name">${esc(m.nombre)}</p>
      <h3>${esc(m.titulo)}</h3>
      <p class="muted">${esc(m.texto)}</p>
    </div>`;

  // Rotar fotos de la pila: al tocar y automáticamente
  function cycle(stack) {
    const first = stack.querySelector(".photo");
    if (!first || stack.children.length < 2 || stack.dataset.busy) return;
    stack.dataset.busy = "1";
    first.classList.add("out");
    setTimeout(() => {
      first.classList.remove("out");
      stack.appendChild(first);
      [...stack.children].forEach((f, k) => f.style.setProperty("--i", k));
      delete stack.dataset.busy;
    }, 450);
  }
  $$(".stack").forEach((st, i) => {
    st.addEventListener("click", () => { cycle(st); window.SFX && SFX.tick(); });
    st.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cycle(st); } });
    setTimeout(() => setInterval(() => cycle(st), 5200), i * 2600);
  });

  /* Padres y padrinos */
  // "† Nombre" (en memoria): la cruz se dibuja con CSS para que no salga como emoji
  const nombres = (l) => l.map((n) => `<li>${esc(n).replace(/^†\s*/, '<i class="cruz" role="img" aria-label="En memoria de"></i>')}</li>`).join("");
  $("#padres").innerHTML = C.padres
    .map(
      (p) => `
    <div class="event rv">
      <p class="eyebrow">${esc(p.de)}</p>
      <div class="time">${esc(p.hijo)}</div>
      <ul class="names">${nombres(p.nombres)}</ul>
    </div>`
    )
    .join("");
  $("#padrinosList").innerHTML = C.padrinos
    .map(
      (p) => `
    <div class="rv">
      <p class="eyebrow">${esc(p.tipo)}</p>
      <ul class="names">${nombres(p.nombres)}</ul>
    </div>`
    )
    .join("");

  /* Mesa de regalos: tienda (opcional) y lluvia de sobres */
  const { liverpool, sobres } = C.regalos;
  $("#gifts").innerHTML = `
    ${liverpool ? `
    <div class="event rv">
      <svg><use href="#gift"/></svg>
      <p class="eyebrow">Mesa de regalos</p>
      <h3>Liverpool</h3>
      ${liverpool.codigo
        ? `<p class="muted">Número de evento</p><p class="gift-code">${esc(liverpool.codigo)}</p>
      <a class="gift-qr" href="${esc(liverpool.url)}" target="_blank" rel="noopener"><img src="${esc(liverpool.qr)}" alt="Código QR de la mesa de regalos" width="170" height="170"></a>
      <p class="muted small">Escanea el código o toca el botón</p>
      <a class="btn btn-ghost btn-sm" href="${esc(liverpool.url)}" target="_blank" rel="noopener">Ver mesa de regalos</a>`
        : `<p class="muted">Número de evento: próximamente.</p>`}
    </div>` : ""}
    ${sobres ? `
    <div class="event rv">
      <svg><use href="#envelope"/></svg>
      <p class="eyebrow">Regalo en efectivo</p>
      <h3>Lluvia de sobres</h3>
      <p class="muted">${esc(sobres)}</p>
    </div>` : ""}`;

  const icons = ["church", "glasses", "ring"];
  $("#events").innerHTML = C.eventos
    .map(
      (ev, i) => `
    <div class="event rv">
      <svg><use href="#${icons[i % icons.length]}"/></svg>
      <p class="eyebrow">${esc(ev.tipo)}</p>
      <div class="time">${esc(ev.hora)}</div>
      <h3>${esc(ev.lugar)}</h3>
      <address>${esc(ev.direccion)}</address>
      ${ev.foto ? `<figure class="event-foto"><img src="${esc(ev.foto)}" alt="${esc(ev.lugar)}" loading="lazy">${ev.credito ? `<figcaption>${esc(ev.credito)}</figcaption>` : ""}</figure>` : ""}
      ${ev.coords ? `<a class="event-map" href="${esc(ev.mapa)}" target="_blank" rel="noopener" aria-label="Abrir ${esc(ev.lugar)} en Google Maps">
        <iframe src="https://maps.google.com/maps?q=${ev.coords.join(",")}&z=16&hl=es&output=embed" loading="lazy" tabindex="-1" title="Mapa: ${esc(ev.lugar)}"></iframe>
      </a>` : ""}
      <a class="btn btn-ghost btn-sm" href="${esc(ev.mapa)}" target="_blank" rel="noopener">Cómo llegar</a>
    </div>`
    )
    .join("");

  const palette = [
    ["#2F3E2C", "Verde musgo"], ["#8FA58A", "Salvia"], ["#A89A8E", "Mushroom"],
    ["#C8892A", "Ámbar"], ["#F2C4C0", "Rosa blush"], ["#7A1F2E", "Vino"],
  ];
  $("#swatches").innerHTML = palette.map(([c, n]) => `<div class="swatch"><i style="--sw:${c}"></i><span>${n}</span></div>`).join("");

  $("#gallery").innerHTML = C.galeria
    .map((src) => `<figure class="photo rv"><img src="${esc(src)}" alt="" loading="lazy"></figure>`)
    .join("");
  if (C.subirFotos) $("#uploadFotos").hidden = false;

  /* ---------------- 2. Motor de scroll ---------------- */
  const world = $("#world");
  const spacer = $("#spacer");
  const progress = $("#progress i");
  const isTouch = matchMedia("(pointer: coarse)").matches;
  let target = window.scrollY;
  let current = target;
  let vh = innerHeight;
  let worldH = 0;
  let reveals = [];
  let sections = [];

  function measure() {
    vh = innerHeight;
    worldH = world.offsetHeight;
    spacer.style.height = worldH + "px";
    reveals = $$(".rv", world).map((el) => ({ el, y: offsetIn(el) }));
    sections = $$("section.sec", world).map((el) => ({ id: el.id, y: el.offsetTop, h: el.offsetHeight }));
  }
  function offsetIn(el) {
    let y = 0;
    while (el && el !== world) { y += el.offsetTop; el = el.offsetParent; }
    return y;
  }

  window.addEventListener("scroll", () => (target = window.scrollY), { passive: true });
  window.addEventListener("resize", () => { measure(); target = window.scrollY; });

  let lastActive = "";
  function frame() {
    const ease = isTouch ? 0.22 : 0.085;
    current += (target - current) * ease;
    if (Math.abs(target - current) < 0.05) current = target;
    // El punto (scroll + mitad de pantalla) del mundo queda en el centro del plano
    world.style.transform = `translate3d(0, ${-(current + vh / 2)}px, 0)`;

    const max = Math.max(1, worldH - vh);
    progress.style.height = Math.min(100, (current / max) * 100) + "%";

    // Revelado: en diagonal se ve más contenido a la vez
    const ahead = body.classList.contains("view-diagonal") ? vh * 1.25 : vh * 0.88;
    for (const r of reveals) {
      if (!r.done && r.y < current + ahead) { r.el.classList.add("in"); r.done = true; }
    }

    // Sección activa
    const mid = current + vh * 0.45;
    let act = sections[0] && sections[0].id;
    for (const s of sections) if (mid >= s.y) act = s.id;
    if (act !== lastActive) {
      lastActive = act;
      $$(".nav-list a").forEach((a) => a.classList.toggle("active", a.dataset.goto === act));
    }
    body.classList.toggle("show-fab", current > vh * 0.6 && act !== "rsvp" && !body.classList.contains("is-gated"));

    requestAnimationFrame(frame);
  }

  function goTo(id) {
    const s = sections.find((x) => x.id === id);
    if (!s) return;
    window.scrollTo(0, Math.min(s.y, worldH - vh));
    target = window.scrollY;
    body.classList.remove("menu-open");
    window.SFX && SFX.tick();
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-goto]");
    if (a) { e.preventDefault(); goTo(a.dataset.goto); }
  });

  // Teclado: flechas / AvPág ya funcionan con el scroll nativo.

  /* ---------------- 3. Vista diagonal / vertical ---------------- */
  const viewBtn = $("#viewToggle");
  function setView(v, sound) {
    body.classList.toggle("view-diagonal", v === "diagonal");
    body.classList.toggle("view-vertical", v === "vertical");
    viewBtn.classList.toggle("is-b", v === "vertical");
    // el ancho de la columna puede cambiar entre vistas (móvil): volver a medir
    if (typeof measure === "function" && worldH) { measure(); target = window.scrollY; }
    if (sound) window.SFX && SFX.whoosh();
  }
  // Vertical por defecto; solo se recuerda la vista si se eligió con el botón
  let savedView = "vertical";
  try { savedView = localStorage.getItem("boda-vista") || "vertical"; } catch (e) {}
  setView(savedView);
  viewBtn.addEventListener("click", () => {
    const v = body.classList.contains("view-diagonal") ? "vertical" : "diagonal";
    setView(v, true);
    try { localStorage.setItem("boda-vista", v); } catch (e) {}
  });

  /* ---------------- 4. Sonido ---------------- */
  const soundBtn = $("#soundToggle");
  soundBtn.addEventListener("click", () => {
    const on = !SFX.enabled;
    SFX.setEnabled(on);
    soundBtn.classList.toggle("is-b", !on);
    if (on) SFX.tick();
  });

  /* ---------------- 5. Menú móvil ---------------- */
  $("#menuToggle").addEventListener("click", () => body.classList.toggle("menu-open"));

  /* ---------------- 6. Pantalla de entrada ---------------- */
  const gate = $("#gate");
  $("#enterBtn").addEventListener("click", () => {
    window.SFX && SFX.start();
    window.SFX && SFX.chime();
    gate.classList.add("open");
    body.classList.remove("is-gated");
    setTimeout(() => gate.classList.add("gone"), 1500);
    // Modal de confirmación al entrar (si no ha respondido en este dispositivo)
    setTimeout(() => {
      if (!RSVP.openFromUrl() && !RSVP.alreadyAnswered()) RSVP.open();
    }, 1700);
  });

  /* ---------------- 7. Cuenta regresiva ---------------- */
  const wedding = new Date(C.fecha).getTime();
  const cd = Object.fromEntries($$("[data-cd]").map((el) => [el.dataset.cd, el]));
  function tickCountdown() {
    let d = Math.max(0, wedding - Date.now()) / 1000;
    const days = Math.floor(d / 86400); d -= days * 86400;
    const h = Math.floor(d / 3600); d -= h * 3600;
    const mi = Math.floor(d / 60);
    const s = Math.floor(d - mi * 60);
    cd.d.textContent = days;
    cd.h.textContent = String(h).padStart(2, "0");
    cd.m.textContent = String(mi).padStart(2, "0");
    cd.s.textContent = String(s).padStart(2, "0");
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* ---------------- 8. Pétalos ---------------- */
  const cv = $("#petals");
  const ctx = cv.getContext("2d");
  const colors = ["#F2C4C0", "#E9A9A4", "#7A1F2E", "#C8892A", "#8FA58A"];
  let petals = [];
  function resizeCanvas() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = innerWidth * dpr;
    cv.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(34, innerWidth / 40));
    petals = Array.from({ length: n }, () => newPetal(true));
  }
  function newPetal(anywhere) {
    return {
      x: Math.random() * innerWidth,
      y: anywhere ? Math.random() * innerHeight : -20,
      r: 4 + Math.random() * 7,
      vy: 0.25 + Math.random() * 0.6,
      vx: -0.2 + Math.random() * 0.5,
      a: Math.random() * Math.PI * 2,
      va: -0.02 + Math.random() * 0.04,
      sway: Math.random() * Math.PI * 2,
      c: colors[(Math.random() * colors.length) | 0],
      o: 0.35 + Math.random() * 0.45,
    };
  }
  let lastScroll = 0;
  function drawPetals() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const dv = (current - lastScroll) * 0.15; // reaccionan al scroll
    lastScroll = current;
    for (const p of petals) {
      p.sway += 0.015;
      p.x += p.vx + Math.sin(p.sway) * 0.4;
      p.y += p.vy - dv * (p.r / 10);
      p.a += p.va;
      if (p.y > innerHeight + 20 || p.x > innerWidth + 20 || p.x < -20 || p.y < -40) Object.assign(p, newPetal(false), p.y < -40 ? { y: innerHeight + 10 } : {});
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.scale(1, 0.55 + Math.sin(p.sway * 2) * 0.25);
      ctx.globalAlpha = p.o;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.moveTo(0, -p.r);
      ctx.bezierCurveTo(p.r, -p.r, p.r, p.r * 0.6, 0, p.r);
      ctx.bezierCurveTo(-p.r, p.r * 0.6, -p.r, -p.r, 0, -p.r);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(drawPetals);
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced) {
    resizeCanvas();
    addEventListener("resize", resizeCanvas);
    requestAnimationFrame(drawPetals);
  }

  /* ---------------- Arranque ---------------- */
  measure();
  // Re-medir cuando carguen fuentes e imágenes
  document.fonts && document.fonts.ready.then(measure);
  addEventListener("load", measure);
  $$("img", world).forEach((img) => img.addEventListener("load", measure, { once: true }));
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  target = current = 0;
  requestAnimationFrame(frame);
})();
