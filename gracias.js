// Kaiser 3D · pedido enviado: muestra el alias para transferir, el número y el estado del pedido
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
    $("#g-txt").textContent = "Pagás por transferencia: copiá el alias, transferí y mandanos el pedido con el comprobante.";
    const tot = Number(sessionStorage.getItem("kaiser-total") || 0);
    $("#g-monto").textContent = tot > 0 ? plata(tot) : "el total";
    $("#g-alias").textContent = MARCA.alias; $("#g-transf").hidden = false;
    $("#g-copiar").addEventListener("click", async (e) => {
      try { await navigator.clipboard.writeText(MARCA.alias); e.target.textContent = "¡Copiado!"; } catch { e.target.textContent = "Copialo a mano"; }
    });
    const b = $("#g-wa"); b.textContent = "Enviar pedido y comprobante"; b.className = "btn btn-wa";
    b.href = `https://wa.me/${MARCA.whatsapp}?text=${encodeURIComponent(textoWa)}`;
    b.addEventListener("click", () => sessionStorage.removeItem("kaiser-wa"));
  }
  let guardado = {}; try { guardado = JSON.parse(sessionStorage.getItem("kaiser-ultimo") || "{}"); } catch { /* nada */ }
  if (!D.online || guardado.numero !== numero) return;
  const r = await fetch(`${D.cfg.url}/rest/v1/rpc/ver_pedido`, { method: "POST", headers: { apikey: D.cfg.anon, "content-type": "application/json" },
    body: JSON.stringify({ p_numero: numero, p_tel: guardado.tel }) }).catch(() => null);
  const p = r && r.ok ? await r.json() : null; if (!p) return;
  const caja = $("#g-caja"); caja.hidden = false;
  caja.append(el("p", "g-estado", ESTADOS[p.estado] || p.estado));
  (p.items || []).forEach((i) => caja.append(el("p", null, `${i.cantidad} x ${i.nombre} ${[i.opcion, i.color].filter(Boolean).join(" · ")} — ${plata(i.precio * i.cantidad)}`)));
  if (p.envio) caja.append(el("p", null, `Envío: ${plata(p.envio)}`));
  caja.append(el("p", "g-total", `Total: ${plata(p.total)}`));
  if (p.estado === "pendiente_pago" && !textoWa) $("#g-txt").textContent = `Esperando la transferencia al alias ${MARCA.alias}. Mandanos el comprobante por WhatsApp.`;
  else if (p.estado === "pagado") $("#g-txt").textContent = "¡Pago recibido! Te escribimos por WhatsApp para coordinar la entrega.";
}
document.addEventListener("kaiser-datos", mostrar); if (window.KAISER) mostrar();
})();
