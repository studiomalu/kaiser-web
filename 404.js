// Cuenta regresiva de arcade (9 → 0). No redirige sola: el usuario elige.
{
  const n = document.getElementById("go-cuenta");
  let c = 9;
  const t = setInterval(() => { c -= 1; n.textContent = c; if (c <= 0) { clearInterval(t); n.textContent = "0 · ¡insert coin!"; } }, 1000);
}
