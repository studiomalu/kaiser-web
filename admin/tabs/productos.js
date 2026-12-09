// Productos: buscar, alta, edición completa (fotos, precios por tamaño, filtros, stock, visible, destacado) y baja.
import { sb, esc, pesos, num, modal, aviso, confirmar, ocupado, sinTildes, slugify, fotoUrl, minimo, chipEstado, subirFoto, borrarFotos, traducir } from '../comun.js';

let prods = [], grupos = [];

export async function render(el) {
  el.innerHTML = `<div class="cab-vista"><h1>Productos</h1><button class="btn lima" id="b-nuevo" type="button">+ Nuevo producto</button></div>
    <div class="filtros-barra"><input type="search" id="q" placeholder="Buscar producto…" aria-label="Buscar producto">
      <select id="f-est" aria-label="Filtrar"><option value="">Todos</option><option value="visible">Visibles en la web</option><option value="oculto">Ocultos</option>
      <option value="listo">Con stock</option><option value="sin">Sin stock</option><option value="sinfoto">Sin foto</option><option value="dest">Destacados</option></select></div>
    <div class="caja tabla-scroll" id="lista"><p class="cargando">Cargando…</p></div>`;
  el.querySelector('#q').oninput = () => pintar(el);
  el.querySelector('#f-est').onchange = () => pintar(el);
  el.querySelector('#b-nuevo').onclick = () => editar(null, el);
  el.querySelector('#lista').addEventListener('click', (e) => {
    const tr = e.target.closest('tr[data-prod]');
    if (tr && !e.target.closest('input,button,a')) editar(prods.find((p) => p.id === Number(tr.dataset.prod)), el);
  });
  el.querySelector('#lista').addEventListener('change', async (e) => {
    const i = e.target; if (!i.dataset.visible) return;
    const id = Number(i.dataset.visible);
    const { error } = await sb.from('productos').update({ visible: i.checked }).eq('id', id);
    if (error) { i.checked = !i.checked; return aviso(traducir(error), 'mal'); }
    prods.find((p) => p.id === id).visible = i.checked; aviso(i.checked ? 'Ahora se ve en la web' : 'Oculto de la web'); pintar(el);
  });
  await cargar(el);
}

async function cargar(el) {
  const [a, b] = await Promise.all([
    sb.from('productos').select('*, producto_opciones(opcion_id)').order('orden').order('id'),
    sb.from('grupos').select('*, opciones(*)').order('orden').order('id'),
  ]);
  if (a.error) throw a.error; if (b.error) throw b.error;
  prods = a.data || []; grupos = b.data || [];
  grupos.forEach((g) => g.opciones.sort((x, y) => x.orden - y.orden || x.id - y.id));
  pintar(el);
}

function pintar(el) {
  const q = sinTildes(el.querySelector('#q').value), f = el.querySelector('#f-est').value;
  const lista = prods.filter((p) => (!q || sinTildes(p.nombre).includes(q)) && (
    !f || (f === 'visible' && p.visible) || (f === 'oculto' && !p.visible) || (f === 'listo' && p.stock > 0) ||
    (f === 'sin' && p.stock === 0) || (f === 'sinfoto' && !p.fotos.length) || (f === 'dest' && p.destacado)));
  el.querySelector('#lista').innerHTML = lista.length ? `<table><thead><tr><th></th><th>Producto</th><th class="n">Desde</th><th class="n">Stock</th><th class="oculto-celu">Estado</th><th>En la web</th></tr></thead><tbody>
    ${lista.map((p) => `<tr data-prod="${p.id}">
      <td>${p.fotos[0] ? `<img class="mini-foto" src="${esc(fotoUrl(p.fotos[0]))}" alt="" loading="lazy">` : '<div class="mini-foto"></div>'}</td>
      <td><b>${esc(p.nombre)}</b>${p.destacado ? ' <span class="chip dest">Destacado</span>' : ''}<br><span class="muted chico">${esc(p.medida)}</span></td>
      <td class="n">${minimo(p) ? pesos(minimo(p)) : '—'}</td><td class="n"><b>${p.stock}</b></td>
      <td class="oculto-celu">${chipEstado(p)}</td>
      <td><label class="check"><input type="checkbox" data-visible="${p.id}" ${p.visible ? 'checked' : ''} aria-label="Visible en la web"></label></td></tr>`).join('')}
    </tbody></table>` : '<p class="muted">No hay productos con ese filtro.</p>';
}

