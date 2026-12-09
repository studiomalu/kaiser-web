// Configuración: datos de contacto que usa la web, link de Mercado Libre, retiro y si el pago online está activo.
import { sb, esc, aviso, ocupado } from '../comun.js';

export async function render(el) {
  const { data: c, error } = await sb.from('config').select('*').eq('id', 1).single();
  if (error) throw error;
  el.innerHTML = `<div class="cab-vista"><h1>Configuración</h1></div>
    <form class="caja" id="f-cfg">
      <div class="grid2"><label>WhatsApp (con 549, sin espacios)<input name="whatsapp" inputmode="tel" maxlength="22" value="${esc(c.whatsapp)}" placeholder="5491155555555"></label>
        <label>Mail de contacto<input name="mail" type="email" maxlength="120" value="${esc(c.mail)}"></label></div>
      <div class="grid2"><label>Usuario de Instagram (sin @)<input name="instagram" maxlength="40" value="${esc(c.instagram)}"></label>
        <label>Link de tu tienda en Mercado Libre<input name="mercadolibre" type="url" maxlength="300" value="${esc(c.mercadolibre)}" placeholder="https://…"></label></div>
      <label>Texto del retiro<input name="retiro_texto" maxlength="160" value="${esc(c.retiro_texto)}"></label>
      <label class="check"><input type="checkbox" name="envio_acordar" ${c.envio_acordar ? 'checked' : ''}> Ofrecer “Lo acordamos con el vendedor”</label>
      <label class="check"><input type="checkbox" name="pago_online" ${c.pago_online ? 'checked' : ''}> Cobrar con Mercado Pago en la web (activar solo cuando Matías conecte tu cuenta)</label>
      <button class="btn lima grande" type="submit">Guardar</button>
    </form>
    <div class="caja"><h2>Tu cuenta</h2><p class="muted">Para cambiar la contraseña o el celular del código de 2 pasos, pedíselo a Matías (Studio malu).</p></div>`;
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
