// Kaiser 3D · datos de la DEMO. Precios, medidas y tiempos son de ejemplo: se confirman con Nacho.
const MARCA = {
  nombre: "Kaiser 3D",
  whatsapp: "5491100000000",            // PROVISORIO: va el WhatsApp de Nacho
  mail: "hola@kaiser3d.com.ar",         // PROVISORIO
  instagram: "kaiser3d.impresiones",    // PROVISORIO: confirmar usuario
  tiktok: "",
  mercadolibre: "https://www.mercadolibre.com.ar",   // PROVISORIO: va el link de la tienda de Nacho en Mercado Libre
};

// Categorías del catálogo (un producto puede estar en varias)
const CATEGORIAS = [
  { id: "navidad", nombre: "Navidad" },
  { id: "anime", nombre: "Anime y personajes" },
  { id: "gamer", nombre: "Gamer" },
  { id: "llaveros", nombre: "Llaveros" },
  { id: "servilleteros", nombre: "Servilleteros" },
  { id: "criaturas", nombre: "Criaturas y fantasía" },
  { id: "rol", nombre: "Miniaturas de rol" },
  { id: "articulados", nombre: "Articulados" },
  { id: "deco", nombre: "Deco y regalos" },
];
const TAMANOS = [
  { id: "chico", nombre: "Chico (hasta 8 cm)", corto: "Chico ≤ 8 cm" },
  { id: "mediano", nombre: "Mediano (8 a 15 cm)", corto: "Mediano 8–15" },
  { id: "grande", nombre: "Grande (más de 15 cm)", corto: "Grande +15 cm" },
];

