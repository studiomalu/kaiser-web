// Destacados: los productos del carrusel de la página principal, en orden. Agregar, quitar y reordenar.
import { sb, esc, aviso, fotoUrl, traducir } from '../comun.js';

let prods = [];

export async function render(el) {
  el.innerHTML = `<div class="cab-vista"><h1>Destacados de la semana</h1></div>
    <p class="muted">Salen en el carrusel de la página principal, en este orden. Lo ideal son 4 a 8.</p>
    <div class="dest-lista" id="lista"><p class="cargando">Cargando…</p></div>
    <form class="caja nueva-op" id="f-agregar"><select name="id" aria-label="Producto para destacar" required></select>
      <button class="btn lima" type="submit">+ Destacar</button></form>`;
  el.querySelector('#f-agregar').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = Number(e.target.id.value); if (!id) return;
    const orden = Math.max(0, ...prods.filter((p) => p.destacado).map((p) => p.orden_destacado)) + 1;
    const { error } = await sb.from('productos').update({ destacado: true, orden_destacado: orden }).eq('id', id);
    if (error) return aviso(traducir(error), 'mal');
    aviso('Agregado al carrusel'); cargar(el);
  });
  el.querySelector('#lista').addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-acc]'); if (!b) return;
    const lista = prods.filter((p) => p.destacado);
    const i = lista.findIndex((p) => p.id === Number(b.dataset.id));
    if (b.dataset.acc === 'quitar') {
      const { error } = await sb.from('productos').update({ destacado: false }).eq('id', lista[i].id);
      if (error) return aviso(traducir(error), 'mal');
      aviso('Sacado del carrusel'); return cargar(el);
    }
    const j = i + (b.dataset.acc === 'subir' ? -1 : 1); if (j < 0 || j >= lista.length) return;
    [lista[i], lista[j]] = [lista[j], lista[i]];
    const r = await Promise.all(lista.map((p, k) => sb.from('productos').update({ orden_destacado: k + 1 }).eq('id', p.id)));
    if (r.some((x) => x.error)) aviso('No se pudo ordenar', 'mal');
    cargar(el);
  });
  await cargar(el);
}

async function cargar(el) {
  const { data, error } = await sb.from('productos').select('id, nombre, fotos, destacado, orden_destacado, visible').order('nombre');
  if (error) throw error;
  prods = data || [];
  const lista = prods.filter((p) => p.destacado).sort((a, b) => a.orden_destacado - b.orden_destacado);
  prods = [...lista, ...prods.filter((p) => !p.destacado)];
  el.querySelector('#lista').innerHTML = lista.map((p, i) => `<div class="dest-fila">
    <b class="n">${i + 1}</b>${p.fotos[0] ? `<img class="mini-foto" src="${esc(fotoUrl(p.fotos[0]))}" alt="">` : '<div class="mini-foto"></div>'}
    <div><b>${esc(p.nombre)}</b>${p.visible ? '' : ' <span class="chip oculto">Oculto: no sale en la web</span>'}</div>
    <div class="fila-botones"><button class="btn gris mini" type="button" data-acc="subir" data-id="${p.id}" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button>
      <button class="btn gris mini" type="button" data-acc="bajar" data-id="${p.id}" aria-label="Bajar" ${i < lista.length - 1 ? '' : 'disabled'}>↓</button>
      <button class="btn rojo mini" type="button" data-acc="quitar" data-id="${p.id}">Quitar</button></div></div>`).join('')
    || '<p class="muted">No hay destacados. Elegí productos abajo.</p>';
  el.querySelector('#f-agregar select').innerHTML = '<option value="">Elegí un producto…</option>' +
    prods.filter((p) => !p.destacado).map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('');
}
