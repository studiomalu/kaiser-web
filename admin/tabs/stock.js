// Stock (dashboard básico): resumen, alertas de stock bajo, sumar/restar unidades con motivo e historial.
// Cada cambio pasa por la función mover_stock de la base (atómica, nunca deja negativo y queda anotado).
import { sb, esc, pesos, num, aviso, fotoUrl, minimo, chipEstado, estado, tarjeta, fechaHora, sinTildes, traducir } from '../comun.js';

let prods = [];

export async function render(el) {
  el.innerHTML = `<div class="cab-vista"><h1>Stock</h1></div>
    <div class="kpis" id="kpis"></div>
    <div class="filtros-barra"><input type="search" id="q" placeholder="Buscar producto…" aria-label="Buscar producto">
      <select id="f" aria-label="Filtrar"><option value="">Todos</option><option value="bajo">Por terminarse</option><option value="sin">Sin stock</option><option value="con">Con stock</option></select></div>
    <div class="caja tabla-scroll" id="tabla"><p class="cargando">Cargando…</p></div>
    <div class="caja"><h2>Últimos movimientos</h2><div id="movs" class="tabla-scroll"></div></div>`;
  el.querySelector('#q').oninput = () => pintar(el);
  el.querySelector('#f').onchange = () => pintar(el);
  el.querySelector('#tabla').addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-mover]'); if (!b) return;
    const id = Number(b.dataset.mover);
    const fila = b.closest('tr');
    const cant = Math.round(num(fila.querySelector('[data-cant]').value)) || 1;
    const cambio = b.dataset.signo === '-' ? -cant : cant;
    const motivo = cambio > 0 ? 'Impresión terminada' : 'Venta / entrega';
    b.disabled = true;
    const { data, error } = await sb.rpc('mover_stock', { p_producto: id, p_cambio: cambio, p_motivo: motivo });
    b.disabled = false;
    if (error) return aviso(traducir(error), 'mal');
    prods.find((p) => p.id === id).stock = data;
    aviso(`${cambio > 0 ? '+' : ''}${cambio} → quedan ${data}`);
    pintar(el); movimientos(el);
  });
  await cargar(el);
}

async function cargar(el) {
  const { data, error } = await sb.from('productos').select('id, nombre, fotos, stock, stock_minimo, tamanos, visible, se_imprime_a_pedido').order('nombre');
  if (error) throw error;
  prods = data || [];
  pintar(el); movimientos(el);
}

function pintar(el) {
  const bajo = prods.filter((p) => p.stock > 0 && p.stock <= p.stock_minimo), sin = prods.filter((p) => p.stock === 0);
  const unidades = prods.reduce((a, p) => a + p.stock, 0), valor = prods.reduce((a, p) => a + p.stock * minimo(p), 0);
  el.querySelector('#kpis').innerHTML = tarjeta('Productos', prods.length, `${prods.filter((p) => p.visible).length} visibles en la web`)
    + tarjeta('Unidades listas', unidades, 'impresas y para entregar')
    + tarjeta('Valor del stock', pesos(valor), 'a precio del tamaño más chico')
    + tarjeta('Por terminarse', bajo.length, bajo.length ? 'hay que imprimir más' : 'todo bien', bajo.length ? 'ojo' : '')
    + tarjeta('Sin stock', sin.length, 'se muestran “A pedido” o “Agotado”', sin.length ? 'mal' : '');
  const q = sinTildes(el.querySelector('#q').value), f = el.querySelector('#f').value;
  const lista = prods.filter((p) => (!q || sinTildes(p.nombre).includes(q)) &&
    (!f || (f === 'bajo' && bajo.includes(p)) || (f === 'sin' && p.stock === 0) || (f === 'con' && p.stock > 0)))
    .sort((a, b) => (estado(a)[0] === 'bajo' ? -1 : 0) - (estado(b)[0] === 'bajo' ? -1 : 0));
  el.querySelector('#tabla').innerHTML = lista.length ? `<table><thead><tr><th></th><th>Producto</th><th class="oculto-celu">Estado</th><th class="n">Hay</th><th class="n">Sumar / restar</th></tr></thead><tbody>
    ${lista.map((p) => `<tr><td>${p.fotos[0] ? `<img class="mini-foto" src="${esc(fotoUrl(p.fotos[0]))}" alt="" loading="lazy">` : '<div class="mini-foto"></div>'}</td>
      <td><b>${esc(p.nombre)}</b><br><span class="muted chico">Aviso al llegar a ${p.stock_minimo}</span></td>
      <td class="oculto-celu">${chipEstado(p)}</td><td class="n"><span class="stock-num">${p.stock}</span></td>
      <td><div class="stock-ctl"><button class="btn rojo mini" type="button" data-mover="${p.id}" data-signo="-" aria-label="Restar" ${p.stock ? '' : 'disabled'}>−</button>
        <input type="number" min="1" step="1" value="1" data-cant aria-label="Cantidad">
        <button class="btn lima mini" type="button" data-mover="${p.id}" data-signo="+" aria-label="Sumar">+</button></div></td></tr>`).join('')}
    </tbody></table>` : '<p class="muted">No hay productos con ese filtro.</p>';
}

async function movimientos(el) {
  const { data, error } = await sb.from('movimientos_stock').select('*, productos(nombre)').order('creado', { ascending: false }).limit(20);
  if (error) { el.querySelector('#movs').innerHTML = '<p class="muted">No se pudo cargar el historial.</p>'; return; }
  el.querySelector('#movs').innerHTML = (data || []).length ? `<table><thead><tr><th>Cuándo</th><th>Producto</th><th class="n">Cambio</th><th class="oculto-celu">Motivo</th><th class="oculto-celu">Quién</th></tr></thead><tbody>
    ${data.map((m) => `<tr><td>${fechaHora(m.creado)}</td><td>${esc(m.productos?.nombre || '—')}</td>
      <td class="n"><b class="${m.cambio > 0 ? '' : 'error'}">${m.cambio > 0 ? '+' : ''}${m.cambio}</b></td>
      <td class="oculto-celu">${esc(m.motivo)}</td><td class="oculto-celu muted chico">${esc(String(m.quien).split('@')[0])}</td></tr>`).join('')}</tbody></table>`
    : '<p class="muted">Todavía no hay movimientos.</p>';
}