const F = (n) => "fotos/" + n + ".webp";
// stock: "listo" = ya impreso, sale en el día · "pedido" = se imprime cuando lo pedís
const PRODUCTOS = [
  { id: "dragon-silk", nombre: "Dragón Silk sobre roca", cat: ["criaturas", "deco"], tam: "grande", cm: "24 cm", stock: "listo",
    fotos: ["dragon-1", "dragon-2", "dragon-3", "dragon-4"], material: "PLA Silk azul metalizado", tiempo: "18 horas",
    desc: "Dragón con alas abiertas sobre una roca, con brillo metalizado. La pieza estrella para un escritorio o una biblioteca.",
    tamanos: [["18 cm", 26000], ["24 cm", 38000], ["32 cm", 56000]] },
  { id: "adorno-grinch", nombre: "Adorno Grinch con gorro", cat: ["navidad", "anime", "deco"], tam: "mediano", cm: "9 cm", stock: "listo",
    fotos: ["adorno-grinch-1", "adorno-grinch-2", "adorno-grinch-3"], material: "PLA multicolor", tiempo: "6 horas",
    desc: "Bola para colgar del arbolito con la cara del Grinch y su gorro navideño. Trae el gancho impreso.",
    tamanos: [["7 cm", 7500], ["9 cm", 9500], ["12 cm", 13500]] },
  { id: "trio-dormilones", nombre: "Trío dormilones navideños", cat: ["navidad", "articulados", "deco"], tam: "chico", cm: "8 cm c/u", stock: "listo",
    fotos: ["trio-dormilones-1", "trio-dormilones-2"], material: "PLA multicolor", tiempo: "9 horas el trío",
    desc: "Grinch, Papá Noel y el reno, acostados y articulados. Se mueven, se ponen sobre el monitor o la mesa navideña.",
    tamanos: [["Trío", 19500], ["Trío + 1 de regalo", 25000]] },
  { id: "grinch-dormilon", nombre: "Grinch dormilón articulado", cat: ["navidad", "articulados", "anime"], tam: "chico", cm: "8 cm", stock: "listo",
    fotos: ["grinch-dormilon-1", "grinch-dormilon-2"], material: "PLA multicolor", tiempo: "3 horas",
    desc: "El Grinch tirado panza abajo, con el cuerpo articulado. Ideal para regalito de fin de año.",
    tamanos: [["8 cm", 7000], ["12 cm", 10500]] },
  { id: "noel-dormilon", nombre: "Papá Noel dormilón articulado", cat: ["navidad", "articulados"], tam: "chico", cm: "8 cm", stock: "listo",
    fotos: ["noel-dormilon-1", "noel-dormilon-2"], material: "PLA multicolor", tiempo: "3 horas",
    desc: "Papá Noel acostado y articulado, con su gorro y barba. Para el arbolito o el escritorio.",
    tamanos: [["8 cm", 7000], ["12 cm", 10500]] },
  { id: "reno-dormilon", nombre: "Reno dormilón articulado", cat: ["navidad", "articulados"], tam: "chico", cm: "8 cm", stock: "listo",
    fotos: ["reno-dormilon-1", "reno-dormilon-2"], material: "PLA multicolor", tiempo: "3 horas",
    desc: "El reno de nariz roja, acostado y articulado.",
    tamanos: [["8 cm", 7000], ["12 cm", 10500]] },
  { id: "servilletero-arbol", nombre: "Servilletero arbolito", cat: ["servilleteros", "navidad", "deco"], tam: "mediano", cm: "15 cm", stock: "listo",
    fotos: ["servilletero-arbol-1", "servilletero-arbol-2"], material: "PLA negro o verde", tiempo: "4 horas",
    desc: "Servilletero calado con forma de árbol de Navidad. Para la mesa de las fiestas.",
    tamanos: [["Simple", 8500], ["Juego x2", 15500]],
    colores: [{ nombre: "Negro", hex: "#1b1b1b", fotos: ["servilletero-arbol-1"] }, { nombre: "Verde", hex: "#1f7a3a", fotos: ["servilletero-arbol-2"] }] },
  { id: "servilletero-noel", nombre: "Servilletero Papá Noel", cat: ["servilleteros", "navidad", "deco"], tam: "mediano", cm: "15 cm", stock: "listo",
    fotos: ["servilletero-noel"], material: "PLA rojo", tiempo: "4 horas",
    desc: "Servilletero con la cara de Papá Noel en línea roja.",
    tamanos: [["Simple", 8500], ["Juego x2", 15500]] },
  { id: "servilletero-grinch", nombre: "Servilletero Grinch", cat: ["servilleteros", "navidad", "anime", "deco"], tam: "mediano", cm: "15 cm", stock: "pedido",
    fotos: ["servilletero-grinch"], material: "PLA verde", tiempo: "4 horas",
    desc: "Servilletero con el Grinch dibujado en línea verde.",
    tamanos: [["Simple", 8500], ["Juego x2", 15500]] },
  { id: "servilletero-jengibre", nombre: "Servilletero galletita de jengibre", cat: ["servilleteros", "navidad", "deco"], tam: "mediano", cm: "15 cm", stock: "pedido",
    fotos: ["servilletero-jengibre"], material: "PLA marrón y blanco", tiempo: "5 horas",
    desc: "El hombrecito de jengibre sosteniendo las servilletas.",
    tamanos: [["Simple", 9500], ["Juego x2", 17000]] },
  { id: "llaveros-kitty", nombre: "Llaveros Kitty navideña", cat: ["llaveros", "anime", "navidad"], tam: "chico", cm: "5 cm", stock: "listo",
    fotos: ["llaveros-kitty"], material: "PLA multicolor", tiempo: "40 minutos c/u",
    desc: "Llaveros de la gatita con vestido navideño. Para regalar o para el arbolito.",
    tamanos: [["1 unidad", 3500], ["Pack x5", 15000], ["Pack x10", 27000]] },
  { id: "llaveros-dbz", nombre: "Llaveros Dragon Ball navideños", cat: ["llaveros", "anime", "navidad"], tam: "chico", cm: "5 cm", stock: "listo",
    fotos: ["llaveros-dbz"], material: "PLA multicolor", tiempo: "40 minutos c/u",
    desc: "Los personajes y las esferas del dragón con gorrito navideño. También como imanes o adornos.",
    tamanos: [["1 unidad", 3500], ["Pack x7 esferas", 21000], ["Colección completa", 38000]] },
  { id: "pikachu-navidad", nombre: "Pikachu navideño", cat: ["anime", "gamer", "navidad"], tam: "mediano", cm: "12 cm", stock: "pedido",
    fotos: ["pikachu-navidad"], material: "PLA multicolor", tiempo: "8 horas",
    desc: "El amarillo más famoso con gorro y capa de Papá Noel.",
    tamanos: [["12 cm", 14000], ["18 cm", 22000]] },
  { id: "control-arcade", nombre: "Control arcade (hitbox)", cat: ["gamer"], tam: "grande", cm: "30 cm", stock: "pedido",
    fotos: ["control-arcade"], material: "PETG + botones arcade", tiempo: "A coordinar",
    desc: "Carcasa para control tipo hitbox, para juegos de pelea. Se arma con botones arcade y placa.",
    tamanos: [["Solo carcasa", 0], ["Armado completo", 0]] },
  { id: "ventanita", nombre: "Mascota de marca (a medida)", cat: ["deco", "gamer"], tam: "mediano", cm: "14 cm", stock: "pedido",
    fotos: ["ventanita"], material: "PLA multicolor", tiempo: "Según el diseño",
    desc: "Llevamos la mascota o el logo de tu marca a una figura 3D. Este es un ejemplo hecho a pedido.",
    tamanos: [["14 cm", 0]] },
  { id: "lobo-hielo", nombre: "Lobo de hielo y manada", cat: ["criaturas", "rol"], tam: "mediano", cm: "10 cm", stock: "listo",
    fotos: ["lobo-hielo-1", "lobo-hielo-2"], material: "PLA Silk celeste", tiempo: "6 horas",
    desc: "Bestia de hielo con pelaje en punta, con dos lobos chicos para la mesa de rol.",
    tamanos: [["Lobo grande", 9500], ["Lobo + 2 crías", 14500]] },
  { id: "ghouls", nombre: "Ghouls (par)", cat: ["rol", "criaturas"], tam: "chico", cm: "6 cm", stock: "listo",
    fotos: ["ghouls-1", "ghouls-2"], material: "PLA violeta", tiempo: "4 horas el par",
    desc: "Dos ghouls con base para Dungeons & Dragons o wargames. Escala 32 mm.",
    tamanos: [["Par", 7000], ["Pack x6", 18500]] },
  { id: "zombie", nombre: "Zombie gigante", cat: ["rol", "criaturas"], tam: "mediano", cm: "11 cm", stock: "listo",
    fotos: ["zombie-1", "zombie-2"], material: "PLA azul", tiempo: "5 horas",
    desc: "Zombie flaco y alto con base redonda, para tu partida de rol.",
    tamanos: [["11 cm", 6500], ["15 cm", 9500]] },
  { id: "herrero", nombre: "Diorama del herrero", cat: ["rol", "deco"], tam: "mediano", cm: "10 cm", stock: "pedido",
    fotos: ["herrero-1", "herrero-2"], material: "PLA beige", tiempo: "7 horas",
    desc: "Herrero trabajando en el yunque, con su horno y barriles. Con mucho detalle en el horno, los barriles y las herramientas.",
    tamanos: [["10 cm", 12000], ["15 cm", 18500]] },
  { id: "papa-noel", nombre: "Papá Noel saludando", cat: ["navidad", "deco"], tam: "grande", cm: "20 cm", stock: "pedido",
    fotos: ["papa-noel"], material: "PLA multicolor", tiempo: "14 horas",
    desc: "Figura de Papá Noel saludando, impresa en varios colores. Para el centro de la mesa o una vidriera.",
    tamanos: [["20 cm", 32000], ["30 cm", 52000]] },
  { id: "gnomo", nombre: "Gnomo navideño", cat: ["navidad", "deco"], tam: "mediano", cm: "10 cm", stock: "listo",
    fotos: ["gnomo"], material: "PLA multicolor", tiempo: "5 horas",
    desc: "Gnomo con gorro rojo y barba tejida. Recién salido de la impresora.",
    tamanos: [["10 cm", 8500], ["15 cm", 13000]] },
  { id: "muneco-nieve", nombre: "Muñeco de nieve con galera", cat: ["navidad", "deco"], tam: "mediano", cm: "10 cm", stock: "listo",
    fotos: ["muneco-nieve"], material: "PLA multicolor", tiempo: "5 horas",
    desc: "Muñeco de nieve con galera y bufanda.",
    tamanos: [["10 cm", 8500], ["15 cm", 13000]] },
  { id: "osito-polar", nombre: "Osito polar con gorro", cat: ["navidad", "deco"], tam: "mediano", cm: "10 cm", stock: "pedido",
    fotos: ["osito-polar"], material: "PLA blanco y rojo", tiempo: "5 horas",
    desc: "Osito blanco con textura tejida y gorro navideño.",
    tamanos: [["10 cm", 9000], ["15 cm", 13500]] },
  { id: "gorro-espiral", nombre: "Gorro navideño espiral", cat: ["navidad", "deco"], tam: "chico", cm: "7 cm", stock: "listo",
    fotos: ["gorro-espiral"], material: "PLA rojo y blanco", tiempo: "2 horas",
    desc: "Gorro de Papá Noel impreso en espiral, para colgar o decorar.",
    tamanos: [["7 cm", 4500], ["Pack x4", 15000]] },
].map((p) => ({ ...p, fotos: p.fotos.map(F), colores: (p.colores || []).map((c) => ({ ...c, fotos: c.fotos.map(F) })) }));

