// Kaiser 3D · carrito guardado en este navegador (localStorage). Solo guarda qué se eligió; el precio final
// lo recalcula la base al crear el pedido. Pone el botón del carrito en el menú y avisa al agregar.
const Carrito = (() => {
  const CLAVE = "kaiser-carrito";
  const leer = () => { try { const x = JSON.parse(localStorage.getItem(CLAVE) || "[]"); return Array.isArray(x) ? x.slice(0, 20) : []; } catch { return []; } };
  const guardar = (l) => { localStorage.setItem(CLAVE, JSON.stringify(l)); document.dispatchEvent(new CustomEvent("carrito")); };
  return {
    items: leer,
    cantidad: () => leer().reduce((a, i) => a + i.cantidad, 0),
    total: () => leer().reduce((a, i) => a + i.precio * i.cantidad, 0),
    agregar(it) {
      const l = leer();
      const igual = l.find((x) => x.slug === it.slug && x.opcion === it.opcion && x.color === it.color);
      if (igual) igual.cantidad = Math.min(20, igual.cantidad + (it.cantidad || 1));
      else if (l.length < 20) l.push({ ...it, cantidad: Math.min(20, it.cantidad || 1) });
      guardar(l);
    },
    cambiar(i, n) { const l = leer(); if (!l[i]) return; l[i].cantidad = Math.max(1, Math.min(20, n)); guardar(l); },
    quitar(i) { const l = leer(); l.splice(i, 1); guardar(l); },
    vaciar() { guardar([]); },
  };
})();

// Botón del carrito en el menú (con el número de productos)
(() => {
  const nav = document.querySelector(".nav"); if (!nav) return;
  const a = document.createElement("a"); a.className = "btn-carrito"; a.href = "carrito.html"; a.setAttribute("aria-label", "Ver carrito");
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11h11l2-8H6.3"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg><b class="carrito-n"></b>';
  nav.appendChild(a);                                              // arriba a la derecha, al final del menú
  const n = a.querySelector(".carrito-n");
  const pintar = () => { const c = Carrito.cantidad(); n.textContent = c ? String(c) : ""; n.hidden = !c; a.setAttribute("aria-label", c ? `Ver carrito (${c})` : "Ver carrito"); };
  document.addEventListener("carrito", pintar); window.addEventListener("storage", pintar); pintar();
})();

// Aviso flotante corto
function avisoTienda(texto) {
  let t = document.getElementById("aviso-tienda");
  if (!t) { t = document.createElement("div"); t.id = "aviso-tienda"; t.className = "aviso-tienda"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.replaceChildren(document.createTextNode(texto + " "));
  const ir = document.createElement("a"); ir.href = "carrito.html"; ir.textContent = "Ver carrito →"; t.appendChild(ir);
  t.classList.add("visible"); t._resta = 3500; avisoCorrer(t);
  if (!t._listo) {                                   // el tiempo se pausa con el mouse encima o con la pestaña oculta
    t._listo = true;
    t.addEventListener("mouseenter", () => avisoPausa(t)); t.addEventListener("mouseleave", () => avisoCorrer(t));
    document.addEventListener("visibilitychange", () => document.hidden ? avisoPausa(t) : avisoCorrer(t));
  }
}
function avisoCorrer(t) {
  if (!t.classList.contains("visible") || t.matches(":hover") || document.hidden) return;
  clearTimeout(t._t); t._desde = Date.now(); t._t = setTimeout(() => t.classList.remove("visible"), t._resta);
}
function avisoPausa(t) { if (!t._t) return; clearTimeout(t._t); t._t = 0; t._resta = Math.max(800, t._resta - (Date.now() - t._desde)); }
