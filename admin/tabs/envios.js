// Envíos: zonas por código postal con su precio y demora. La web cotiza con esto y la base cobra con esto.
import { sb, esc, pesos, num, aviso, confirmar, traducir } from '../comun.js';

let zonas = [];

export async function render(el) {
  el.innerHTML = `<div class="cab-vista"><h1>Envíos</h1><button class="btn lima" id="b-nueva" type="button">+ Nueva zona</button></div>
    <p class="muted">El comprador escribe su código postal y la web le muestra el precio de la primera zona que lo incluye.
      Si no entra en ninguna, puede elegir retiro o “lo acordamos con el vendedor”.</p>
    <div id="lista"><p class="cargando">Cargando…</p></div>
    <div class="caja"><h2>Probar un código postal</h2><div class="nueva-op"><input id="cp-prueba" inputmode="numeric" maxlength="4" placeholder="Ej: 1646" aria-label="Código postal de prueba"><span id="cp-res" class="muted"></span></div></div>`;
  el.querySelector('#b-nueva').onclick = async () => {
    const { error } = await sb.from('zonas_envio').insert({ nombre: 'Zona nueva', cp_desde: 1000, cp_hasta: 1000, precio: 0, orden: zonas.length + 1, activa: false });
    if (error) return aviso(traducir(error), 'mal');
    aviso('Zona creada (apagada): completala y activala'); cargar(el);
  };
  el.querySelector('#cp-prueba').oninput = (e) => {
    const n = Number(e.target.value), z = zonas.find((x) => x.activa && n >= x.cp_desde && n <= x.cp_hasta);
    el.querySelector('#cp-res').textContent = e.target.value.length < 4 ? '' : z ? `${z.nombre}: ${pesos(z.precio)} (${z.demora})` : 'Sin envío a ese CP';
  };
  el.querySelector('#lista').addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-acc]'); if (!b) return;
    const caja = b.closest('[data-zona]'), id = Number(caja.dataset.zona), z = zonas.find((x) => x.id === id);
    if (b.dataset.acc === 'borrar') {
      if (!(await confirmar(`¿Borrar la zona <b>${esc(z.nombre)}</b>?`, 'Sí, borrar'))) return;
      const { error } = await sb.from('zonas_envio').delete().eq('id', id);
      if (error) return aviso(traducir(error), 'mal');
      aviso('Zona borrada'); return cargar(el);
    }
    const v = (n) => caja.querySelector(`[name=${n}]`);
    const fila = { nombre: v('nombre').value.trim(), detalle: v('detalle').value.trim(), demora: v('demora').value.trim(),
      cp_desde: Math.round(num(v('cp_desde').value)), cp_hasta: Math.round(num(v('cp_hasta').value)), precio: Math.round(num(v('precio').value)), activa: v('activa').checked };
    if (!fila.nombre || fila.cp_desde < 1000 || fila.cp_hasta > 9999 || fila.cp_hasta < fila.cp_desde) return aviso('Revisá el nombre y los códigos postales (4 números, desde ≤ hasta).', 'mal');
    const { error } = await sb.from('zonas_envio').update(fila).eq('id', id);
    if (error) return aviso(traducir(error), 'mal');
    aviso('Zona guardada'); cargar(el);
  });
  await cargar(el);
}

async function cargar(el) {
  const { data, error } = await sb.from('zonas_envio').select('*').order('orden').order('id');
  if (error) throw error;
  zonas = data || [];
  el.querySelector('#lista').innerHTML = zonas.map((z) => `<div class="caja" data-zona="${z.id}">
    <div class="grid2"><label>Nombre<input name="nombre" maxlength="60" value="${esc(z.nombre)}"></label><label>Barrios / detalle<input name="detalle" maxlength="120" value="${esc(z.detalle)}"></label></div>
    <div class="grid3"><label>CP desde<input name="cp_desde" type="number" min="1000" max="9999" value="${z.cp_desde}"></label>
      <label>CP hasta<input name="cp_hasta" type="number" min="1000" max="9999" value="${z.cp_hasta}"></label>
      <label>Precio del envío<input name="precio" type="number" min="0" step="100" value="${z.precio}"></label></div>
    <div class="grid2"><label>Demora<input name="demora" maxlength="40" value="${esc(z.demora)}"></label>
      <label class="check"><input type="checkbox" name="activa" ${z.activa ? 'checked' : ''}> Activa (se ofrece en la web)</label></div>
    <div class="fila-botones"><button class="btn lima mini" type="button" data-acc="guardar">Guardar</button><button class="btn rojo mini" type="button" data-acc="borrar">Borrar</button></div></div>`).join('')
    || '<p class="muted">No hay zonas: solo se ofrece retiro o “lo acordamos”.</p>';
}
