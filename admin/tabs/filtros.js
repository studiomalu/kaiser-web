// Filtros: grupos (Categoría, Tamaño o los que Nacho quiera) y sus opciones. Crear, renombrar, ordenar y borrar.
import { sb, esc, aviso, confirmar, slugify, traducir } from '../comun.js';

let grupos = [], usos = new Map();

export async function render(el) {
  el.innerHTML = `<div class="cab-vista"><h1>Filtros del catálogo</h1></div>
    <p class="muted">Cada grupo aparece como un bloque de filtros en el catálogo. “Disponibilidad” (listo / a pedido) se arma sola con el stock.
      Los grupos u opciones sin productos no se muestran en la web.</p>
    <div id="grupos"><p class="cargando">Cargando…</p></div>
    <form class="caja nueva-op" id="f-grupo"><input name="nombre" maxlength="40" placeholder="Nuevo grupo, ej: Color, Personaje, Ocasión…" required aria-label="Nombre del grupo nuevo">
      <button class="btn lima" type="submit">+ Crear grupo</button></form>`;
  el.querySelector('#f-grupo').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre = e.target.nombre.value.trim(); if (!nombre) return;
    const { error } = await sb.from('grupos').insert({ nombre, orden: Math.max(0, ...grupos.map((g) => g.orden)) + 1 });
    if (error) return aviso(traducir(error), 'mal');
    e.target.reset(); aviso('Grupo creado'); await cargar(el);
  });
  const caja = el.querySelector('#grupos');
  caja.addEventListener('submit', async (e) => {
    e.preventDefault();
    const g = grupos.find((x) => x.id === Number(e.target.dataset.nueva));
    const nombre = e.target.nombre.value.trim(); if (!g || !nombre) return;
    let slug = slugify(nombre).slice(0, 40); if (g.opciones.some((o) => o.slug === slug)) slug = `${slug.slice(0, 34)}-${Date.now().toString(36).slice(-4)}`;
    const { error } = await sb.from('opciones').insert({ grupo_id: g.id, nombre, slug, orden: Math.max(0, ...g.opciones.map((o) => o.orden)) + 1 });
    if (error) return aviso(traducir(error), 'mal');
    aviso('Opción agregada'); await cargar(el);
  });
  caja.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-acc]'); if (!b) return;
    const [acc, tipo, id] = [b.dataset.acc, b.dataset.tipo, Number(b.dataset.id)];
    const tabla = tipo === 'g' ? 'grupos' : 'opciones';
    const lista = tipo === 'g' ? grupos : grupos.find((g) => g.opciones.some((o) => o.id === id)).opciones;
    const item = lista.find((x) => x.id === id);
    if (acc === 'renombrar') {
      const input = b.closest('.grupo-cab, .op-fila').querySelector('input[data-nombre]');
      const nombre = input.value.trim(); if (!nombre || nombre === item.nombre) return;
      const { error } = await sb.from(tabla).update({ nombre }).eq('id', id);
      if (error) return aviso(traducir(error), 'mal');
      aviso('Nombre cambiado'); return cargar(el);
    }
    if (acc === 'subir' || acc === 'bajar') {
      const i = lista.indexOf(item), j = i + (acc === 'subir' ? -1 : 1); if (j < 0 || j >= lista.length) return;
      [lista[i], lista[j]] = [lista[j], lista[i]];
      const r = await Promise.all(lista.map((x, k) => sb.from(tabla).update({ orden: k + 1 }).eq('id', x.id)));
      if (r.some((x) => x.error)) aviso('No se pudo ordenar', 'mal');
      return cargar(el);
    }
    if (acc === 'borrar') {
      const n = tipo === 'g' ? new Set(item.opciones.flatMap((o) => usos.get(o.id) || [])).size : (usos.get(id) || []).length;
      const que = tipo === 'g' ? `el grupo <b>${esc(item.nombre)}</b> con sus ${item.opciones.length} opciones` : `la opción <b>${esc(item.nombre)}</b>`;
      if (!(await confirmar(`¿Borrar ${que}? ${n ? `Se va a sacar de ${n} producto${n > 1 ? 's' : ''} (los productos no se borran).` : 'Ningún producto la usa.'}`, 'Sí, borrar'))) return;
      const { error } = await sb.from(tabla).delete().eq('id', id);
      if (error) return aviso(traducir(error), 'mal');
      aviso('Borrado'); return cargar(el);
    }
  });
  await cargar(el);
}

async function cargar(el) {
  const [a, b] = await Promise.all([sb.from('grupos').select('*, opciones(*)').order('orden').order('id'), sb.from('producto_opciones').select('producto_id, opcion_id')]);
  if (a.error) throw a.error; if (b.error) throw b.error;
  grupos = a.data || [];
  grupos.forEach((g) => g.opciones.sort((x, y) => x.orden - y.orden || x.id - y.id));
  usos = new Map(); (b.data || []).forEach((x) => usos.set(x.opcion_id, [...(usos.get(x.opcion_id) || []), x.producto_id]));
  const flechas = (tipo, id, i, n) => `<button class="btn gris mini oculto-celu" type="button" data-acc="subir" data-tipo="${tipo}" data-id="${id}" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button>
    <button class="btn gris mini oculto-celu" type="button" data-acc="bajar" data-tipo="${tipo}" data-id="${id}" aria-label="Bajar" ${i < n - 1 ? '' : 'disabled'}>↓</button>`;
  el.querySelector('#grupos').innerHTML = grupos.map((g, gi) => `<section class="grupo">
    <div class="grupo-cab"><input data-nombre value="${esc(g.nombre)}" maxlength="40" aria-label="Nombre del grupo">
      <button class="btn gris mini" type="button" data-acc="renombrar" data-tipo="g" data-id="${g.id}">Guardar nombre</button>
      ${flechas('g', g.id, gi, grupos.length)}
      <button class="btn rojo mini" type="button" data-acc="borrar" data-tipo="g" data-id="${g.id}">Borrar grupo</button></div>
    <div class="op-lista">${g.opciones.map((o, oi) => `<div class="op-fila">
      <input data-nombre value="${esc(o.nombre)}" maxlength="40" aria-label="Nombre de la opción">
      <small>${(usos.get(o.id) || []).length} prod.</small>
      <button class="btn gris mini" type="button" data-acc="renombrar" data-tipo="o" data-id="${o.id}" aria-label="Guardar nombre">✓</button>
      ${flechas('o', o.id, oi, g.opciones.length)}
      <button class="btn rojo mini" type="button" data-acc="borrar" data-tipo="o" data-id="${o.id}" aria-label="Borrar opción">✕</button></div>`).join('') || '<p class="muted chico">Sin opciones.</p>'}</div>
    <form class="nueva-op" data-nueva="${g.id}"><input name="nombre" maxlength="40" placeholder="Nueva opción en ${esc(g.nombre)}…" required aria-label="Nueva opción">
      <button class="btn lima" type="submit">+ Agregar</button></form></section>`).join('') || '<p class="muted">No hay grupos. Creá el primero abajo.</p>';
}
