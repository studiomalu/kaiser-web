// Kaiser 3D · página de vuelta de Mercado Pago / pedido enviado: muestra el número y el estado del pedido
// (solo si este navegador lo creó: pide número + teléfono a la base, así nadie ve pedidos ajenos).
(() => {
const $ = (s) => document.querySelector(s);
const el = (tag, clase, texto) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto != null) e.textContent = texto; return e; };
const plata = (n) => "$" + Math.round(n).toLocaleString("es-AR");
const numero = new URLSearchParams(location.search).get("n") || "";
const ESTADOS = { pendiente_pago: "Esperando el pago", pagado: "Pagado ✓", en_preparacion: "En preparación", listo: "Listo para entregar", enviado: "En camino", entregado: "Entregado", cancelado: "Cancelado" };

async function mostrar() {
  const D = window.KAISER; if (!D) return;
  $("#g-wa").href = `https://wa.me/${MARCA.whatsapp}?text=${encodeURIComponent(`Hola ${MARCA.nombre}! Hice un pedido en la web.`)}`;
  if (/^K-\d{5,}$/.test(numero)) {
    $("#g-tit").textContent = `Pedido ${numero}`;
    $("#g-wa").href = `https://wa.me/${MARCA.whatsapp}?text=${encodeURIComponent(`Hola ${MARCA.nombre}! Hice el pedido ${numero} en la web. ¿Coordinamos la entrega?`)}`;
  }
  const textoWa = sessionStorage.getItem("kaiser-wa");
  if (textoWa) {
    $("#g-tit").textContent = numero ? `Pedido ${numero}: falta un paso` : "¡Falta un paso!";
    $("#g-txt").textContent = "Tocá el botón para mandarnos el pedido por WhatsApp. Ahí coordinamos el pago y la entrega.";
    const b = $("#g-wa"); b.textContent = "Enviar el pedido por WhatsApp"; b.className = "btn btn-wa";
    b.href = `https://wa.me/${MARCA.whatsapp}?text=${encodeURIComponent(textoWa)}`;
    b.addEventListener("click", () => sessionStorage.removeItem("kaiser-wa"));
  }
  let guardado = {}; try { guardado = JSON.parse(sessionStorage.getItem("kaiser-ultimo") || "{}"); } catch { /* nada */ }
  if (!D.online || guardado.numero !== numero) return;
  const r = await fetch(`${D.cfg.url}/rest/v1/rpc/ver_pedido`, { method: "POST", headers: { apikey: D.cfg.anon, "content-type": "application/json" },
    body: JSON.stringify({ p_numero: numero, p_tel: guardado.tel }) }).catch(() => null);
  const p = r && r.ok ? await r.json() : null; if (!p) return;
  // Volvió de Mercado Pago y todavía figura sin pagar: se le pregunta a Mercado Pago (hasta 3 veces, el pago puede tardar unos segundos).
  for (let i = 0; i < 3 && !textoWa && p.estado === "pendiente_pago"; i++) {
    if (i) await new Promise((ok) => setTimeout(ok, 4000));
    const v = await fetch(`${D.cfg.url}/functions/v1/tienda/verificar`, { method: "POST", headers: { apikey: D.cfg.anon, "content-type": "application/json" },
      body: JSON.stringify({ numero, telefono: guardado.tel }) }).then((x) => x.ok ? x.json() : null).catch(() => null);
    if (v && v.estado) p.estado = v.estado;
  }
  const caja = $("#g-caja"); caja.hidden = false;
  caja.append(el("p", "g-estado", ESTADOS[p.estado] || p.estado));
  (p.items || []).forEach((i) => caja.append(el("p", null, `${i.cantidad} x ${i.nombre} ${[i.opcion, i.color].filter(Boolean).join(" · ")} — ${plata(i.precio * i.cantidad)}`)));
  if (p.envio) caja.append(el("p", null, `Envío: ${plata(p.envio)}`));
  caja.append(el("p", "g-total", `Total: ${plata(p.total)}`));
  if (p.estado === "pendiente_pago") $("#g-txt").textContent = "Si ya pagaste, en unos minutos se acredita. Si no, podés escribirnos por WhatsApp.";
  else if (p.estado === "pagado") $("#g-txt").textContent = "¡Pago recibido! Te escribimos por WhatsApp para coordinar la entrega.";
}
document.addEventListener("kaiser-datos", mostrar); if (window.KAISER) mostrar();
})();
