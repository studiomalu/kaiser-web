// Configuración: datos de contacto que usa la web, link de Mercado Libre, retiro y si el pago online está activo.
import { sb, cfg, esc, aviso, ocupado, confirmar } from '../comun.js';

export async function render(el) {
  const { data: c, error } = await sb.from('config').select('*').eq('id', 1).single();
  if (error) throw error;
  el.innerHTML = `<div class="cab-vista"><h1>Configuración</h1></div>
    <div class="caja" id="mp-caja"><h2>Cobrar con Mercado Pago</h2><p class="muted" id="mp-txt">Revisando la conexión…</p>
      <div class="mp-btns"><button class="btn lima grande" type="button" id="mp-conectar" hidden>Conectar Mercado Pago</button>
      <button class="btn rojo" type="button" id="mp-desconectar" hidden>Desconectar</button></div></div>
    <form class="caja" id="f-cfg">
      <div class="grid2"><label>WhatsApp (con 549, sin espacios)<input name="whatsapp" inputmode="tel" maxlength="22" value="${esc(c.whatsapp)}" placeholder="5491155555555"></label>
        <label>Mail de contacto<input name="mail" type="email" maxlength="120" value="${esc(c.mail)}"></label></div>
      <div class="grid2"><label>Usuario de Instagram (sin @)<input name="instagram" maxlength="40" value="${esc(c.instagram)}"></label>
        <label>Link de tu tienda en Mercado Libre<input name="mercadolibre" type="url" maxlength="300" value="${esc(c.mercadolibre)}" placeholder="https://…"></label></div>
      <label>Texto del retiro<input name="retiro_texto" maxlength="160" value="${esc(c.retiro_texto)}"></label>
      <label class="check"><input type="checkbox" name="envio_acordar" ${c.envio_acordar ? 'checked' : ''}> Ofrecer “Lo acordamos con el vendedor”</label>
      <label class="check"><input type="checkbox" name="pago_online" ${c.pago_online ? 'checked' : ''}> Cobrar con Mercado Pago en la web (se prende solo al conectar tu cuenta; destildalo para pausar el cobro online)</label>
      <button class="btn lima grande" type="submit">Guardar</button>
    </form>
    <div class="caja"><h2>Tu cuenta</h2><p class="muted">Para cambiar la contraseña o el celular del código de 2 pasos, pedíselo a Matías (Studio malu).</p></div>`;
  mercadoPago(el);
  el.querySelector('#f-cfg').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const ml = f.mercadolibre.value.trim();
    const tel = f.whatsapp.value.replace(/\D/g, '');
    if (tel && (tel.length < 10 || tel.length > 15)) return aviso('El WhatsApp tiene que tener entre 10 y 15 números (con 549).', 'mal');
    if (ml && !/^https:\/\//.test(ml)) return aviso('El link de Mercado Libre tiene que empezar con https://', 'mal');
    await ocupado(f.querySelector('[type=submit]'), async () => {
      const { error: e2 } = await sb.from('config').update({ whatsapp: f.whatsapp.value.replace(/\D/g, ''), mail: f.mail.value.trim(), instagram: f.instagram.value.trim().replace(/^@/, ''),
        mercadolibre: ml, retiro_texto: f.retiro_texto.value.trim(), envio_acordar: f.envio_acordar.checked, pago_online: f.pago_online.checked }).eq('id', 1);
      if (e2) throw e2;
      aviso('Guardado ✓');
    });
  });
}

// ---------- Mercado Pago: el vendedor conecta SU cuenta (OAuth). Nadie ve ni copia tokens. ----------
const RESULTADO = { ok: ['¡Listo! Tu Mercado Pago quedó conectado y el cobro online está prendido ✓', 'ok'],
  cancelado: ['No se conectó: se canceló en Mercado Pago.', 'mal'], vencido: ['Tardó demasiado. Tocá "Conectar Mercado Pago" de nuevo.', 'mal'],
  error: ['Mercado Pago no aceptó la conexión. Probá de nuevo o avisale a Matías.', 'mal'] };
async function llamar(ruta) {
  const { data: { session } } = await sb.auth.getSession();
  const r = await fetch(`${cfg.url}/functions/v1/tienda/${ruta}`, { method: 'POST',
    headers: { apikey: cfg.anon, authorization: `Bearer ${session?.access_token ?? ''}`, 'content-type': 'application/json' }, body: '{}' });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'No se pudo hablar con el servidor');
  return d;
}
async function mercadoPago(el) {
  const q = new URLSearchParams(location.search), res = q.get('mp');
  if (res && RESULTADO[res]) { aviso(...RESULTADO[res]); history.replaceState(null, '', location.pathname + location.hash); }
  const txt = el.querySelector('#mp-txt'), bCon = el.querySelector('#mp-conectar'), bDes = el.querySelector('#mp-desconectar');
  let e;
  try { e = await llamar('mp-estado'); } catch (err) { txt.textContent = `No se pudo revisar la conexión: ${err.message}`; return; }
  if (!e.listo) { txt.textContent = 'Todavía no está habilitado. Avisale a Matías (Studio malu).'; return; }
  const dia = (t) => new Date(t).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
  if (e.conectado) {
    txt.textContent = `Conectado ✓ (cuenta ${e.cuenta}) desde el ${dia(e.desde)}. La conexión se renueva sola.`;
    bCon.textContent = 'Conectar otra cuenta'; bCon.className = 'btn gris'; bCon.hidden = false; bDes.hidden = false;
  } else {
    txt.textContent = e.manual ? 'Está andando con una clave cargada a mano. Conectá tu cuenta para dejarla de usar.'
      : 'Tocá el botón, entrá a tu Mercado Pago y tocá "Autorizar". Así la web cobra directo a tu cuenta, sin pasar claves a nadie.';
    bCon.hidden = false;
  }
  bCon.onclick = () => ocupado(bCon, async () => { const { url } = await llamar('mp-conectar'); location.href = url; });
  bDes.onclick = async () => {
    if (!(await confirmar('¿Desconectar Mercado Pago? La web deja de cobrar online hasta que lo vuelvas a conectar.', 'Sí, desconectar'))) return;
    await ocupado(bDes, async () => { await llamar('mp-desconectar'); aviso('Mercado Pago desconectado.'); mercadoPago(el); });
  };
}
