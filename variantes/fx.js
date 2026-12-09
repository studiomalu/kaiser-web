// Efectos de las variantes (v1 liviana, v2 media, v3 fuerte).
// Cada efecto se prende con una palabra en <body data-fx="...">: aparecer, capas, filamento, tilt, imprimir, flota.
// Todo respeta "reducir movimiento" del sistema. Sin innerHTML: solo DOM y variables CSS.
{
const fx = (document.body.dataset.fx || "").split(/\s+/);
const tiene = (n) => fx.includes(n);
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const raiz = document.documentElement;
const nuevo = (tag, clase) => { const e = document.createElement(tag); e.className = clase; return e; };

// Un solo observador para "aparecer" y "capas": marca .visto la primera vez que el elemento entra en pantalla.
const io = ("IntersectionObserver" in window) ? new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
}), { rootMargin: "0px 0px 12% 0px" }) : null;   // se activa un poco ANTES de entrar en pantalla
const observar = (n, clase) => { if (!io || quieto || n.classList.contains(clase)) return; n.classList.add(clase); io.observe(n); };

// 1) aparecer: bloques que suben en escalones (estilo pixel) al entrar en pantalla
if (tiene("aparecer")) {
  const SEL = ".niveles article, .tit, .dialogo, .faq-cab, .faq-lista details, .porque li, .resena, .av-panel, .hero-foto";
  document.querySelectorAll(SEL).forEach((n) => observar(n, "rev"));
  const g = document.getElementById("grilla");
  const cartas = () => g.querySelectorAll(".card").forEach((c, i) => { c.style.setProperty("--i", i % 3); observar(c, "rev"); });
  if (g) { cartas(); new MutationObserver(cartas).observe(g, { childList: true }); }
}

// 2) capas: los títulos se "imprimen" de abajo hacia arriba, capa por capa
if (tiene("capas")) document.querySelectorAll(".seccion h2, .faq h2, .av-panel h2, .porque h2, .resenas h2").forEach((h) => observar(h, "capas"));

// 3) filamento: cabezal de impresora que recorre el borde del header según cuánto bajaste
if (tiene("filamento")) {
  const h = document.querySelector(".header");
  const f = nuevo("div", "filamento"); f.setAttribute("aria-hidden", "true");
  f.append(nuevo("i", "fil-linea"), nuevo("i", "fil-cabezal"));
  h?.appendChild(f);
  let pendiente = false;
  const medir = () => { pendiente = false; const max = raiz.scrollHeight - innerHeight; raiz.style.setProperty("--p", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : "0"); };
  addEventListener("scroll", () => { if (!pendiente) { pendiente = true; requestAnimationFrame(medir); } }, { passive: true });
  addEventListener("resize", medir); medir();
}

// 4) tilt: las tarjetas se inclinan un poquito siguiendo el mouse (solo compu, nunca en celu)
if (tiene("tilt") && !quieto && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let actual = null;
  const soltar = () => { if (actual) { actual.style.setProperty("--rx", "0deg"); actual.style.setProperty("--ry", "0deg"); actual = null; } };
  document.addEventListener("pointermove", (e) => {
    const c = e.target.closest ? e.target.closest(".card") : null;
    if (c !== actual) soltar();
    if (!c) return;
    actual = c; const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.setProperty("--ry", (x * 7).toFixed(2) + "deg"); c.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
  }, { passive: true });
  document.addEventListener("pointerleave", soltar);
}

// 5) imprimir (v3): la pieza del hero se imprime capa por capa mientras bajás
const imp = document.querySelector(".imprimiendo");
if (tiene("imprimir") && imp) {
  const CAPAS = 50, PASADAS = 10, pct = imp.querySelector("[data-pct]"), capa = imp.querySelector("[data-capa]");
  let pendiente = false;
  const medir = () => {
    pendiente = false;
    const total = imp.offsetHeight - innerHeight;
    let p = total > 0 ? Math.min(1, Math.max(0, -imp.getBoundingClientRect().top / (total * .8))) : 1;
    if (quieto) p = 1;
    const n = Math.max(1, Math.round(p * CAPAS)), q = n / CAPAS, ida = (p * PASADAS * 2) % 2;
    imp.style.setProperty("--q", q.toFixed(4));
    imp.style.setProperty("--x", (ida < 1 ? ida : 2 - ida).toFixed(3));   // el cabezal va y vuelve 10 veces en toda la impresión (lento, no frenético)
    pct.textContent = Math.round(q * 100) + " %";
    capa.textContent = q >= 1 ? "¡Impresión terminada!" : `Imprimiendo capa ${n} de ${CAPAS}`;
    imp.classList.toggle("listo", q >= 1);
    imp.classList.toggle("empezado", p > .02);
  };
  addEventListener("scroll", () => { if (!pendiente) { pendiente = true; requestAnimationFrame(medir); } }, { passive: true });
  addEventListener("resize", medir); medir();
}

// 6) flota: botón de WhatsApp (o barra) que aparece en el celu después del hero
if (tiene("flota")) {
  const b = document.querySelector(".flota");
  const hero = document.querySelector(".banner, .imprimiendo");
  if (b && hero) {
    const ver = () => b.classList.toggle("on", scrollY > hero.offsetTop + hero.offsetHeight * .6);
    addEventListener("scroll", ver, { passive: true }); ver();
  }
}
}
