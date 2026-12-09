// Pedidos de la web: lista por estado, detalle, cambio de estado y WhatsApp al comprador para coordinar la entrega.
import { sb, esc, pesos, modal, aviso, fechaHora, traducir } from '../comun.js';

export const ESTADOS = {
  pendiente_pago: ['Esperando pago', ''], pagado: ['Pagado', 'listo'], en_preparacion: ['En preparación', 'pedido'],
  listo: ['Listo para entregar', 'pedido'], enviado: ['Enviado', 'dest'], entregado: ['Entregado', 'oculto'], cancelado: ['Cancelado', 'agotado'],
};
const chip = (e) => `<span class="chip ${ESTADOS[e]?.[1] || ''}">${ESTADOS[e]?.[0] || esc(e)}</span>`;
const ENTREGA = { retiro: 'Retira', envio: 'Envío', acordar: 'A acordar' };
let peds = [];

export async function render(el) {
  el.innerHTML = `<div class="cab-vista"><h1>Pedidos</h1></div>
    <div class="filtros-barra"><input type="search" id="q" placeholder="Buscar por número, nombre o teléfono…" aria-label="Buscar pedido">
      <select id="f" aria-label="Filtrar por estado"><option value="activos">Para atender (pagados y en curso)</option><option value="">Todos</option>
      ${Object.entries(ESTADOS).map(([k, [t]]) => `<option value="${k}">${t}</option>`).join('')}</select></div>
    <div class="caja tabla-scroll" id="lista"><p class="cargando">Cargando…</p></div>`;
  el.querySelector('#q').oninput = () => pintar(el);
  el.querySelector('#f').onchange = () => pintar(el);
  el.querySelector('#lista').addEventListener('click', (e) => {
    const tr = e.target.closest('tr[data-ped]'); if (tr) detalle(peds.find((p) => p.id === Number(tr.dataset.ped)), el);
  });
  await cargar(el);
}

async function cargar(el) {
  const { data, error } = await sb.from('pedidos').select('*, pedido_items(*), zonas_envio(nombre)').order('creado', { ascending: false }).limit(500);
  if (error) throw error;
  peds = data || []; pintar(el);
}

function pintar(el) {
  const q = el.querySelector('#q').value.toLowerCase().trim(), f = el.querySelector('#f').value;
  const lista = peds.filter((p) => (!q || `${p.numero} ${p.nombre} ${p.telefono}`.toLowerCase().includes(q)) &&
    (!f || (f === 'activos' ? ['pagado', 'en_preparacion', 'listo', 'enviado'].includes(p.estado) : p.estado === f)));
  el.querySelector('#lista').innerHTML = lista.length ? `<table><thead><tr><th>Pedido</th><th>Comprador</th><th class="oculto-celu">Entrega</th><th class="n">Total</th><th>Estado</th></tr></thead><tbody>
    ${lista.map((p) => `<tr data-prod data-ped="${p.id}"><td><b>${esc(p.numero)}</b><br><span class="muted chico">${fechaHora(p.creado)}</span></td>
      <td>${esc(p.nombre)}<br><span class="muted chico">${p.pedido_items.reduce((a, i) => a + i.cantidad, 0)} producto(s)</span></td>
      <td class="oculto-celu">${ENTREGA[p.entrega]}${p.cp ? ` · CP ${p.cp}` : ''}</td><td class="n">${pesos(p.total)}</td><td>${chip(p.estado)}</td></tr>`).join('')}
    </tbody></table>` : '<p class="muted">No hay pedidos con ese filtro.</p>';
}

function detalle(p, el) {
  const tel = p.telefono.startsWith('54') ? p.telefono : `549${p.telefono}`;
  const nombre = p.nombre.split(' ')[0];
  const msjs = [
    ['Coordinar entrega', `Hola ${nombre}! Soy Nacho de Kaiser 3D 👋 Recibí tu pedido ${p.numero}. ${p.entrega === 'retiro' ? '¿Qué día y horario te queda bien para retirarlo?' : p.entrega === 'envio' ? `Te lo mando a ${p.direccion}. ¿En qué horario hay alguien para recibirlo?` : '¿Cómo te queda mejor recibirlo? Lo coordinamos.'}`],
    ['Ya está listo', `Hola ${nombre}! Tu pedido ${p.numero} ya está listo 🎉 ¿Coordinamos la entrega?`],
    ['Recordar pago', `Hola ${nombre}! Vi que quedó pendiente el pago del pedido ${p.numero} (${pesos(p.total)}). ¿Te ayudo con algo?`],
  ];
  const d = modal(`Pedido ${p.numero}`, `
    <p>${chip(p.estado)} <span class="muted chico">${fechaHora(p.creado)} · ${p.medio === 'mercadopago' ? 'Mercado Pago' : 'WhatsApp'}${p.mp_pago ? ` · pago MP ${esc(p.mp_pago)}` : ''}</span></p>
    <div class="grid2"><div><h3>Comprador</h3><p><b>${esc(p.nombre)}</b><br>WhatsApp: ${esc(p.telefono)}${p.email ? `<br>${esc(p.email)}` : ''}</p></div>
      <div><h3>Entrega</h3><p>${ENTREGA[p.entrega]}${p.entrega === 'envio' ? `<br>${esc(p.direccion)}, ${esc(p.localidad)} (CP ${p.cp})<br>${esc(p.zonas_envio?.nombre || '')}` : ''}</p></div></div>
    <h3>Productos</h3><table><tbody>${p.pedido_items.map((i) => `<tr><td>${i.cantidad} × ${esc(i.nombre)}<br><span class="muted chico">${esc([i.opcion, i.color].filter(Boolean).join(' · '))}</span></td><td class="n">${pesos(i.precio * i.cantidad)}</td></tr>`).join('')}
      <tr><td>Envío</td><td class="n">${p.entrega === 'acordar' ? 'A convenir' : pesos(p.envio)}</td></tr><tr><td><b>Total</b></td><td class="n"><b>${pesos(p.total)}</b></td></tr></tbody></table>
    ${p.notas ? `<p class="muted">📝 ${esc(p.notas)}</p>` : ''}
    <div class="seccion-form"><h3>Escribirle por WhatsApp</h3><div class="fila-botones">${msjs.map(([t, m]) =>
      `<a class="btn gris" target="_blank" rel="noopener" href="https://wa.me/${encodeURIComponent(tel)}?text=${encodeURIComponent(m)}">${t}</a>`).join('')}</div></div>
    <div class="seccion-form"><h3>Cambiar estado</h3><div class="fila-botones">${Object.entries(ESTADOS).filter(([k]) => k !== p.estado).map(([k, [t]]) =>
      `<button class="btn ${k === 'cancelado' ? 'rojo' : 'gris'} mini" type="button" data-estado="${k}">${t}</button>`).join('')}</div>
      <p class="muted chico">Un pedido se marca “Pagado” solo cuando Mercado Pago lo confirma. Si te pagaron por transferencia, marcalo a mano.</p></div>`);
  d.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-estado]'); if (!b) return;
    const { error } = await sb.from('pedidos').update({ estado: b.dataset.estado }).eq('id', p.id);
    if (error) return aviso(traducir(error), 'mal');
    aviso(`Pedido ${ESTADOS[b.dataset.estado][0].toLowerCase()}`); d.close(); cargar(el);
  });
}
