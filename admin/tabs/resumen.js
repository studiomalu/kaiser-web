// Resumen (dashboard): ventas del mes, pedidos para atender, stock por terminarse y lo más vendido.
import { sb, esc, pesos, tarjeta, fechaHora, minimo } from '../comun.js';

const PAGOS_OK = ['pagado', 'en_preparacion', 'listo', 'enviado', 'entregado'];

export async function render(el) {
  const inicioMes = new Date(); inicioMes.setDate(1); inicioMes.setHours(0, 0, 0, 0);
  const [a, b] = await Promise.all([
    sb.from('pedidos').select('*, pedido_items(*)').order('creado', { ascending: false }).limit(300),
    sb.from('productos').select('id, nombre, stock, stock_minimo, tamanos, visible').order('nombre'),
  ]);
  if (a.error) throw a.error; if (b.error) throw b.error;
  const peds = a.data || [], prods = b.data || [];
  const mes = peds.filter((p) => new Date(p.creado) >= inicioMes);
  const vendidos = mes.filter((p) => PAGOS_OK.includes(p.estado));
  const ventas = vendidos.reduce((s, p) => s + p.total, 0);
  const atender = peds.filter((p) => ['pagado', 'en_preparacion', 'listo'].includes(p.estado));
  const sinPagar = peds.filter((p) => p.estado === 'pendiente_pago' && Date.now() - Date.parse(p.creado) < 72 * 3600e3);
  const bajo = prods.filter((p) => p.stock > 0 && p.stock <= p.stock_minimo);
  const ranking = new Map();
  peds.filter((p) => PAGOS_OK.includes(p.estado)).forEach((p) => p.pedido_items.forEach((i) => ranking.set(i.nombre, (ranking.get(i.nombre) || 0) + i.cantidad)));
  const top = [...ranking.entries()].sort((x, y) => y[1] - x[1]).slice(0, 5);
  const nombreMes = inicioMes.toLocaleDateString('es-AR', { month: 'long' });
  el.innerHTML = `<div class="cab-vista"><h1>Resumen</h1><a class="btn lima" href="#productos">+ Cargar producto</a></div>
    <div class="kpis">
      ${tarjeta(`Ventas de ${nombreMes}`, pesos(ventas), `${vendidos.length} pedido${vendidos.length === 1 ? '' : 's'} pagado${vendidos.length === 1 ? '' : 's'}`)}
      ${tarjeta('Para preparar / entregar', atender.length, atender.length ? 'mirá la pestaña Pedidos' : 'nada pendiente', atender.length ? 'ojo' : '')}
      ${tarjeta('Esperando pago', sinPagar.length, 'últimas 72 h')}
      ${tarjeta('Stock por terminarse', bajo.length, bajo.length ? 'hay que imprimir más' : 'todo bien', bajo.length ? 'mal' : '')}
      ${tarjeta('Valor del stock', pesos(prods.reduce((s, p) => s + p.stock * minimo(p), 0)), `${prods.reduce((s, p) => s + p.stock, 0)} unidades listas`)}
    </div>
    <div class="dos-col">
      <div class="caja"><h2>Pedidos para atender</h2>${atender.length ? `<table><tbody>${atender.slice(0, 8).map((p) => `<tr>
        <td><b>${esc(p.numero)}</b><br><span class="muted chico">${fechaHora(p.creado)}</span></td><td>${esc(p.nombre)}</td><td class="n">${pesos(p.total)}</td></tr>`).join('')}</tbody></table>
        <p><a href="#pedidos">Ver todos los pedidos →</a></p>` : '<p class="muted">No hay pedidos pendientes. 🎉</p>'}</div>
      <div class="caja"><h2>Por terminarse</h2>${bajo.length ? `<table><tbody>${bajo.map((p) => `<tr><td>${esc(p.nombre)}</td><td class="n"><b>${p.stock}</b> u.</td></tr>`).join('')}</tbody></table>
        <p><a href="#stock">Ir a Stock →</a></p>` : '<p class="muted">Nada por terminarse.</p>'}</div>
      <div class="caja"><h2>Lo más vendido</h2>${top.length ? `<table><tbody>${top.map(([n, c], i) => `<tr><td>${i + 1}. ${esc(n)}</td><td class="n"><b>${c}</b> u.</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Todavía no hay ventas por la web.</p>'}</div>
    </div>`;
}
