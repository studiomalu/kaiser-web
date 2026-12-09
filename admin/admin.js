// Panel Kaiser 3D: login con contraseña + código del celular (2 pasos) y menú de pestañas.
// Cada pestaña es un módulo en tabs/<id>.js con `export async function render(el)`.
import { sb, aviso, llegada } from './comun.js';
import { dosPasos, vigilarInactividad } from './seguridad.js';

const PESTANAS = [['resumen', '📊', 'Resumen'], ['pedidos', '🧾', 'Pedidos'], ['productos', '🏷️', 'Productos'], ['stock', '📦', 'Stock'],
  ['filtros', '🧩', 'Filtros'], ['destacados', '⭐', 'Destacados'], ['envios', '🚚', 'Envíos'], ['config', '⚙️', 'Configuración']];
const $ = (id) => document.getElementById(id);

async function mostrar() {
  if (!sb) { $('v-sin-config').hidden = false; return; }
  const { data: { session } } = await sb.auth.getSession();
  // La base rechaza cualquier cambio sin el código de 6 números (aal2): el panel ni se muestra antes.
  let ok = !!session && await dosPasos(sb);
  if (ok && llegada && !claveLista) { $('v-login').hidden = true; $('v-clave').hidden = false; return; }   // primera vez o recuperación
  $('v-clave').hidden = true;
  $('v-login').hidden = ok;
  $('v-app').hidden = !ok;
  if (ok) { vigilarInactividad(sb, 30, () => { location.hash = ''; mostrar(); }); ir(); }
}

async function ir() {
  const id = location.hash.slice(1);
  const tab = PESTANAS.find((p) => p[0] === id) ? id : 'resumen';
  $('nav').innerHTML = PESTANAS.map(([k, i, t]) => `<a href="#${k}" class="${k === tab ? 'activo' : ''}"><span aria-hidden="true">${i}</span>${t}</a>`).join('');
  $('menu').classList.remove('abierto');
  const vista = $('vista').cloneNode(false);          // contenedor limpio: no arrastra manejadores de otra pestaña
  $('vista').replaceWith(vista);
  vista.innerHTML = '<p class="cargando">Cargando…</p>';
  try {
    const m = await import(`./tabs/${tab}.js`);
    await m.render(vista);
  } catch (e) {
    console.error(e);
    vista.innerHTML = '<div class="caja"><p class="error">No se pudo cargar esta sección.</p><p class="muted">Probá recargar la página. Si sigue, avisale a Matías.</p></div>';
  }
}

window.addEventListener('hashchange', ir);
$('b-menu').onclick = () => $('menu').classList.toggle('abierto');
$('b-salir').onclick = async () => { await sb.auth.signOut(); location.hash = ''; mostrar(); };

// Elegir contraseña (después de validar el código del celular)
let claveLista = false;
$('f-clave').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, err = $('err-clave');
  if (f.clave1.value.length < 10) { err.textContent = 'Usá al menos 10 caracteres.'; err.hidden = false; return; }
  if (f.clave1.value !== f.clave2.value) { err.textContent = 'Las dos contraseñas no coinciden.'; err.hidden = false; return; }
  const b = f.querySelector('button'); b.disabled = true;
  const { error } = await sb.auth.updateUser({ password: f.clave1.value });
  b.disabled = false;
  if (error) { err.textContent = 'No se pudo guardar. Probá con otra contraseña más larga.'; err.hidden = false; return; }
  f.reset(); err.hidden = true; claveLista = true; aviso('Contraseña guardada ✓'); mostrar();
});

// Olvidé mi contraseña: manda un mail con un link para elegir una nueva
$('b-olvide').onclick = async () => {
  const email = $('f-login').email.value.trim();
  if (!email) { $('err-login').textContent = 'Escribí tu email y tocá de nuevo "Olvidé mi contraseña".'; $('err-login').hidden = false; return; }
  await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
  $('err-login').hidden = true;
  aviso('Si ese email tiene acceso, te llegó un mail para elegir una contraseña nueva.');
};

let intentos = 0;
$('f-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, b = f.querySelector('button');
  if (intentos >= 5) { $('err-login').textContent = 'Demasiados intentos. Esperá un minuto.'; $('err-login').hidden = false; return; }
  b.disabled = true;
  const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.clave.value });
  b.disabled = false;
  if (error) {
    intentos++; if (intentos >= 5) setTimeout(() => { intentos = 0; }, 60000);
    $('err-login').textContent = 'Email o contraseña incorrectos.'; $('err-login').hidden = false; return;
  }
  f.clave.value = '';
  $('err-login').hidden = true;
  aviso('¡Hola!');
  mostrar();
});

mostrar();
