// Kaiser 3D: destacados (carrusel), catálogo con buscador y filtros, ficha, cotizador y contacto.
// Sin innerHTML con datos: todo con textContent/DOM. Los datos vienen de la base online (online.js) o de datos.js.
(async () => {
const D = (await datosOnline()) || datosLocales();
window.KAISER = D; document.dispatchEvent(new CustomEvent("kaiser-datos"));
const OPC = new Map(D.grupos.flatMap((g) => g.opciones.map((o) => [o.id, o])));
const G1 = D.grupos[0] ? new Set(D.grupos[0].opciones.map((o) => o.id)) : new Set();
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, clase, texto) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto != null) e.textContent = texto; return e; };
const wa = (texto) => `https://wa.me/${MARCA.whatsapp}?text=${encodeURIComponent(texto)}`;
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const nombresCat = (p) => p.ops.filter((o) => G1.has(o)).map((o) => OPC.get(o).nombre);   // opciones del primer grupo (Categoría)
const ETIQ = { listo: ["Listo para entregar", "Se imprime a pedido"], pedido: ["A pedido", "Se imprime a pedido"], agotado: ["Agotado", "Agotado por ahora"] };
const desde = (p) => { const v = p.tamanos.map((t) => t[1]).filter(Boolean); return v.length ? "desde " + pesos(Math.min(...v)) : "a cotizar"; };
const foto = (src, alt, clase) => { const i = document.createElement("img"); i.src = src; i.alt = alt; i.loading = "lazy"; i.decoding = "async"; if (clase) i.className = clase; return i; };

document.querySelectorAll("[data-marca]").forEach((n) => (n.textContent = MARCA.nombre));
document.querySelectorAll("[data-wa]").forEach((a) => (a.href = wa(a.dataset.wa || `Hola ${MARCA.nombre}! Quería consultar`)));
const REDES = { instagram: MARCA.instagram && `https://instagram.com/${MARCA.instagram}`, tiktok: MARCA.tiktok && `https://www.tiktok.com/@${MARCA.tiktok}`,
  whatsapp: wa(`Hola ${MARCA.nombre}! Quería consultar`), mail: MARCA.mail && `mailto:${MARCA.mail}`, mercadolibre: MARCA.mercadolibre };
document.querySelectorAll("[data-red]").forEach((a) => { const u = REDES[a.dataset.red]; if (u) a.href = u; else a.hidden = true; });
if (MARCA.mercadolibre) document.querySelectorAll(".nav-links").forEach((n) => {
  const ml = el("a", "nav-ml", "Mercado Libre"); ml.href = MARCA.mercadolibre; ml.target = "_blank"; ml.rel = "noopener"; n.appendChild(ml);
});

// ---------- carrusel de fotos (ficha): swipe, flechas, puntos
const carrusel = (fotos, nombre) => {
  const caja = el("div", "carrusel"), pista = el("div", "car-pista"), puntos = el("div", "car-puntos");
  fotos.forEach((src, i) => {
    pista.appendChild(foto(src, `${nombre} ${i + 1}`, "foto-real"));
    const pt = el("button", "car-punto" + (i ? "" : " on")); pt.type = "button"; pt.setAttribute("aria-label", `Foto ${i + 1}`);
    pt.addEventListener("click", () => ir(i)); puntos.appendChild(pt);
  });
  const ir = (i) => { const n = fotos.length; pista.scrollTo({ left: ((i % n + n) % n) * pista.clientWidth, behavior: quieto ? "auto" : "smooth" }); };
  const actual = () => Math.round(pista.scrollLeft / Math.max(1, pista.clientWidth));
  const flecha = (cls, txt, d) => { const b = el("button", "car-btn " + cls, txt); b.type = "button"; b.setAttribute("aria-label", d > 0 ? "Siguiente" : "Anterior"); b.addEventListener("click", () => ir(actual() + d)); return b; };
  pista.addEventListener("scroll", () => { const a = actual(); puntos.querySelectorAll(".car-punto").forEach((x, i) => x.classList.toggle("on", i === a)); }, { passive: true });
  caja.append(pista);
  if (fotos.length > 1) caja.append(flecha("prev", "‹", -1), flecha("next", "›", 1), puntos);
  return caja;
};

