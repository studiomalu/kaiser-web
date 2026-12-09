// Kaiser 3D · lee el catálogo de la base online (Supabase, solo lectura pública). Si no está configurada o tarda,
// la web usa los datos de datos.js. Sin librerías: llamadas directas a la API REST con la clave pública.
async function datosOnline() {
  try {
    const r = await fetch("supabase.json", { cache: "no-store" });
    if (!r.ok) return null;
    const cfg = await r.json();
    if (!cfg.url || !cfg.anon) return null;
    const corte = new AbortController(); const reloj = setTimeout(() => corte.abort(), 6000);
    const pedir = (ruta) => fetch(`${cfg.url}/rest/v1/${ruta}`, { headers: { apikey: cfg.anon }, signal: corte.signal })
      .then((x) => { if (!x.ok) throw new Error(x.status); return x.json(); });
    const [gs, ps, cf, zs] = await Promise.all([
      pedir("grupos?select=id,nombre,orden,opciones(id,nombre,slug,orden)&order=orden,id"),
      pedir("productos?select=*,producto_opciones(opcion_id)&order=orden,id"),
      pedir("config?select=*&id=eq.1"),
      pedir("zonas_envio?select=nombre,detalle,cp_desde,cp_hasta,precio,demora&order=orden,id"),
    ]);
    clearTimeout(reloj);
    const url = (f) => /^https:\/\//.test(f) ? f : f.replace(/^\/+/, "");
    const grupos = gs.map((g) => ({ id: String(g.id), nombre: g.nombre,
      opciones: (g.opciones || []).sort((a, b) => a.orden - b.orden || a.id - b.id).map((o) => ({ id: String(o.id), nombre: o.nombre, slug: o.slug })) }));
    const productos = ps.map((p) => ({
      id: p.slug, nombre: p.nombre, desc: p.descripcion, material: p.material, cm: p.medida,
      fotos: (p.fotos || []).map(url), tamanos: (p.tamanos || []).map((t) => [t.nombre, Number(t.precio) || 0]),
      stock: p.stock > 0 ? "listo" : p.se_imprime_a_pedido ? "pedido" : "agotado",
      ops: (p.producto_opciones || []).map((x) => String(x.opcion_id)), destacado: p.destacado, ordenDest: p.orden_destacado,
      colores: (p.colores || []).map((c) => ({ nombre: c.nombre, hex: c.hex, fotos: (c.fotos || []).map(url) })),
    }));
    const destacados = productos.filter((p) => p.destacado).sort((a, b) => a.ordenDest - b.ordenDest);
    const config = cf[0] || {};
    if (config.whatsapp) MARCA.whatsapp = config.whatsapp;
    if (config.mail) MARCA.mail = config.mail;
    if (config.instagram) MARCA.instagram = config.instagram;
    MARCA.mercadolibre = config.mercadolibre || "";
    const zonas = zs.map((z) => ({ nombre: z.nombre, detalle: z.detalle, desde: z.cp_desde, hasta: z.cp_hasta, precio: z.precio, demora: z.demora }));
    return { grupos, productos, destacados, config, zonas, online: true, cfg };
  } catch (e) {
    return null;
  }
}