// Destacados de la home (carrusel)
const DESTACADOS = ["dragon-silk", "adorno-grinch", "trio-dormilones", "servilletero-arbol", "llaveros-kitty", "herrero"];

// Cotizador "a medida": precio estimado por altura (PLA). Resina +25 %.
const TABLA_ALTURA = [[5, 7000], [10, 14000], [15, 22000], [20, 32000], [30, 55000], [40, 85000]];
function estimar(altura, material, pintado) {
  let p = TABLA_ALTURA[TABLA_ALTURA.length - 1][1];
  for (let i = 1; i < TABLA_ALTURA.length; i++) {
    const [h0, p0] = TABLA_ALTURA[i - 1], [h1, p1] = TABLA_ALTURA[i];
    if (altura <= h1) { p = p0 + (p1 - p0) * (altura - h0) / (h1 - h0); break; }
  }
  if (material === "resina") p *= 1.25;
  if (pintado) p *= 1.4;
  return Math.round(p / 500) * 500;
}
const pesos = (n) => "$" + n.toLocaleString("es-AR");

// ---------- Datos en el formato del panel (grupos de filtros + productos). Si la base online no responde, se usan estos.
function datosLocales() {
  const grupos = [
    { id: "g-cat", nombre: "Categoría", opciones: CATEGORIAS.map((c) => ({ id: "cat-" + c.id, nombre: c.nombre, slug: c.id })) },
    { id: "g-tam", nombre: "Tamaño", opciones: TAMANOS.map((t) => ({ id: "tam-" + t.id, nombre: t.corto || t.nombre, slug: t.id })) },
  ];
  const productos = PRODUCTOS.map((p) => ({
    id: p.id, nombre: p.nombre, desc: p.desc, material: p.material, tiempo: p.tiempo, cm: p.cm, fotos: p.fotos, tamanos: p.tamanos,
    stock: p.stock, ops: [...p.cat.map((c) => "cat-" + c), "tam-" + p.tam], colores: p.colores,
  }));
  const destacados = DESTACADOS.map((id) => productos.find((p) => p.id === id)).filter(Boolean);
  return { grupos, productos, destacados, zonas: ZONAS, online: false,
    config: { pago_online: false, envio_acordar: true, retiro_texto: "Retiro sin cargo en Tigre (coordinamos día y horario).", mercadolibre: MARCA.mercadolibre } };
}