// ---------- DESTACADOS (home): carrusel que pasa solo cada 5 s; tocar la foto pasa a la siguiente
const dest = $("#destacados");
if (dest) {
  const lista = D.destacados;
  const pista = el("div", "dest-pista"), puntos = el("div", "dest-puntos"), barra = el("i", "dest-tiempo");
  lista.forEach((p, i) => {
    const s = el("article", "dest-slide"); s.setAttribute("aria-roledescription", "diapositiva"); s.setAttribute("aria-label", `${i + 1} de ${lista.length}: ${p.nombre}`);
    const f = el("button", "dest-foto"); f.type = "button"; f.setAttribute("aria-label", "Siguiente producto");
    f.appendChild(foto(p.fotos[0], p.nombre)); f.addEventListener("click", () => ir(actual + 1, true));
    const info = el("div", "dest-info");
    info.append(el("p", "dest-num", String(i + 1).padStart(2, "0") + " / " + String(lista.length).padStart(2, "0")),
      el("p", "card-cat", nombresCat(p).slice(0, 2).join(" · ")), el("h3", "dest-nombre", p.nombre), el("p", "dest-desc", p.desc),
      el("p", "dest-precio", desde(p)));
    const bs = el("div", "dest-btns");
    const b = el("button", "btn", "Ver ficha"); b.type = "button"; b.addEventListener("click", () => abrirFicha(p));
    const w = el("a", "btn btn-sec", "Pedir"); w.href = wa(`Hola ${MARCA.nombre}! Me interesa: ${p.nombre}. ¿Está disponible?`); w.target = "_blank"; w.rel = "noopener";
    bs.append(b, w); info.appendChild(bs);
    s.append(f, info); pista.appendChild(s);
    const pt = el("button", "dest-punto" + (i ? "" : " on")); pt.type = "button"; pt.setAttribute("aria-label", `Ver ${p.nombre}`);
    pt.addEventListener("click", () => ir(i, true)); puntos.appendChild(pt);
  });
  const prev = el("button", "dest-flecha prev", "‹"), next = el("button", "dest-flecha next", "›");
  [prev, next].forEach((b, k) => { b.type = "button"; b.setAttribute("aria-label", k ? "Siguiente" : "Anterior"); b.addEventListener("click", () => ir(actual + (k ? 1 : -1), true)); });
  dest.append(pista, puntos, barra);
  // flechas por fuera de la caja: van en un envoltorio alrededor del carrusel
  const env = el("div", "dest-env"); dest.before(env); env.append(prev, dest, next);
  let actual = 0, t = 0;
  const N = lista.length, ESPERA = 5000;
  const ir = (i, mano) => {
    actual = (i % N + N) % N;
    pista.style.transform = `translateX(${-actual * 100}%)`;
    pista.querySelectorAll(".dest-slide").forEach((s, k) => { s.classList.toggle("on", k === actual); s.inert = k !== actual; });
    puntos.querySelectorAll(".dest-punto").forEach((x, k) => x.classList.toggle("on", k === actual));
    if (mano || true) reiniciar();
  };
  const reiniciar = () => {
    clearTimeout(t); barra.style.animation = "none"; void barra.offsetWidth;
    if (quieto || document.hidden) return;
    barra.style.animation = `dest-tiempo ${ESPERA}ms linear forwards`;
    t = setTimeout(() => ir(actual + 1), ESPERA);
  };
  // swipe en celu
  let x0 = null;
  pista.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") x0 = e.clientX; });
  pista.addEventListener("pointerup", (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) ir(actual + (dx < 0 ? 1 : -1), true); });
  document.addEventListener("visibilitychange", reiniciar);
  ir(0);
}

