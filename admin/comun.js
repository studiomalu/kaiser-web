// Panel Kaiser · piezas compartidas: cliente Supabase con sesión, formato, avisos, modales y fotos.
import { createClient } from '../vendor/supabase.mjs';

export const RAIZ = new URL('../', import.meta.url).href;            // raíz de la web (las fotos viejas son relativas)
export const cfg = await (await fetch(RAIZ + 'supabase.json', { cache: 'no-store' })).json();
// Llegada desde el mail de invitación o de "olvidé mi contraseña": se lee antes de que supabase-js limpie la URL.
export const llegada = (/[#&]type=(invite|recovery)/.exec(location.hash) || [])[1] || '';
export const sb = cfg.url ? createClient(cfg.url, cfg.anon, { auth: { persistSession: true, storageKey: 'kaiser-panel' } }) : null;

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
export const pesos = (n) => fmt.format(Number(n) || 0);
export const num = (n) => Number(n) || 0;
export const sinTildes = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const slugify = (s) => sinTildes(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'item';
export const fechaHora = (t) => new Date(t).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Argentina/Buenos_Aires' });
/** URL para mostrar una foto: las subidas son https; las de la demo, rutas relativas a la web. */
export const fotoUrl = (f) => /^https:\/\//.test(f) ? f : RAIZ + String(f).replace(/^\/+/, '');
export const minimo = (p) => { const v = (p.tamanos || []).map((t) => num(t.precio)).filter(Boolean); return v.length ? Math.min(...v) : 0; };

/** Estado de disponibilidad igual que en la web. */
export function estado(p) {
  if (!p.visible) return ['oculto', 'Oculto'];
  if (p.stock > 0 && p.stock <= p.stock_minimo) return ['bajo', `Quedan ${p.stock}`];
  if (p.stock > 0) return ['listo', 'Listo para entregar'];
  return p.se_imprime_a_pedido ? ['pedido', 'A pedido'] : ['agotado', 'Agotado'];
}
export const chipEstado = (p) => { const [c, t] = estado(p); return `<span class="chip ${c}">${esc(t)}</span>`; };

export const tarjeta = (titulo, valor, detalle = '', clase = '') =>
  `<div class="kpi ${clase}"><span>${esc(titulo)}</span><b>${valor}</b>${detalle ? `<small>${detalle}</small>` : ''}</div>`;

export function aviso(texto, tipo = 'ok') {
  let t = document.getElementById('aviso');
  if (!t) { t = document.createElement('div'); t.id = 'aviso'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.className = `aviso ${tipo} visible`;
  t.textContent = texto;
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('visible'), 2800);
}

/** Ventana modal (dialog). Devuelve el dialog; se cierra con d.close(). */
export function modal(titulo, html) {
  const d = document.createElement('dialog');
  d.className = 'modal';
  d.innerHTML = `<header><h2>${esc(titulo)}</h2><button class="btn gris" type="button" data-cerrar>Cerrar</button></header><div class="modal-cuerpo">${html}</div>`;
  document.body.append(d);
  d.querySelector('[data-cerrar]').onclick = () => d.close();
  d.addEventListener('close', () => d.remove());
  d.showModal();
  return d;
}

/** Confirmación sin diálogos del navegador. */
export function confirmar(texto, boton = 'Sí, seguir') {
  return new Promise((ok) => {
    const d = modal('Confirmar', `<p>${texto}</p><div class="fila-botones"><button class="btn rojo" data-si type="button">${esc(boton)}</button><button class="btn gris" data-no type="button">Cancelar</button></div>`);
    d.querySelector('[data-si]').onclick = () => { ok(true); d.close(); };
    d.querySelector('[data-no]').onclick = () => { ok(false); d.close(); };
    d.addEventListener('close', () => ok(false));
  });
}

/** Botón con "Guardando…" mientras corre fn; muestra el error si falla. */
export async function ocupado(boton, fn) {
  const t = boton.textContent;
  boton.disabled = true;
  boton.textContent = 'Guardando…';
  try { return await fn(); } catch (e) { aviso(traducir(e), 'mal'); throw e; } finally { boton.disabled = false; boton.textContent = t; }
}
export const traducir = (e) => {
  const m = String(e?.message || e || 'Error');
  if (/duplicate key.*slug/i.test(m)) return 'Ya existe otro con ese nombre. Cambialo un poco.';
  if (/row-level security|permission denied|JWT/i.test(m)) return 'Tu sesión venció o no tiene permiso. Volvé a entrar.';
  if (/No hay stock suficiente/i.test(m)) return m.replace(/^.*No hay/, 'No hay');
  return m;
};

/**
 * Achica la foto a 1200×1200 (cuadrada) en WebP y la sube. modo 'cubrir' = recorta al cuadrado (fotos con escena);
 * 'completa' = la foto entera sobre fondo blanco (objetos sueltos). Devuelve la URL pública.
 */
export async function subirFoto(archivo, slug, modo = 'cubrir') {
  if (!/^image\/(jpeg|png|webp)$/.test(archivo.type)) throw new Error('Solo fotos JPG, PNG o WebP.');
  if (archivo.size > 25 * 1024 * 1024) throw new Error('La foto pesa más de 25 MB.');
  const bmp = await createImageBitmap(archivo);
  const L = 1200, c = document.createElement('canvas'); c.width = c.height = L;
  const x = c.getContext('2d');
  x.fillStyle = '#f8f8f8'; x.fillRect(0, 0, L, L);
  const s = modo === 'completa' ? Math.min(L / bmp.width, L / bmp.height) : Math.max(L / bmp.width, L / bmp.height);
  const w = bmp.width * s, h = bmp.height * s;
  x.imageSmoothingQuality = 'high';
  x.drawImage(bmp, (L - w) / 2, (L - h) / 2, w, h);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/webp', 0.85));
  const ruta = `productos/${slugify(slug)}-${Date.now().toString(36)}.webp`;
  const { error } = await sb.storage.from('fotos').upload(ruta, blob, { contentType: 'image/webp', cacheControl: '31536000', upsert: false });
  if (error) throw error;
  return sb.storage.from('fotos').getPublicUrl(ruta).data.publicUrl;
}
/** Borra del depósito las fotos subidas desde el panel que ya no se usan (las de la demo no se tocan). */
export async function borrarFotos(urls) {
  const rutas = urls.map((u) => (String(u).split('/storage/v1/object/public/fotos/')[1] || '')).filter(Boolean);
  if (rutas.length) await sb.storage.from('fotos').remove(rutas);
}
