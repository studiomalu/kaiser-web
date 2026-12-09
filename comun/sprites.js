// Pixel art PROPIO de la demo (no personajes con licencia). Se reemplaza por fotos reales de las piezas.
const SVG = "http://www.w3.org/2000/svg";

const SPRITES = {
  // elfo guerrero propio (generado con elfo_rudo.py: capas + sombra + contorno)
  elfo: { pal: {"B": "#8a5a2b", "Q": "#efe6d2", "K": "#24502c", "k": "#1b3f22", "q": "#6b4423", "u": "#b5651d", "U": "#c0c8dc", "j": "#eef3fb", "J": "#a9b4d6", "W": "#ffffff", "R": "#e63946", "P": "#6b4a2f", "p": "#563b25", "O": "#4a2e1a", "o": "#7a5236", "G": "#4a8a3a", "g": "#356b2c", "L": "#7a4a24", "Y": "#ffc93c", "V": "#5c9e48", "S": "#ffdcbc", "s": "#f0bf98", "e": "#e0a582", "H": "#7a4a24", "h": "#5a3418", "Z": "#9c6534", "F": "#7a2e2e", "C": "#e3a08f", "l": "#9c6534", "E": "#1d1b3a", "I": "#3fae5c", "D": "#1d4d2c", "X": "#ff9eb0", "M": "#c2416f", "N": "#1d1b3a"}, px: ["..................................NjjjJJN.......", "..................................NjjjJJN.......", "..................................NjjjJJN.......", "....................NNNNNNNN......NjjjJJN.......", "..................NNHHHHHHHHNN....NjjjJJN.......", ".................NZZZZHHHHHHhhN...NjjjJJN.......", "................NZZHHHHHHHHHhhhN..NjjjJJN.......", "...............NHHHHHHHHHHHHhhhhN.NjjjJJN.......", ".....N........NHHHHHHHHHHHHHhhhhhNNjjjJJN.N.....", "....NSNN.....NHHHHHHHHHHHHHHhhhhhhNjjjJJNNsN....", ".....NSSNN...NHHHHHHHHHHHHHHhhhhhhNjjjJJssN.....", "......NSSeNN.NHHHHHHHHHHHHHHhhhhhhNjjjessN......", ".......NSSeSNNHHHHHHZZZHHHhhhhhhhhhjsessN.......", "........NSSeSSHHHHHHHZZHHHHhhhhhhhhsessJN.......", ".........NSSeSHHHSHHSZSSHHShsshhhhsessJJN.......", "..........NSeeHHHSHSSZSSHSShsshhhheesjJJNNNN....", "...........NSeHHHEHSSSSSHSSsssEEhhesYYYYYYYYN...", "............NSHHHEEEESSSSSSEEEEEhhsYYYYYYYYYN...", ".............NHHSSEEEESSSSEEEEsshhNNLLLNNNNN....", ".............NHHSSWDDESSSSEWDDsshhSSSSSSSN......", ".............NHHSSIDDSSSSSSIDCsshhSSSSSSSN......", ".............NHHNSIDDSSSSSSIDCCNhhSssssssN......", ".............NHHNSSSSSSSSSSsssCNhhSSLLLSN.......", "..............NN.NssssFsssssssN.NNggLLLN........", "................NNNVssFFFFFsKNNNNggggNN.........", "..............NNVVVVVVsssssKKKKKNgggN...........", ".............NKVVVVVVVsssssKKKKKKgggN...........", "............NNLLLLVVVVVVVVKKKKKKKKgN............", "...........NLllllllLVVVVVVKKKKKKKgN.............", "........NNNNllllllllVVVVVVKKKKKKkkN.............", ".......NUUUULllllllLVVVVVVKKKgkkkkN.............", "......NUUuuuLLLLLLLLGGGgggggggkkkkkN............", ".....NUUuuuuuuLLLLGGGGGggggggggkkkkN............", "....NUUuuuuuuuuUUGGGGGGggggggggkkkkN............", "....NUuuuuuuuuuuUGGGGGGggggggggkkkkN............", "....NUuuuYYYYuuuUGGGGGGggggggggkkkkN............", "....NUuuuYYYYuuuUGGGGGGggggggggkkkkN............", "....NUuuuYYYYuuuUGGGGGGGGggggggkkkkN............", "....NUuuuYYYYuuuUGGGGGGGGggggggkkkkN............", "....NUuuuuuuuuuuUGLLLLLYYYLLLLLLkkkN............", "....NUUuuuuuuuuUUGLLLLLYLYLLLLLLkkkN............", ".....NUUuuuuuuUUGGGGGGGYYYggggggkkkN............", "......NUUuuuuUUKGGGGGGGGGGggggggkkkkN...........", ".......NUUUUUUKKGGGGGGGGGGggggggkkkkN...........", "........NNNNKKKKGGGGGGGGGGggggggkkkkN...........", "...........NKKKggggggggggggggggggkkkN...........", "...........NKKKggggggggggggggggggkkkN...........", "...........NKKKggggggggggggggggggkkkN...........", "...........NKKKKKKKPPPpKKPPPpkkkkkkkN...........", "...........NKKKKKKKPPPpKKPPPpkkkkkkkN...........", "...........NKKKKKKKPPPpKKPPPpkkkkkkkN...........", "...........NKKKKKKKPPPpKKPPPpkkkkkkkN...........", "..........NKKKKKKKKPPPpKKPPPpkkkkkkkkN..........", "..........NKKKKKKKoooooKKoooookkkkkkkN..........", "..........NKKKKKKKoooooKKoooookkkkkkkN..........", "..........NKKKKKKKOOOOOKKOOOOOkkkkkkkN..........", "..........NKKKKKKKOOOOOKKOOOOOkkkkkkkN..........", "...........NNNNNNNOOOOONNOOOOONNNNNNN...........", ".................NOOOOONNOOOOON.................", "................NOOOOOONNOOOOOON................", "................NOOOOOONNOOOOOON................", ".................NNNNNN..NNNNNN................."] },
  // Ent: "Tiny RPG - Forest" de ansimuz (Luis Zuno), OpenGameArt, licencia CC0 (dominio público)
  ent: { pal: {"a": "#b15c51", "b": "#622547", "c": "#873251", "d": "#451234", "e": "#3c1e2b", "f": "#79390a", "g": "#be8420", "h": "#915816", "i": "#522d4b", "j": "#ffa939", "k": "#bf0000", "l": "#e93100"}, px: ["abbb....................", ".cbbb.........cc....cc..", "..ccc..........ccc.cc...", "...ddd.......ddcccedb...", "...bddff......ddceffddd.", "..bbbdffffgggggfeefdbbb.", "..cbb.eefghihhigfee..cc.", "..cc...eghiihiiighe...c.", "..c....egiiiieieghe.....", ".......egiieieeejee..bb.", ".......ehgeeeeejhee.bbb.", ".......ehhgggjjhfehfeb..", ".......ehhhhhhhhfefebccc", ".......ehklehelkfee.bcc.", "....iffeheklelkefeii.bb.", "...ihiiefeeeeeeefehhi...", "...ihfiefeebbbeefefffi..", "..effeeeebacbcabeeeeffe.", "..eeee.eeccbebccfe.eeee.", "...ee..ebcbeiebcbe......", ".......eebefffeebe......", ".......eiefhfhfiee......", ".......efhhhhhhffe......", ".......eiifhfffiie......", "......eeeiififieee......", ".....eiiieeeeeeiiie.....", ".....efhfe....efhfe.....", "......eee......eee......"] },
  hongo: { pal: {"R": "#ff5ea8", "r": "#c2416f", "W": "#fff3f8", "T": "#f3e3c8", "t": "#d8c19c", "N": "#1d1b3a"}, px: ["...NNNNNN...", "..NRRWRRRN..", ".NRWWRRRWRN.", "NRRRRRRRRRrN", "NrRWRRRWRrrN", ".NNNNNNNNNN.", "...NTTttN...", "...NTTttN...", "...NTTttN...", "..NNNNNNNN.."] },
  heroe2: { pal: { o: "#1d1b3a", h: "#6b3e1f", H: "#8f5a2f", s: "#ffd9b8", S: "#e8b48f", e: "#1d1b3a", w: "#ffffff", t: "#3d6bff", T: "#2a4bc4", c: "#c1121f", b: "#6b4423", g: "#ffc93c", p: "#efe6d2", k: "#5a3a22", m: "#eef3fb", M: "#a9b4d6", y: "#ffc93c", r: "#b5651d", R: "#c0c8dc", x: "#ffc93c" }, px: [
    "....................m...", "...................mMm..", "...................mMm..", "......oooooo.......mMm..", ".....ohHHHHho......mMm..", "....ohHHHHHHho.....mMm..", "....ohhhhhhhho.....mMm..", "....ohssssssho.....mMm..", "....oswessweso.....mMm..", "....osssssssso.....mMm..", "....osssSSssso.....mMm..", ".....oSSSSSSo....yyyyy..", "...coottttttoo....sys...", "..ccottttttttoo..ss.....", ".RRRR.otttTTtttoss......", "RrrrrRotttTTttto.......", "RrxxrRobbbgbbbbo........", "RrxxrRotttTTttto........", "RrrxrRottttttttto.......", ".RrrR.oTTTTTTTTo........", "..RR..oppo..oppo........", "......oppo..oppo........", "......oppo..oppo........", ".....okkko..okkko.......", ".....ooooo..ooooo......."] },
  cofre: { pal: { o: "#3a2410", Y: "#ffc93c", y: "#c98a12", r: "#9c5a24", g: "#fff3c4", G: "#e0a91a" }, px: [
    "................", "................", "...oooooooooo...", "..oYyyyyyyyyYo..", "..oyrrrrrrrryo..", "..oyrrrrrrrryo..", "..oYYYYgGYYYYo..", "..oyrrrgGrrryo..", "..oyrrrrrrrryo..", "..oyrrrrrrrryo..", "..oYyyyyyyyyYo..", "...oooooooooo...", "................", "................", "................", "................"] },
  heroe: { pal: { W: "#e8eef8", R: "#e63946", H: "#7a4a2a", S: "#ffd9b8", E: "#1d1b3a", K: "#ffc93c", O: "#c0c8dc", D: "#ff9f1c", T: "#3d6bff", L: "#8a5a3b", P: "#e8e0d0", B: "#5a3a22" }, px: [
    "...........W....", "....RRRRR..W....", "...HHHHHHR.W....", "...HSSSSH..W....", "...SESSES.KKK...", "...SSSSSS..S....",
    "..OTTTTTTTTS....", ".ODOTTLTTT......", ".ODDOTTTTT......", ".ODDOLLLLL......", ".ODOTTTTTT......", "..O.TT..TT......",
    "....PP..PP......", "....PP..PP......", "...BBB..BBB.....", "................"] },
  moneda: { pal: { Y: "#ffc93c", y: "#c98a12", W: "#fff3c4" }, px: [
    "................", ".....YYYYYY.....", "....YYWYYYYY....", "...YYWYYYyYYY...", "...YWYYYyYYYY...", "...YWYYYyYYYY...",
    "...YWYYYyYYYY...", "...YWYYYyYYYY...", "...YYYYYyYYYY...", "...YYYYYyYYYY...", "...YYYYYYYYYY...", "....YYYYYYYY....",
    ".....YYYYYY.....", "................", "................", "................"] },
  gema: { pal: { C: "#3df5ff", c: "#1aa8c4", W: "#e8ffff" }, px: [
    "................", "................", "................", ".....CCCCCC.....", "....CWCCCCcC....", "...CWCCCCCCcC...",
    "...cccccccccc...", "....cCCCCCCc....", ".....cCCCCc.....", "......cCCc......", ".......cc.......", "................",
    "................", "................", "................", "................"] },
  pocion: { pal: { B: "#8a5a3b", W: "#e8eef8", P: "#ff5ea8", p: "#ffd1e8" }, px: [
    "................", "................", ".......BB.......", "......WWWW......", ".......WW.......", ".....WWWWWW.....",
    "....WPPPPPPW....", "...WPpPPPPPPW...", "...WPPPPPPPPW...", "...WPPPPPPPPW...", "....WPPPPPPW....", ".....WWWWWW.....",
    "................", "................", "................", "................"] },
  estrella: { pal: { Y: "#ffe066" }, px: [
    "................", "................", ".......Y........", "......YYY.......", "......YYY.......", "..YYYYYYYYYYY...",
    "...YYYYYYYYY....", "....YYYYYYY.....", "....YYYYYYY.....", "...YYYY.YYYY....", "...YYY...YYY....", "..YY.......YY...",
    "................", "................", "................", "................"] },
  mini: { pal: { R: "#e63946", A: "#c0c8dc", D: "#5b6280", W: "#e8eef8", K: "#ffc93c", b: "#4a4e6e", B: "#2b2d42" }, px: [
    "......RR........", ".....AAAA......W", ".....ADDA.....W.", ".....AAAA....W..", "....AAAAAA.KW...", "...AAAAAAAAK....",
    "...A.AAAA.A.....", "...A.AAAA.......", ".....DDDD.......", ".....A..A.......", ".....A..A.......", "....DD..DD......",
    "..bbbbbbbbbb....", ".BBBBBBBBBBBB...", "..BBBBBBBBBB....", "................"] },
  impresora: { pal: { F: "#ff5ea8", G: "#8d99ae", Y: "#ffc93c", C: "#3df5ff", B: "#2b2d42" }, px: [
    "................", ".FFFFFFFFFFFFFF.", ".F............F.", ".FGGGGGYGGGGGGF.", ".F.....Y......F.", ".F............F.",
    ".F....CCCC....F.", ".F...CC..CC...F.", ".F......CC....F.", ".F.....CC.....F.", ".F.....CC.....F.", ".F............F.",
    ".F.....CC.....F.", ".FBBBBBBBBBBBBF.", "FFFFFFFFFFFFFFFF", "................"] },
  figura: { pal: { H: "#ff5ea8", S: "#ffd9b8", E: "#1d1b3a", M: "#c2416f", C: "#3d6bff", P: "#1d1b3a", B: "#ffffff" }, px: [
    "................", "....HHHHHHH.....", "...HHHHHHHHH....", "..HHHHHHHHHHH...", "..HHSSSSSSSHH...", "..HSSESSSESSH...",
    "..HSSESSSESSH...", "...SSSSMSSSS....", "....SSSSSSS.....", "....CCCCCCC.....", "...CCCCCCCCC....", "..SCCCCCCCCCS...",
    "..SCCCCCCCCCS...", "....PPP.PPP.....", "....PPP.PPP.....", "...BBBB.BBBB...."] },
  dragon: { pal: { G: "#2fbf71", W: "#9be7c4", E: "#1d1b3a", R: "#ff6b3d", L: "#c8f7a0" }, px: [
    "................", "..........GG....", ".........GGGG...", "....W...GGEGGG..", "...WWW..GGGGGGR.", "..WWWWW.GGGG....",
    ".WWWWWWGGGGG....", "....GGGGGGGG....", "...GGGGGGGGGG...", "..GGGLLLLGGGGG..", "..GGLLLLLLGG.GG.", "...GGLLLLGG...G.",
    "....GGGGGG....G.", "....GG..GG...GG.", "...GGG..GGG.....", "................"] },
  joystick: { pal: { C: "#2b2d42", D: "#8d99ae", A: "#ff5ea8", R: "#3d6bff", S: "#ffb703" }, px: [
    "................", "................", "................", "..CCCCCCCCCCCC..", ".CCCCCCCCCCCCCC.", ".CCDCCCCCCCCACC.",
    ".CDDDCCCCCCRCAC.", ".CCDCCCCCCCCACC.", ".CCCCCCCCCCCCCC.", "..CCC......CCC..", "................", "...SSSSSSSSSS...",
    "....SSSSSSSS....", "....SS....SS....", "..SSSSSSSSSSSS..", "..SSSSSSSSSSSS.."] },
  corazon: { pal: { R: "#8d99ae", H: "#ff3d6e", W: "#ffd1dc" }, px: [
    "................", ".......RR.......", "......R..R......", ".......RR.......", "...HHH...HHH....", "..HHHHH.HHHHH...",
    "..HWHHHHHHHHH...", "..HHHHHHHHHHH...", "...HHHHHHHHH....", "....HHHHHHH.....", ".....HHHHH......", "......HHH.......",
    ".......H........", "................", "................", "................"] },
  bola: { pal: { K: "#8d99ae", Y: "#ffc93c", R: "#e63946", W: "#ffd6d6" }, px: [
    ".......K........", "......KKK.......", "......YYY.......", "....RRRRRRR.....", "...RRRWRRRRR....", "..RRWWRRRRRRR...",
    "..RRRRRRRRRRR...", "..YYYYYYYYYYY...", "..RRRRRRRRRRR...", "..RRRRRRRRRRR...", "...RRRRRRRRR....", "....RRRRRRR.....",
    "......RRR.......", "................", "................", "................"] },
  arbol: { pal: { Y: "#ffc93c", G: "#2a9d55", R: "#e63946", T: "#8a5a3b", B: "#d9d9e3" }, px: [
    ".......Y........", "......YYY.......", ".......G........", "......GGG.......", ".....GGRGG......", "....GGGGGGG.....",
    ".....GGGGG......", "....GGGGYGG.....", "...GGGGGGGGG....", "....GGRGGGG.....", "...GGGGGGGGG....", "..GGGGGGGYGGG...",
    ".GGGGGGGGGGGGG..", "......TTT.......", "......TTT.......", "....BBBBBBB....."] },
  maceta: { pal: { L: "#2fbf71", O: "#ff9f6b", o: "#ffc4a3" }, px: [
    "................", "......L.L.......", ".....LLLLL......", "....LL.L.LL.....", "...L..LLL..L....", ".......L........",
    ".......L........", "...OOOOOOOOOO...", "...OoOOoOOoOO...", "....OOOoOOOO....", "....OoOOOOoO....", ".....OOOoOO.....",
    ".....OOOOOO.....", "................", "................", "................"] },
  busto: { pal: { S: "#b8c0ff", B: "#7b61ff", P: "#ffc93c" }, px: [
    "................", "......SSSS......", ".....SSSSSS.....", "....SSSSSSSS....", "....SSSSSSSS..P.", "....SSSSSSSS.PPP",
    ".....SSSSSS...P.", "......SSSS......", "...SSSSSSSSSS...", "..SSSSSSSSSSSS..", "..SSSSSSSSSSSS..", "..BBBBBBBBBBBB..",
    "..BBBBBBBBBBBB..", "................", "................", "................"] },
};