function editar(p, el) {
  const nuevo = !p;
  p = p ? structuredClone(p) : { nombre: '', descripcion: '', material: 'PLA', medida: '', fotos: [], colores: [], tamanos: [{ nombre: '', precio: 0 }], stock: 0, stock_minimo: 1, se_imprime_a_pedido: true, visible: true, destacado: false, producto_opciones: [] };
  const elegidas = new Set(p.producto_opciones.map((x) => x.opcion_id));
  const quitadas = [];
  const d = modal(nuevo ? 'Nuevo producto' : 'Editar producto', `<form id="f-prod" novalidate>
    <label>Nombre<input name="nombre" maxlength="80" required value="${esc(p.nombre)}"></label>
    <label>Descripción<textarea name="descripcion" rows="3" maxlength="600">${esc(p.descripcion)}</textarea></label>
    <div class="grid2"><label>Material<input name="material" maxlength="80" value="${esc(p.material)}"></label>
      <label>Medida<input name="medida" maxlength="30" placeholder="Ej: 15 cm" value="${esc(p.medida)}"></label></div>

    <div class="seccion-form"><h3>Fotos</h3><p class="muted chico">La primera es la portada. Se guardan cuadradas (1:1).</p>
      <div class="fotos-ed" id="fotos"></div>
      <div class="subir"><input type="file" id="archivo" accept="image/jpeg,image/png,image/webp" multiple aria-label="Elegir fotos">
        <select id="modo" aria-label="Cómo encuadrar"><option value="cubrir">Recortar al cuadrado (foto con escena)</option><option value="completa">Foto completa con fondo blanco</option></select></div></div>

    <div class="seccion-form"><h3>Colores</h3><p class="muted chico">Si lo vendés en varios colores, cargá cada uno con su foto: en la web aparecen como cuadraditos para elegir (como en Mercado Libre). Si es de un solo color, dejalo vacío.</p>
      <div id="colores"></div><button class="btn gris mini" type="button" id="b-color">+ Agregar color</button></div>

    <div class="seccion-form"><h3>Precios por tamaño</h3><div id="tams"></div>
      <button class="btn gris mini" type="button" id="b-tam">+ Agregar tamaño</button></div>

    <div class="seccion-form"><h3>Filtros</h3>
      ${grupos.length ? grupos.map((g) => `<p class="muted chico">${esc(g.nombre)}</p><div class="ops">${g.opciones.map((o) =>
        `<label class="op"><input type="checkbox" value="${o.id}" ${elegidas.has(o.id) ? 'checked' : ''}>${esc(o.nombre)}</label>`).join('') || '<span class="muted chico">Sin opciones todavía</span>'}</div>`).join('')
        : '<p class="muted">Todavía no hay filtros. Crealos en la pestaña Filtros.</p>'}</div>

    <div class="seccion-form"><h3>Stock y web</h3>
      <div class="grid2"><label>Unidades listas${nuevo ? '' : ' <span class="chico">(para sumar o restar usá la pestaña Stock)</span>'}<input name="stock" type="number" min="0" step="1" value="${p.stock}" ${nuevo ? '' : 'disabled'}></label>
        <label>Avisarme cuando queden<input name="stock_minimo" type="number" min="0" step="1" value="${p.stock_minimo}"></label></div>
      <label class="check"><input type="checkbox" name="se_imprime_a_pedido" ${p.se_imprime_a_pedido ? 'checked' : ''}> Sin stock se puede pedir igual (“A pedido”)</label>
      <label class="check"><input type="checkbox" name="visible" ${p.visible ? 'checked' : ''}> Se ve en la web</label>
      <label class="check"><input type="checkbox" name="destacado" ${p.destacado ? 'checked' : ''}> Destacado en la página principal</label></div>

    <p class="error" id="err" hidden></p>
    <div class="fila-botones"><button class="btn lima grande" type="submit">Guardar</button>
      ${nuevo ? '' : '<button class="btn rojo" type="button" id="b-borrar">Borrar producto</button>'}</div>
  </form>`);
  const f = d.querySelector('#f-prod');

  const pintarFotos = () => {
    d.querySelector('#fotos').innerHTML = p.fotos.map((u, i) => `<div class="foto-ed"><img src="${esc(fotoUrl(u))}" alt="Foto ${i + 1}">
      ${i === 0 ? '<span class="portada">Portada</span>' : ''}
      <div class="fila-botones"><button class="btn gris mini" type="button" data-mover="${i}" data-d="-1" aria-label="Mover a la izquierda" ${i ? '' : 'disabled'}>‹</button>
      <button class="btn rojo mini" type="button" data-quitar="${i}" aria-label="Quitar foto">✕</button>
      <button class="btn gris mini" type="button" data-mover="${i}" data-d="1" aria-label="Mover a la derecha" ${i < p.fotos.length - 1 ? '' : 'disabled'}>›</button></div></div>`).join('')
      || '<p class="muted chico">Sin fotos todavía.</p>';
  };
  d.querySelector('#fotos').addEventListener('click', (e) => {
    const m = e.target.closest('[data-mover]'), q = e.target.closest('[data-quitar]');
    if (m) { const i = Number(m.dataset.mover), j = i + Number(m.dataset.d); [p.fotos[i], p.fotos[j]] = [p.fotos[j], p.fotos[i]]; pintarFotos(); }
    if (q) { quitadas.push(...p.fotos.splice(Number(q.dataset.quitar), 1)); pintarFotos(); }
  });
  d.querySelector('#archivo').addEventListener('change', async (e) => {
    const archivos = [...e.target.files].slice(0, 8 - p.fotos.length);
    if (!archivos.length) return aviso('Máximo 8 fotos por producto.', 'mal');
    e.target.disabled = true;
    try {
      for (const a of archivos) { aviso('Subiendo foto…'); p.fotos.push(await subirFoto(a, f.nombre.value || 'producto', d.querySelector('#modo').value)); pintarFotos(); }
      aviso('Foto lista. Acordate de Guardar.');
    } catch (er) { aviso(traducir(er), 'mal'); }
    e.target.disabled = false; e.target.value = '';
  });

  const pintarTams = () => {
    d.querySelector('#tams').innerHTML = p.tamanos.map((t, i) => `<div class="tam-fila">
      <input data-tn="${i}" maxlength="30" placeholder="Ej: 15 cm o Pack x4" value="${esc(t.nombre)}" aria-label="Tamaño ${i + 1}">
      <input data-tp="${i}" type="number" min="0" step="100" placeholder="Precio" value="${num(t.precio) || ''}" aria-label="Precio ${i + 1}">
      <button class="btn rojo mini" type="button" data-tq="${i}" aria-label="Quitar tamaño">✕</button></div>`).join('');
  };
  d.querySelector('#tams').addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.tn) p.tamanos[t.dataset.tn].nombre = t.value;
    if (t.dataset.tp) p.tamanos[t.dataset.tp].precio = num(t.value);
  });
  d.querySelector('#tams').addEventListener('click', (e) => { const q = e.target.closest('[data-tq]'); if (q) { p.tamanos.splice(Number(q.dataset.tq), 1); pintarTams(); } });
  d.querySelector('#b-tam').onclick = () => { if (p.tamanos.length >= 10) return; p.tamanos.push({ nombre: '', precio: 0 }); pintarTams(); };
  p.colores = p.colores || [];
  const pintarColores = () => {
    d.querySelector('#colores').innerHTML = p.colores.map((c, i) => `<div class="color-fila">
      <div class="color-cab"><input data-cn="${i}" maxlength="30" placeholder="Ej: Negro" value="${esc(c.nombre)}" aria-label="Nombre del color ${i + 1}">
        <input type="color" data-ch="${i}" value="${/^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : '#888888'}" aria-label="Color ${i + 1}">
        <button class="btn rojo mini" type="button" data-cq="${i}" aria-label="Quitar color">✕</button></div>
      <div class="fotos-color">${(c.fotos || []).map((u, j) => `<span class="foto-chica"><img src="${esc(fotoUrl(u))}" alt=""><button type="button" data-cfq="${i}:${j}" aria-label="Quitar foto">×</button></span>`).join('')}
        <label class="subir-chico">📷 Subir foto de este color<input type="file" data-cf="${i}" accept="image/jpeg,image/png,image/webp"></label></div></div>`).join('')
      || '<p class="muted chico">Un solo color.</p>';
  };
  const cajaCol = d.querySelector('#colores');
  cajaCol.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.cn) p.colores[t.dataset.cn].nombre = t.value;
    if (t.dataset.ch) p.colores[t.dataset.ch].hex = t.value;
  });
  cajaCol.addEventListener('click', (e) => {
    const q = e.target.closest('[data-cq]'), fq = e.target.closest('[data-cfq]');
    if (q) { quitadas.push(...(p.colores[q.dataset.cq].fotos || [])); p.colores.splice(Number(q.dataset.cq), 1); pintarColores(); }
    if (fq) { const [i, j] = fq.dataset.cfq.split(':').map(Number); quitadas.push(...p.colores[i].fotos.splice(j, 1)); pintarColores(); }
  });
  cajaCol.addEventListener('change', async (e) => {
    const t = e.target; if (!t.dataset.cf || !t.files[0]) return;
    const c = p.colores[t.dataset.cf]; if ((c.fotos || []).length >= 4) return aviso('Máximo 4 fotos por color.', 'mal');
    try { aviso('Subiendo foto…'); c.fotos = [...(c.fotos || []), await subirFoto(t.files[0], `${f.nombre.value || 'producto'}-${c.nombre || 'color'}`, d.querySelector('#modo').value)]; pintarColores(); aviso('Foto lista. Acordate de Guardar.'); }
    catch (er) { aviso(traducir(er), 'mal'); }
  });
  d.querySelector('#b-color').onclick = () => { if (p.colores.length >= 8) return; p.colores.push({ nombre: '', hex: '#888888', fotos: [] }); pintarColores(); };
  pintarFotos(); pintarTams(); pintarColores();

  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = d.querySelector('#err'); err.hidden = true;
    const nombre = f.nombre.value.trim();
    const tamanos = p.tamanos.map((t) => ({ nombre: t.nombre.trim(), precio: Math.max(0, Math.round(num(t.precio))) })).filter((t) => t.nombre);
    if (!nombre) { err.textContent = 'Falta el nombre.'; err.hidden = false; return; }
    const colores = p.colores.map((c) => ({ nombre: c.nombre.trim(), hex: c.hex, fotos: c.fotos || [] })).filter((c) => c.nombre);
    if (new Set(colores.map((c) => c.nombre.toLowerCase())).size !== colores.length) { err.textContent = 'Hay dos colores con el mismo nombre.'; err.hidden = false; return; }
    const fila = {
      nombre, descripcion: f.descripcion.value.trim(), material: f.material.value.trim(), medida: f.medida.value.trim(),
      fotos: p.fotos, tamanos, colores, stock_minimo: Math.max(0, Math.round(num(f.stock_minimo.value))),
      se_imprime_a_pedido: f.se_imprime_a_pedido.checked, visible: f.visible.checked, destacado: f.destacado.checked,
    };
    if (nuevo) { fila.stock = Math.max(0, Math.round(num(f.stock.value))); fila.slug = `${slugify(nombre)}-${Date.now().toString(36).slice(-4)}`; fila.orden = (Math.max(0, ...prods.map((x) => x.orden)) + 1); }
    if (fila.destacado && !p.destacado) fila.orden_destacado = Math.max(0, ...prods.filter((x) => x.destacado).map((x) => x.orden_destacado)) + 1;
    const ops = [...f.querySelectorAll('.ops input:checked')].map((i) => Number(i.value));
    await ocupado(f.querySelector('[type=submit]'), async () => {
      let id = p.id;
      if (nuevo) { const r = await sb.from('productos').insert(fila).select('id').single(); if (r.error) throw r.error; id = r.data.id; }
      else { const r = await sb.from('productos').update(fila).eq('id', id); if (r.error) throw r.error; }
      const r1 = await sb.from('producto_opciones').delete().eq('producto_id', id); if (r1.error) throw r1.error;
      if (ops.length) { const r2 = await sb.from('producto_opciones').insert(ops.map((o) => ({ producto_id: id, opcion_id: o }))); if (r2.error) throw r2.error; }
      if (nuevo && fila.stock > 0) await sb.from('movimientos_stock').insert({ producto_id: id, cambio: fila.stock, motivo: 'Stock inicial' });
      await borrarFotos(quitadas).catch(() => {});
      aviso('Guardado ✓'); d.close(); await cargar(el);
    });
  });
  d.querySelector('#b-borrar')?.addEventListener('click', async () => {
    if (!(await confirmar(`¿Borrar <b>${esc(p.nombre)}</b>? Se va de la web y del stock, y no se puede deshacer. Si solo querés que no se vea, destildá “Se ve en la web”.`, 'Sí, borrar'))) return;
    const { error } = await sb.from('productos').delete().eq('id', p.id);
    if (error) return aviso(traducir(error), 'mal');
    await borrarFotos(p.fotos).catch(() => {});
    aviso('Producto borrado'); d.close(); await cargar(el);
  });
}