// Zonas de envío por código postal (iguales a sql/04_tienda.sql; con la base online se editan en el panel).
const ZONAS = [
  { nombre: "Zona Norte cercana", detalle: "Tigre, San Fernando, San Isidro, Vicente López, Escobar, Pilar, Malvinas, San Miguel, J. C. Paz", desde: 1600, hasta: 1669, precio: 4500, demora: "En el día o 24 h" },
  { nombre: "CABA", detalle: "Capital Federal", desde: 1000, hasta: 1499, precio: 7000, demora: "24 a 48 h" },
  { nombre: "GBA Oeste", detalle: "San Martín, 3 de Febrero, Hurlingham, Morón, Ituzaingó, Merlo, Moreno, La Matanza", desde: 1670, hasta: 1799, precio: 8000, demora: "24 a 48 h" },
  { nombre: "GBA Sur", detalle: "Avellaneda, Lanús, Lomas, Quilmes, Berazategui, Varela, Alte. Brown, Echeverría, Ezeiza", desde: 1800, hasta: 1899, precio: 9000, demora: "24 a 48 h" },
  { nombre: "La Plata y alrededores", detalle: "La Plata, Berisso, Ensenada", desde: 1900, hasta: 1999, precio: 11000, demora: "48 a 72 h" },
  { nombre: "Interior de Buenos Aires (norte)", detalle: "Por Correo Argentino", desde: 2700, hasta: 2999, precio: 9500, demora: "3 a 6 días hábiles" },
  { nombre: "Interior de Buenos Aires (centro y oeste)", detalle: "Por Correo Argentino", desde: 6000, hasta: 6299, precio: 9500, demora: "3 a 6 días hábiles" },
  { nombre: "Interior de Buenos Aires (oeste)", detalle: "Por Correo Argentino", desde: 6400, hasta: 6799, precio: 9500, demora: "3 a 6 días hábiles" },
  { nombre: "Interior de Buenos Aires (centro y costa)", detalle: "Por Correo Argentino", desde: 7000, hasta: 7699, precio: 10500, demora: "3 a 6 días hábiles" },
  { nombre: "Interior de Buenos Aires (sur)", detalle: "Por Correo Argentino", desde: 8000, hasta: 8199, precio: 11500, demora: "4 a 7 días hábiles" },
];