SPRITES.arbolito = { pal: { G: "#2a9d55", g: "#3fbf6b", T: "#8a5a3b" }, px: ["......GG......", ".....GggG.....", "....GgggGG....", "...GgggGGGG...", "....GgGGGG....", "...GgggGGGGG..", "..GgggGGGGGGG.", "...GGGGGGGGG..", "..GggGGGGGGGG.", ".GgggGGGGGGGGG", "GGGGGGGGGGGGGG", "......TT......", "......TT......"] };
SPRITES.vida = { pal: SPRITES.corazon.pal, px: ["................", "................", "................", "................"].concat(SPRITES.corazon.px.slice(4)) };

function sprite(nombre, clase = "sprite") {
  const s = SPRITES[nombre];
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", `0 0 ${Math.max(...s.px.map((f) => f.length))} ${s.px.length}`);
  svg.setAttribute("class", clase);
  svg.setAttribute("shape-rendering", "crispEdges");
  svg.setAttribute("aria-hidden", "true");
  s.px.forEach((fila, y) => [...fila].forEach((c, x) => {
    if (c === ".") return;
    const r = document.createElementNS(SVG, "rect");
    r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", 1); r.setAttribute("height", 1);
    r.setAttribute("fill", s.pal[c] || "#000");
    svg.appendChild(r);
  }));
  return svg;
}
