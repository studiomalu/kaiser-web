// Catálogo: en celu los filtros se abren con un botón.
{
  const b = document.getElementById("abrir-filtros"), p = document.querySelector(".panel-filtros");
  b?.addEventListener("click", () => { const a = p.classList.toggle("abierto"); b.setAttribute("aria-expanded", String(a)); b.textContent = a ? "Filtros ▴" : "Filtros ▾"; });
}
