// Kaiser 3D · página del carrito: cantidades, entrega (retiro, envío cotizado por código postal o "lo acordamos"),
// datos del comprador y pago. Con la base online: crea el pedido (precios y envío los calcula la base) y lleva a
// Mercado Pago. Sin pago online: arma el pedido y lo manda por WhatsApp.
(() => {
const $ = (s) => document.querySelector(s);
const el = (tag, clase, texto) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto != null) e.textContent = texto; return e; };
const plata = (n) => "$" + Math.round(n).toLocaleString("es-AR");
let D = null;

const arrancar = () => { if (D || !window.KAISER) return; D = window.KAISER; iniciar(); };
document.addEventListener("kaiser-datos", arrancar); arrancar();

function zonaDe(cp) {
  const n = parseInt(String(cp).replace(/\D/g, ""), 10);
  if (!(n >= 1000 && n <= 9999)) return null;
  return D.zonas.find((z) => n >= z.desde && n <= z.hasta) || null;
}

function iniciar() {
  const f = $("#f-compra"), items = $("#items");
  const cfg = D.config || {};
  if (cfg.retiro_texto) $("#txt-retiro").textContent = cfg.retiro_texto;
  if (cfg.envio_acordar === false) $("#op-acordar").remove();
  const pagoOnline = !!(D.online && cfg.pago_online);
  if (!pagoOnline) { $("#b-pagar").textContent = "Enviar pedido por WhatsApp"; $("#txt-pago").textContent = "Te mandamos el pedido armado por WhatsApp y coordinamos el pago (transferencia o Mercado Pago) y la entrega."; }

  const envio = () => {
    if (f.entrega.value !== "envio") return 0;
    const z = zonaDe(f.cp.value); return z ? z.precio : null;
  };
  const pintar = () => {
    const l = Carrito.items();
    $("#vacio").hidden = l.length > 0; f.hidden = !l.length;
    items.replaceChildren(...l.map((it, i) => {
      const fila = el("article", "c-item");
      const img = document.createElement("img"); img.alt = ""; img.src = it.foto || "marca/logo-cuadrado-violeta.png"; img.loading = "lazy";
      const info = el("div", "c-info");
      info.append(el("h3", null, it.nombre), el("p", "c-op", [it.opcion, it.color].filter(Boolean).join(" · ")), el("p", "c-precio", plata(it.precio)));
      const cant = el("div", "c-cant");
      const menos = el("button", "c-btn", "−"); menos.type = "button"; menos.setAttribute("aria-label", "Uno menos"); menos.disabled = it.cantidad <= 1;
      const mas = el("button", "c-btn", "+"); mas.type = "button"; mas.setAttribute("aria-label", "Uno más");
      const n = el("span", "c-n", String(it.cantidad));
      menos.addEventListener("click", () => Carrito.cambiar(i, it.cantidad - 1)); mas.addEventListener("click", () => Carrito.cambiar(i, it.cantidad + 1));
      const quitar = el("button", "c-quitar", "Quitar"); quitar.type = "button"; quitar.addEventListener("click", () => Carrito.quitar(i));
      cant.append(menos, n, mas, quitar);
      fila.append(img, info, cant); return fila;
    }));
    const sub = Carrito.total(), env = envio();
    $("#envio-datos").hidden = f.entrega.value !== "envio";
    const z = zonaDe(f.cp.value), cot = $("#cotiza"), cp = f.cp.value.replace(/\D/g, "");
    if (cp.length < 4) { cot.textContent = "Escribilo y te decimos cuánto sale el envío y en cuántos días llega."; cot.className = "cotiza"; }
    else if (z) { cot.innerHTML = ""; cot.append("Envío a ", el("b", null, z.nombre), `: ${plata(z.precio)} · demora: ${z.demora.toLowerCase()}.`); cot.className = "cotiza ok"; }
    else { cot.textContent = "Todavía no enviamos a ese código postal. Podés retirarlo o acordarlo con el vendedor."; cot.className = "cotiza mal"; }
    $("#op-envio").classList.toggle("apagada", cp.length === 4 && !z);
    $("#txt-envio").textContent = z ? `${z.detalle.includes("Correo") ? "Correo Argentino" : "Mensajería"} · ${z.demora}` : "Poné tu código postal";
    $("#precio-envio").textContent = z ? plata(z.precio) : "—";
    $("#r-sub").textContent = plata(sub);
    $("#r-env").textContent = f.entrega.value === "retiro" ? "Gratis" : f.entrega.value === "acordar" ? "A convenir" : env == null ? "—" : plata(env);
    $("#r-total").textContent = plata(sub + (env || 0));
  };
  document.addEventListener("carrito", pintar);
  f.cp.addEventListener("input", () => { if (zonaDe(f.cp.value) && f.entrega.value === "retiro") f.entrega.value = "envio"; });
  f.addEventListener("input", pintar); f.addEventListener("change", pintar);
  pintar();

  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("#err"); err.hidden = true;
    const falla = (t) => { err.textContent = t; err.hidden = false; err.scrollIntoView({ block: "center", behavior: "smooth" }); };
    if (f.web.value) return;                                         // trampa anti-bots
    const d = Object.fromEntries(new FormData(f));
    const tel = d.telefono.replace(/\D/g, "");
    if (d.nombre.trim().length < 2) return falla("Escribí tu nombre.");
    if (tel.length < 8) return falla("Escribí un WhatsApp válido (con característica).");
    if (d.entrega === "envio" && !zonaDe(d.cp)) return falla("Revisá el código postal: no encontramos envío para esa zona.");
    if (d.entrega === "envio" && d.direccion.trim().length < 4) return falla("Escribí la dirección de entrega.");
    const l = Carrito.items(); if (!l.length) return falla("Tu carrito está vacío.");
    const b = $("#b-pagar"); b.disabled = true; const txt = b.textContent; b.textContent = "Un momento…";
    try {
      let numero = "", total = Carrito.total() + (envio() || 0);
      if (D.online) {                                                // pedido en la base: precios y envío los calcula ella
        const r = await fetch(`${D.cfg.url}/rest/v1/rpc/crear_pedido`, { method: "POST", headers: { apikey: D.cfg.anon, "content-type": "application/json" },
          body: JSON.stringify({ d: { ...d, telefono: tel, medio: pagoOnline ? "mercadopago" : "whatsapp", items: l.map((i) => ({ slug: i.slug, opcion: i.opcion, color: i.color, cantidad: i.cantidad })) } }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.message || "No se pudo crear el pedido");
        numero = j.numero; total = j.total;
        sessionStorage.setItem("kaiser-ultimo", JSON.stringify({ numero, tel }));
        if (pagoOnline) {
          const p = await fetch(`${D.cfg.url}/functions/v1/tienda/pagar`, { method: "POST", headers: { apikey: D.cfg.anon, "content-type": "application/json" },
            body: JSON.stringify({ numero, telefono: tel }) });
          const pj = await p.json().catch(() => ({}));
          if (!p.ok || !/^https:\/\/([a-z0-9-]+\.)*mercadopago\.com(\.ar)?\//.test(pj.url || "")) throw new Error(pj.error || "No se pudo abrir Mercado Pago");
          Carrito.vaciar(); location.href = pj.url; return;
        }
      }
      // Sin pago online: el pedido va armado por WhatsApp
      const entrega = d.entrega === "retiro" ? "Retiro" : d.entrega === "acordar" ? "Lo acordamos" : `Envío a ${d.direccion}, ${d.localidad} (CP ${d.cp}) · ${zonaDe(d.cp).nombre}`;
      const texto = [`Hola ${MARCA.nombre}! Quiero hacer este pedido${numero ? " (" + numero + ")" : ""}:`,
        ...l.map((i) => `• ${i.cantidad} x ${i.nombre} (${[i.opcion, i.color].filter(Boolean).join(", ")}) ${plata(i.precio * i.cantidad)}`),
        `Entrega: ${entrega}`, `Total: ${plata(total)}${d.entrega === "acordar" ? " + envío a convenir" : ""}`, `Soy ${d.nombre.trim()}.`, d.notas.trim()].filter(Boolean).join("\n");
      sessionStorage.setItem("kaiser-wa", texto);                    // gracias.html muestra el botón para mandarlo
      Carrito.vaciar();
      location.href = "gracias.html" + (numero ? "?n=" + encodeURIComponent(numero) : "");
    } catch (er) {
      falla(String(er.message || er).replace(/^.*?ERROR:\s*/, ""));
    } finally { b.disabled = false; b.textContent = txt; }
  });
}
})();
