// v4 · pulida: el karting recorre el mapa de niveles a medida que bajás; cada nivel se "prende" al llegar.
// Avanza solo con el scroll (si no scrolleás, se queda quieto). Mira hacia donde va.
// Pasa el nivel 3, cruza la línea de llegada y flamea el banderín. Con "reducir movimiento": todo prendido y el karting en la meta.
{
const mapa = document.querySelector("[data-mapa]");
if (mapa) {
  const capi = mapa.querySelector(".mapa-heroe");
  const niveles = [...mapa.querySelectorAll(".nivel")];
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PASO = 22;                      // px de scroll por cuadro de caminata (más = camina más lento)
  let pendiente = false, ultimoY = scrollY, recorrido = 0, frena = 0, ultimaM = -1;
  const cuadro = (n) => capi.style.setProperty("--f", n);
  const medir = () => {
    pendiente = false;
    const r = mapa.getBoundingClientRect(), vh = innerHeight;
    let m = quieto ? 1 : (vh * .85 - r.top) / (r.height + vh * .3);
    m = Math.min(1, Math.max(0, m));
    mapa.style.setProperty("--m", m.toFixed(4));
    // cada nivel se prende cuando el karting pasa por su número (sirve en compu, horizontal, y en celu, vertical)
    const k = capi.getBoundingClientRect(), vertical = innerWidth <= 820;
    niveles.forEach((n) => {
      const c = n.querySelector(".nodo").getBoundingClientRect();
      n.classList.toggle("on", quieto || (vertical ? k.top + k.height / 2 >= c.top : k.left + k.width / 2 >= c.left + c.width / 2 - 4));
    });

    const dy = scrollY - ultimoY; ultimoY = scrollY;
    if (m >= .98) {                                         // llegó: festeja una vez
      cuadro(5); capi.classList.remove("izq"); mapa.classList.remove("anda");
      if (ultimaM < .98) mapa.classList.add("llego");
    } else {
      mapa.classList.remove("llego");
      if (!quieto && m > 0 && dy !== 0) {                 // camina: un cuadro cada PASO px
        capi.classList.toggle("izq", dy < 0);
        recorrido += Math.abs(dy);
        cuadro(Math.floor(recorrido / PASO) % 4);
        mapa.classList.add("anda");
        clearTimeout(frena); frena = setTimeout(() => { mapa.classList.remove("anda"); if (ultimaM < .98) cuadro(4); }, 160);
      } else if (dy === 0) cuadro(4);
    }
    ultimaM = m;
  };
  addEventListener("scroll", () => { if (!pendiente) { pendiente = true; requestAnimationFrame(medir); } }, { passive: true });
  addEventListener("resize", medir); medir();
}
}