// ---------- CATÁLOGO (página aparte): buscador + filtros por grupo (los crea Nacho en el panel), disponibilidad y orden
const grilla = $("#grilla");
if (grilla) {
  const estado = { q: "", ops: new Map(), stock: "", orden: "destacado" };   // ops: grupo -> Set de opciones elegidas
  const params = new URLSearchParams(location.search);
  const buscador = $("#buscar"), contador = $("#cuenta"), vacio = $("#vacio");
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const minimo = (p) => { const v = p.tamanos.map((t) => t[1]).filter(Boolean); return v.length ? Math.min(...v) : Infinity; };
  const PRODS = D.productos;

  // un bloque de chips por grupo (dentro de un grupo suman: "Navidad o Gamer"; entre grupos se cruzan)
  const cajaGrupos = $("#f-grupos");
  D.grupos.forEach((g) => {
    const usadas = g.opciones.filter((o) => PRODS.some((p) => p.ops.includes(o.id)));
    if (!usadas.length) return;
    estado.ops.set(g.id, new Set());
    const caja = el("div", "f-grupo f-ocultable"); caja.appendChild(el("p", null, g.nombre));
    const chips = el("div", "f-chips");
    usadas.forEach((o) => {
      if (params.get("cat") === o.slug) estado.ops.get(g.id).add(o.id);
      const n = PRODS.filter((p) => p.ops.includes(o.id)).length;
      const b = el("button", "filtro", `${o.nombre} `); b.type = "button"; b.dataset.g = g.id; b.dataset.o = o.id; b.appendChild(el("small", null, String(n)));
      b.addEventListener("click", () => { const s = estado.ops.get(g.id); s.has(o.id) ? s.delete(o.id) : s.add(o.id); pintar(); });
      chips.appendChild(b);
    });
    caja.appendChild(chips); cajaGrupos.appendChild(caja);
  });
  const gStock = $("#f-stock");
  [["", "Todos"], ["listo", "Listo ya"], ["pedido", "A pedido"]].forEach(([v, t]) => {
    const b = el("button", "filtro chico", t); b.type = "button"; b.dataset.v = v;
    b.addEventListener("click", () => { estado.stock = v; pintar(); }); gStock.appendChild(b);
  });
  buscador.addEventListener("input", () => { estado.q = buscador.value; pintar(); });
  $("#orden").addEventListener("change", (e) => { estado.orden = e.target.value; pintar(); });
  $("#limpiar").addEventListener("click", () => { estado.q = ""; buscador.value = ""; estado.ops.forEach((s) => s.clear()); estado.stock = ""; pintar(); });

  function pintar() {
    cajaGrupos.querySelectorAll(".filtro").forEach((b) => { const on = estado.ops.get(b.dataset.g).has(b.dataset.o); b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    gStock.querySelectorAll(".filtro").forEach((b) => { const on = b.dataset.v === estado.stock; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    const q = norm(estado.q.trim());
    let lista = PRODS.filter((p) =>
      (!q || norm([p.nombre, p.desc, p.material, ...p.ops.map((o) => OPC.get(o)?.nombre)].join(" ")).includes(q)) &&
      [...estado.ops.values()].every((s) => !s.size || p.ops.some((o) => s.has(o))) &&
      (!estado.stock || p.stock === estado.stock));
    if (estado.orden === "barato") lista = [...lista].sort((a, b) => minimo(a) - minimo(b));
    if (estado.orden === "caro") lista = [...lista].sort((a, b) => (minimo(b) === Infinity ? -1 : minimo(b)) - (minimo(a) === Infinity ? -1 : minimo(a)));
    if (estado.orden === "nombre") lista = [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    contador.textContent = lista.length === 1 ? "1 producto" : `${lista.length} productos`;
    vacio.hidden = lista.length > 0;
    grilla.replaceChildren(...lista.map((p, i) => {
      const card = el("article", "card"); card.style.setProperty("--i", Math.min(i, 8));
      const f = el("button", "card-foto"); f.type = "button"; f.setAttribute("aria-label", `Ver ficha de ${p.nombre}`);
      if (p.fotos[0]) f.appendChild(foto(p.fotos[0], p.nombre, "foto-real"));
      f.appendChild(el("span", "badge " + p.stock, ETIQ[p.stock][0]));
      f.addEventListener("click", () => abrirFicha(p));
      const c = el("div", "card-cuerpo");
      c.append(el("p", "card-cat", nombresCat(p).slice(0, 2).join(" · ")), el("h3", "card-nombre", p.nombre));
      const fila = el("p", "card-fila"); fila.append(el("span", "card-precio", desde(p)), el("span", "card-cm", p.cm)); c.appendChild(fila);
      const b = el("button", "btn card-btn", "Ver ficha"); b.type = "button"; b.addEventListener("click", () => abrirFicha(p)); c.appendChild(b);
      card.append(f, c); return card;
    }));
  }
  pintar();
}

// ---------- ficha técnica (dialog): fotos, colores (cuadraditos arriba a la derecha), opción, carrito y WhatsApp
const ficha = $("#ficha");
function abrirFicha(p) {
  const caja = $(".ficha-caja", ficha); caja.replaceChildren();
  const cerrar = el("button", "ficha-cerrar", "✕"); cerrar.type = "button"; cerrar.setAttribute("aria-label", "Cerrar"); cerrar.addEventListener("click", () => ficha.close());
  const fo = el("div", "ficha-foto con-foto");
  const colores = p.colores || [];
  let color = colores[0] || null;
  const ponerFotos = () => { const fs = color && color.fotos.length ? color.fotos : p.fotos; fo.querySelector(".carrusel")?.remove(); fo.prepend(carrusel(fs, p.nombre)); };
  const info = el("div", "ficha-info");
  const nombreColor = el("p", "ficha-color");
  if (colores.length > 1) {
    const sw = el("div", "ficha-colores"); sw.setAttribute("role", "radiogroup"); sw.setAttribute("aria-label", "Color");
    colores.forEach((c, i) => {
      const b = el("button", "color-cuadro" + (i ? "" : " on")); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", String(!i));
      b.setAttribute("aria-label", c.nombre); b.title = c.nombre; b.style.setProperty("--c", /^#[0-9a-f]{3,8}$/i.test(c.hex) ? c.hex : "#888");
      b.addEventListener("click", () => {
        color = c; sw.querySelectorAll(".color-cuadro").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", String(x === b)); });
        nombreColor.textContent = "Color: " + c.nombre; ponerFotos(); actualizar();
      });
      sw.appendChild(b);
    });
    fo.appendChild(sw);
  }
  ponerFotos();
  info.appendChild(el("span", "badge " + p.stock, ETIQ[p.stock][p.stock === "listo" ? 0 : 1]));
  info.appendChild(el("h3", "ficha-nombre", p.nombre));
  if (color) { nombreColor.textContent = "Color: " + color.nombre; info.appendChild(nombreColor); }
  info.appendChild(el("p", "ficha-desc", p.desc));
  const tabla = el("dl", "ficha-tabla");
  [["Categoría", nombresCat(p).join(", ")], ["Material", p.material], ["Medida", p.cm],
   ["Entrega", p.stock === "listo" ? "En el día o envío" : p.stock === "pedido" ? "3 a 7 días hábiles" : "Consultá cuándo vuelve"]].filter(([, v]) => v)
    .forEach(([k, v]) => { tabla.appendChild(el("dt", null, k)); tabla.appendChild(el("dd", null, v)); });
  info.appendChild(tabla);
  info.appendChild(el("p", "ficha-sub", "Opción"));
  const tams = el("div", "ficha-tams"), precio = el("p", "ficha-precio");
  let elegido = p.tamanos[0] || ["Consultar", 0];
  const comprar = el("button", "btn", "Agregar al carrito"); comprar.type = "button";
  const pedir = el("a", "btn btn-sec", "Consultar por WhatsApp"); pedir.target = "_blank"; pedir.rel = "noopener";
  const actualizar = () => {
    precio.textContent = elegido[1] ? pesos(elegido[1]) : "A cotizar";
    pedir.href = wa(`Hola ${MARCA.nombre}! Me interesa: ${p.nombre} (${elegido[0]}${color ? ", " + color.nombre : ""}). ¿Está disponible?`);
    comprar.disabled = !elegido[1] || p.stock === "agotado";
  };
  comprar.addEventListener("click", () => {
    Carrito.agregar({ slug: p.id, nombre: p.nombre, opcion: elegido[0], color: color ? color.nombre : "", precio: elegido[1],
      foto: (color && color.fotos[0]) || p.fotos[0] || "", cantidad: 1 });
    ficha.close(); avisoTienda(`Agregaste ${p.nombre}.`);
  });
  p.tamanos.forEach((t, i) => {
    const b = el("button", "tam" + (i === 0 ? " on" : ""), t[0]); b.type = "button";
    b.addEventListener("click", () => { elegido = t; tams.querySelectorAll(".tam").forEach((x) => x.classList.toggle("on", x === b)); actualizar(); });
    tams.appendChild(b);
  });
  info.append(tams, precio);
  const acciones = el("div", "ficha-acciones"); acciones.append(comprar, pedir);
  if (MARCA.mercadolibre) { const ml = el("a", "btn btn-ml", "Ver en Mercado Libre"); ml.href = MARCA.mercadolibre; ml.target = "_blank"; ml.rel = "noopener"; acciones.appendChild(ml); }
  info.appendChild(acciones); actualizar();
  caja.append(cerrar, fo, info);
  ficha.showModal();
}
ficha?.addEventListener("click", (e) => { if (e.target === ficha) ficha.close(); });

// ---------- pedido personalizado (catálogo) y contacto (home): arman el mensaje para WhatsApp o mail
document.querySelectorAll("form[data-pedido]").forEach((form) => form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (form.elements.web && form.elements.web.value) return;            // honeypot anti-bots
  const d = Object.fromEntries(new FormData(form));
  const partes = [`Hola ${MARCA.nombre}! Soy ${(d.nombre || "").trim()}.`];
  if (d.producto) partes.push(`Quiero: ${d.producto.trim()}`);
  if (d.tamano) partes.push(`Tamaño: ${d.tamano}`);
  if (d.uso) partes.push(`Es para: ${d.uso}`);
  if (d.mensaje) partes.push(d.mensaje.trim());
  if (form.dataset.pedido === "personalizado") partes.push("Te mando la foto o el archivo por acá.");
  const texto = partes.join("\n");
  if (e.submitter?.value === "mail") location.href = `mailto:${MARCA.mail}?subject=${encodeURIComponent("Consulta web - " + (d.producto || "impresión 3D"))}&body=${encodeURIComponent(texto)}`;
  else window.open(wa(texto), "_blank", "noopener");
}));
})();
