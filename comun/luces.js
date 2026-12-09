// Guirnalda navideña del header (se quita borrando el <div data-luces>). Respeta "reducir movimiento".
document.querySelectorAll("[data-luces]").forEach((c) => {
  const n = Math.ceil(window.innerWidth / 46) + 2;
  for (let i = 0; i < n; i++) { const s = document.createElement("span"); s.className = "luz"; s.style.setProperty("--i", i % 4); c.appendChild(s); }
});

// Nieve pixel cayendo sobre toda la página (se quita borrando el <div data-nieve>).
document.querySelectorAll("[data-nieve]").forEach((c) => {
  for (let i = 0; i < 46; i++) {
    const s = document.createElement("span"); s.className = "copo";
    s.style.setProperty("--x", Math.random() * 100 + "vw"); s.style.setProperty("--t", 7 + Math.random() * 9 + "s");
    s.style.setProperty("--d", -Math.random() * 16 + "s"); s.style.setProperty("--s", (Math.random() < .3 ? 6 : 4) + "px");
    c.appendChild(s);
  }
});
