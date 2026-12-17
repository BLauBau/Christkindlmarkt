'use strict';
/* Christkindlmarkt – Umfang und Flächeninhalt (Vorklasse FOS/BOS)
   Zwei Dateien: index.html und game.js. Keine externen Ressourcen. */

const TS = 16, MW = 20, MH = 14, WW = MW * TS, WH = MH * TS;
const SAVE_KEY = 'wm-flaechen-v2';

/* ---------- kleine Helfer ---------- */
const $ = id => document.getElementById(id);
const F = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const de = x => String(Number(x.toFixed(2))).replace('.', ',');
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- Skizzen (SVG) ---------- */
const DEFS = '<defs><marker id="ah" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,1 L10,5 L0,9" fill="none" stroke="#555" stroke-width="1.6"/></marker></defs>';
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="Arial" font-size="13">${DEFS}${body}</svg>`;
const SH = 'fill="#ececec" stroke="#000" stroke-width="2.5" stroke-linejoin="round"';
function dim(x1, y1, x2, y2, t, off = 0) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  x1 += nx * off; y1 += ny * off; x2 += nx * off; y2 += ny * off;
  const tw = t.length * 7 + 10, g = Math.abs(ux) * tw + Math.abs(uy) * 18, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return `<line x1="${mx - ux * g / 2}" y1="${my - uy * g / 2}" x2="${x1}" y2="${y1}" stroke="#555" stroke-width="1.3" marker-end="url(#ah)"/>` +
    `<line x1="${mx + ux * g / 2}" y1="${my + uy * g / 2}" x2="${x2}" y2="${y2}" stroke="#555" stroke-width="1.3" marker-end="url(#ah)"/>` +
    `<text x="${mx}" y="${my + 4.5}" text-anchor="middle" fill="#222">${t}</text>`;
}
function ra(x, y, a0, r = 10) {
  const p = a => [x + r * Math.cos(a * Math.PI / 180), y - r * Math.sin(a * Math.PI / 180)];
  const [x1, y1] = p(a0), [x2, y2] = p(a0 + 90);
  const dx = x + r * .45 * Math.cos((a0 + 45) * Math.PI / 180), dy = y - r * .45 * Math.sin((a0 + 45) * Math.PI / 180);
  return `<path d="M${x1},${y1} A${r},${r} 0 0 0 ${x2},${y2}" fill="none" stroke="#000" stroke-width="1"/><circle cx="${dx}" cy="${dy}" r="1.4"/>`;
}
const txt = (x, y, t, a = 'middle', extra = '') => `<text x="${x}" y="${y}" text-anchor="${a}" ${extra}>${t}</text>`;
const dash = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="1.2" stroke-dasharray="5,4"/>`;
const dot = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#888" stroke-width="1" stroke-dasharray="2,3"/>`;

const SK = {
  kranz: svg(230, 190, `<circle cx="115" cy="90" r="72" ${SH}/><circle cx="115" cy="90" r="40" fill="#fff" stroke="#000" stroke-width="1.5" stroke-dasharray="4,4"/>` +
    dim(43, 90, 187, 90, '30 cm') + `<circle cx="115" cy="90" r="2.5"/>` + txt(115, 182, 'Kranz von oben, Durchmesser 30 cm', 'middle', 'font-size="12" fill="#555"')),
  deck: svg(230, 190, `<circle cx="115" cy="90" r="76" ${SH}/>` + dim(39, 90, 191, 90, '40 cm') + `<circle cx="115" cy="90" r="2.5"/>` +
    txt(115, 184, 'Deckchen, Durchmesser 40 cm', 'middle', 'font-size="12" fill="#555"')),
  leb: svg(270, 185, `<rect x="30" y="20" width="180" height="120" ${SH}/>` + ra(30, 140, 0) + ra(210, 140, 90) + ra(210, 20, 180) + ra(30, 20, 270) +
    txt(120, 85, 'Deckel', 'middle', 'fill="#666"') + dim(30, 162, 210, 162, '24 cm') + dim(235, 20, 235, 140, '16 cm')),
  plae: svg(240, 215, `<polygon points="40,180 160,180 100,20" ${SH}/>` + dash(100, 20, 100, 180) + ra(100, 180, 0) +
    txt(92, 125, 'h', 'end', 'font-style="italic"') + txt(140, 96, 's', 'start', 'font-style="italic" font-size="15"') + txt(57, 96, 's', 'end', 'font-style="italic" font-size="15"') +
    dot(100, 20, 210, 20) + dot(160, 180, 210, 180) + dim(200, 20, 200, 180, '8 cm') + dim(40, 202, 160, 202, '6 cm')),
  pfl: svg(290, 175, `<polygon points="30,130 190,130 243,50 83,50" ${SH}/>` + dash(83, 50, 83, 130) + ra(83, 130, 0) +
    txt(90, 98, 'h = 10 cm', 'start') + dim(30, 152, 190, 152, '20 cm') + dim(190, 130, 243, 50, '12 cm', -16)),
  ban: svg(330, 150, `<polygon points="30,115 234,115 200,72 64,72" ${SH}/>` + txt(132, 100, 'GLÜHWEIN', 'middle', 'font-weight="bold" fill="#7a1f1f"') +
    dash(200, 72, 200, 115) + ra(200, 115, 90) + txt(242, 98, 'h = 0,50 m', 'start') + dim(30, 136, 234, 136, '2,40 m') + dim(64, 52, 200, 52, '1,60 m')),
  eis: svg(340, 170, `<path d="M70,40 L270,40 A50,50 0 0 1 270,140 L70,140 A50,50 0 0 1 70,40 Z" fill="#dcecf7" stroke="#000" stroke-width="2.5"/>` +
    dash(70, 40, 70, 140) + dash(270, 40, 270, 140) + dot(70, 40, 70, 12) + dot(270, 40, 270, 12) + dim(70, 18, 270, 18, '20 m') + dim(250, 40, 250, 140, '10 m') +
    txt(170, 96, 'Eisfläche', 'middle', 'fill="#557"')),
  pizza: (() => {
    let b = `<circle cx="115" cy="100" r="80" fill="#f2cf8e" stroke="#000" stroke-width="2.5"/>`;
    b += `<path d="M115,100 L195,100 A80,80 0 0 0 171.57,43.43 Z" fill="#d9a55a" stroke="#000" stroke-width="2"/>`;
    for (let k = 1; k < 8; k++) { const a = k * Math.PI / 4; b += `<line x1="115" y1="100" x2="${115 + 80 * Math.cos(a)}" y2="${100 - 80 * Math.sin(a)}" stroke="#000" stroke-width="1"/>`; }
    b += `<line x1="115" y1="100" x2="35" y2="100" stroke="#000" stroke-width="1"/>`;
    b += `<path d="M139,100 A24,24 0 0 0 131.97,83.03" fill="none" stroke="#000" stroke-width="1"/>` + txt(147, 92, 'α', 'middle', 'font-size="14"');
    b += txt(205, 64, 'b', 'middle', 'font-style="italic" font-size="15"') + `<circle cx="115" cy="100" r="2.5"/>` + txt(115, 205, 'Durchmesser d = 32 cm, 8 gleiche Stücke', 'middle', 'fill="#333"');
    return svg(230, 215, b);
  })(),
  final: svg(310, 145, `<circle cx="60" cy="65" r="48" fill="#f2cf8e" stroke="#000" stroke-width="2.5"/><circle cx="190" cy="65" r="33" fill="#f2cf8e" stroke="#000" stroke-width="2.5"/><circle cx="262" cy="65" r="33" fill="#f2cf8e" stroke="#000" stroke-width="2.5"/>` +
    txt(126, 70, 'oder', 'middle', 'font-weight="bold" font-size="15"') + txt(60, 132, 'd = 32 cm') + txt(226, 132, 'je d = 22 cm'))
};

/* ---------- Inhalte der Stände ---------- */
const FORM = {
  uK: 'u = 2 · π · r', aK: 'A = π · r²', bS: `b = ${F('α', '360°')} · 2 · π · r`, aS: `A<sub>S</sub> = ${F('α', '360°')} · π · r²`
};
const STATIONS = {
  kranz: {
    name: 'Kränze', npc: 'Frau Ertl', role: 'Stand „Kränze und Kerzen“', fig: 'Kreis',
    intro: ['Servus! Ich binde Adventskränze.', 'Jeder Kranz hat einen Durchmesser von 30 cm. Außen herum kommt ein rotes Samtband.'],
    sketch: 'kranz',
    steps: [
      { type: 'mc', q: 'Welche Formel brauchst du für die Länge des Bands?', opts: [
        { t: 'A = π · r²', fb: 'Das ist der Flächeninhalt. Das Band liegt aber nur am Rand.' },
        { t: FORM.uK, ok: true },
        { t: 'u = 2 · r', fb: '2 · r ist der Durchmesser. Das Band geht einmal ganz herum.' }] },
      { type: 'num', q: 'Wie lang muss das Band sein?', val: 94.2478, unit: 'cm', ans: 'u ≈ 94,25 cm',
        traps: [[188.4956, 'Du hast 30 cm als Radius genommen. 30 cm ist der Durchmesser.'], [47.1239, 'Das ist nur der halbe Umfang. Es fehlt der Faktor 2.']],
        hints: ['Der Radius ist die Hälfte des Durchmessers. r = 15 cm', 'u = 2 · π · 15 cm', 'u = 2 · π · 15 cm ≈ 94,25 cm'] },
      { type: 'num', say: 'Unter jeden Kranz lege ich ein rundes Deckchen mit 40 cm Durchmesser.', sketch: 'deck',
        q: 'Wie groß ist die Fläche eines Deckchens?', val: 1256.6371, unit: 'cm²', ans: 'A ≈ 1256,64 cm²',
        traps: [[5026.5482, 'Du hast den Durchmesser eingesetzt. In die Formel gehört der Radius.'], [125.6637, 'Das ist der Umfang. Gefragt ist die Fläche.']],
        hints: ['Flächeninhalt Kreis: A = π · r²', 'r = 20 cm, also A = π · (20 cm)²', 'A = π · (20 cm)² ≈ 1256,64 cm²'] }],
    doneSay: 'Super, danke dir! Dann schneide ich das Band gleich zu.',
    sum: [['Band um den Kranz', 'u ≈ 94,25 cm'], ['Fläche Deckchen', 'A ≈ 1256,64 cm²']]
  },
  leb: {
    name: 'Lebkuchen', npc: 'Herr Brandl', role: 'Stand „Lebkuchen“', fig: 'Rechteck',
    intro: ['Grüß dich! Meine Lebkuchen verkaufe ich in Geschenkschachteln.', 'Der Deckel ist 24 cm lang und 16 cm breit. Er wird mit Geschenkpapier beklebt. Außen herum kommt ein goldenes Band.'],
    sketch: 'leb',
    steps: [
      { type: 'mc', q: 'Was brauchst du für das Geschenkpapier auf dem Deckel?', opts: [
        { t: 'Den Umfang u = 2 · a + 2 · b', fb: 'Der Umfang ist nur der Rand. Das Papier bedeckt die ganze Fläche.' },
        { t: 'Den Flächeninhalt A = a · b', ok: true },
        { t: 'Die Summe a + b', fb: 'a + b ist nur ein halber Umfang. Für eine Fläche multiplizierst du zwei Längen.' }] },
      { type: 'num', q: 'Wie viel Geschenkpapier brauchst du für einen Deckel?', val: 384, unit: 'cm²', ans: 'A = 384 cm²',
        traps: [[80, 'Das ist der Umfang. Gefragt ist die Fläche.'], [40, 'Du hast addiert. Für die Fläche multiplizierst du.']],
        hints: ['A = a · b', 'A = 24 cm · 16 cm', 'A = 24 cm · 16 cm = 384 cm²'] },
      { type: 'num', q: 'Wie lang ist das Band einmal um den Deckel herum?', val: 80, unit: 'cm', ans: 'u = 80 cm',
        traps: [[40, 'Das ist nur ein halber Umfang. Das Band läuft über alle vier Seiten.']],
        hints: ['Das Band läuft über alle vier Seiten.', 'u = 2 · 24 cm + 2 · 16 cm', 'u = 48 cm + 32 cm = 80 cm'] }],
    doneSay: 'Wunderbar, dann kann ich gleich einpacken.',
    sum: [['Geschenkpapier Deckel', 'A = 384 cm²'], ['Band um den Deckel', 'u = 80 cm']]
  },
  plae: {
    name: 'Plätzchen', npc: 'Frau Wagner', role: 'Stand „Plätzchen“', fig: 'Dreieck',
    intro: ['Hallo! Meine Tannenbaum-Plätzchen sind gleichschenklige Dreiecke.', 'Die Grundseite ist 6 cm lang, die Höhe ist 8 cm. Oben drauf kommt grüne Glasur.'],
    sketch: 'plae',
    steps: [
      { type: 'mc', q: 'Mit welcher Formel berechnest du die Fläche eines Plätzchens?', opts: [
        { t: 'A = g · h', fb: 'Das wäre ein Rechteck. Das Dreieck ist genau die Hälfte davon.' },
        { t: `A = ${F('a + c', '2')} · h`, fb: 'Das ist die Formel für das Trapez.' },
        { t: `A = ${F('g · h', '2')}`, ok: true }] },
      { type: 'num', q: 'Wie groß ist die Fläche eines Plätzchens?', val: 24, unit: 'cm²', ans: 'A = 24 cm²',
        traps: [[48, 'Das ist das ganze Rechteck. Teile noch durch 2.']],
        hints: [`A = ${F('g · h', '2')}`, `A = ${F('6 cm · 8 cm', '2')}`, 'A = 48 cm² : 2 = 24 cm²'] },
      { type: 'num', say: 'Am Rand spritze ich einen weißen Zuckerguss. Dafür brauche ich die schrägen Seiten s.',
        q: 'Wie lang ist eine schräge Seite s?', val: 8.5440, unit: 'cm', ans: 's ≈ 8,54 cm',
        traps: [[8, 'Das ist die Höhe. Die schräge Seite ist länger.'], [10, 'Hier zählt nicht die ganze Grundseite. Die Kathete unten ist nur die halbe Grundseite, also 3 cm.']],
        hints: ['Die Höhe teilt das Plätzchen in zwei rechtwinklige Dreiecke.', 'Die Katheten sind 3 cm (halbe Grundseite) und 8 cm. Nutze den Satz des Pythagoras.', 's² = (3 cm)² + (8 cm)² = 73 cm², also s ≈ 8,54 cm'] },
      { type: 'num', q: 'Wie lang ist der Zuckerguss-Rand einmal ganz herum?', val: 23.0880, unit: 'cm', ans: 'u ≈ 23,09 cm',
        traps: [[14.544, 'Es fehlt eine Seite. Zum Rand gehören die Grundseite und zwei schräge Seiten.'], [17.088, 'Die Grundseite gehört auch zum Rand.']],
        hints: ['Der Rand besteht aus der Grundseite und zwei schrägen Seiten.', 'u = 6 cm + 2 · 8,54 cm', 'u ≈ 23,09 cm'] }],
    doneSay: 'Prima! Jetzt weiß ich, wie viel Zuckerguss ich anrühren muss.',
    sum: [['Fläche Plätzchen', 'A = 24 cm²'], ['Schräge Seite', 's ≈ 8,54 cm'], ['Zuckerguss-Rand', 'u ≈ 23,09 cm']]
  },
  pfl: {
    name: 'Pflaster', npc: 'Herr Kraus', role: 'Bauhof der Stadt', fig: 'Parallelogramm',
    intro: ['Servus! Ich bin vom Bauhof.', 'Das Pflaster vor der Bühne haben wir im Sommer neu verlegt. Für den Rest des Platzes bestelle ich jetzt Steine.', 'Die Steine sind Parallelogramme. Die Grundseite ist 20 cm, die schräge Seite 12 cm und die Höhe 10 cm.'],
    sketch: 'pfl',
    steps: [
      { type: 'mc', q: 'Mit welcher Formel berechnest du die Fläche eines Steins?', opts: [
        { t: 'A = a · b  (Grundseite mal schräge Seite)', fb: 'Die schräge Seite ist nicht die Höhe. Die Höhe steht senkrecht auf der Grundseite.' },
        { t: 'A = a · h  (Grundseite mal Höhe)', ok: true },
        { t: `A = ${F('a · h', '2')}`, fb: 'Das wäre ein Dreieck. Ein Parallelogramm besteht aus zwei solchen Dreiecken.' }] },
      { type: 'num', q: 'Wie groß ist die Fläche eines Steins?', val: 200, unit: 'cm²', ans: 'A = 200 cm²',
        traps: [[240, 'Du hast mit der schrägen Seite gerechnet. Nimm die Höhe.'], [100, 'Beim Parallelogramm wird nicht durch 2 geteilt.']],
        hints: ['A = a · h', 'A = 20 cm · 10 cm', 'A = 200 cm²'] },
      { type: 'num', q: 'Wie viele Steine brauchen wir für 1 m² (ohne Fugen)?', val: 50, tol: 0, unit: 'Steine', ans: '50 Steine pro m²',
        hints: ['1 m² = 100 cm · 100 cm = 10 000 cm²', 'Teile 10 000 cm² durch die Fläche eines Steins.', '10 000 cm² : 200 cm² = 50 Steine'] }],
    doneSay: 'Danke! Dann kann ich die Bestellung rausschicken.',
    sum: [['Fläche Pflasterstein', 'A = 200 cm²'], ['Steine pro m²', '50 Stück']]
  },
  glueh: {
    name: 'Glühwein', npc: 'Frau Lindner', role: 'Glühweinhütte', fig: 'Trapez',
    intro: ['Hallo! Für meine Hütte lasse ich zwei neue Banner aus Stoff nähen, eins vorne und eins an der Seite.', 'Jedes Banner ist ein Trapez. Unten ist es 2,40 m breit, oben 1,60 m. Die Höhe ist 0,50 m.'],
    sketch: 'ban',
    steps: [
      { type: 'mc', q: 'Mit welcher Formel berechnest du die Fläche eines Banners?', opts: [
        { t: 'A = a · h', fb: 'Damit tust du so, als wäre das Banner oben auch 2,40 m breit.' },
        { t: `A = ${F('a + c', '2')} · h`, ok: true },
        { t: 'A = a · c · h', fb: 'Drei Längen multipliziert ergeben keine Fläche.' }] },
      { type: 'num', q: 'Wie groß ist die Fläche eines Banners?', val: 1, unit: 'm²', ans: 'A = 1 m²',
        traps: [[1.2, 'Das wäre ein Rechteck mit 2,40 m Breite. Das Banner wird nach oben schmaler.'], [2, 'Das ist die Mittellinie. Multipliziere noch mit der Höhe.']],
        hints: [`A = ${F('a + c', '2')} · h`, `A = ${F('2,40 m + 1,60 m', '2')} · 0,50 m`, 'A = 2,00 m · 0,50 m = 1 m²'] },
      { type: 'num', say: 'Der Stoff kostet 12 € pro m².', q: 'Was kostet der Stoff für beide Banner zusammen?', val: 24, unit: '€', ans: '24 €',
        traps: [[12, 'Das ist der Preis für ein Banner. Ich brauche zwei.']],
        hints: ['Beide Banner zusammen haben 2 · 1 m² = 2 m².', '2 m² · 12 € pro m²', '2 · 12 € = 24 €'] }],
    doneSay: 'Klasse, dann bestelle ich den Stoff gleich.',
    sum: [['Fläche Banner', 'A = 1 m²'], ['Stoff für zwei Banner', '24 €']]
  },
  eis: {
    name: 'Eisbahn', npc: 'Herr Bauer', role: 'Eisbahn', fig: 'Rechteck mit zwei Halbkreisen',
    intro: ['Hey! Ich betreue die Eisbahn.', 'Sie besteht aus einem Rechteck, 20 m lang und 10 m breit. Links und rechts ist je ein Halbkreis angesetzt.'],
    sketch: 'eis',
    steps: [
      { type: 'mc', q: 'Rund um die Bahn steht eine Bande. Welche Teile gehören zur Bande?', opts: [
        { t: 'Alle vier Rechteckseiten und die zwei Halbkreisbögen', fb: 'Die kurzen Rechteckseiten liegen innen. Dort setzen die Halbkreise an. Sie gehören nicht zum Rand.' },
        { t: 'Nur die zwei Halbkreisbögen', fb: 'Die langen Seiten oben und unten gehören auch zum Rand.' },
        { t: 'Die zwei langen Seiten und die zwei Halbkreisbögen', ok: true }] },
      { type: 'num', q: 'Wie lang ist die Bande?', val: 71.4159, unit: 'm', ans: 'u ≈ 71,42 m',
        traps: [[91.4159, 'Die kurzen Seiten gehören nicht zur Bande.'], [102.8319, 'Der Radius ist 5 m, die halbe Breite.'], [55.7080, 'Zwei Halbkreise sind zusammen ein ganzer Kreis.']],
        hints: ['Die zwei Halbkreise ergeben zusammen einen ganzen Kreis. Sein Radius ist die halbe Breite, also 5 m.', 'u = 2 · 20 m + 2 · π · 5 m', 'u = 40 m + 31,42 m ≈ 71,42 m'] },
      { type: 'num', say: 'Für die Eismaschine brauche ich noch die Fläche.', q: 'Wie groß ist die Eisfläche?', val: 278.5398, unit: 'm²', ans: 'A ≈ 278,54 m²',
        traps: [[514.1593, 'Der Radius ist 5 m, nicht 10 m.'], [239.2699, 'Zwei Halbkreise sind zusammen ein ganzer Kreis.']],
        hints: ['Die Fläche besteht aus dem Rechteck und einem ganzen Kreis.', 'A = 20 m · 10 m + π · (5 m)²', 'A = 200 m² + 78,54 m² ≈ 278,54 m²'] }],
    doneSay: 'Top! Dann kann ich die Eismaschine richtig einstellen.',
    sum: [['Bande', 'u ≈ 71,42 m'], ['Eisfläche', 'A ≈ 278,54 m²']]
  },
  pizza: {
    name: 'Pizza', npc: 'Toni', role: 'Holzofen-Pizza', fig: 'Kreissektor und Kreisbogen',
    intro: ['Ciao! Meine Pizza hat einen Durchmesser von 32 cm.', 'Ich schneide sie in 8 gleich große Stücke.'],
    sketch: 'pizza',
    steps: [
      { type: 'num', q: 'Wie groß ist der Winkel α eines Stücks?', val: 45, tol: 0, unit: '°', ans: 'α = 45°',
        hints: ['Ein ganzer Kreis hat 360°.', '360° : 8', 'α = 45°'] },
      { type: 'mc', q: 'Mit welcher Formel berechnest du die Fläche eines Stücks?', opts: [
        { t: FORM.bS, fb: 'Das ist die Bogenlänge, also der Rand.' },
        { t: FORM.aS, ok: true },
        { t: FORM.aK, fb: 'Das ist die ganze Pizza. Du brauchst nur ein Stück.' }] },
      { type: 'num', q: 'Wie groß ist die Fläche eines Stücks?', val: 100.5310, unit: 'cm²', ans: `A<sub>S</sub> ≈ 100,53 cm²`,
        traps: [[804.2477, 'Das ist die ganze Pizza. Ein Stück ist nur ein Achtel davon.'], [402.1239, 'Setze den Radius ein, also r = 16 cm.'], [12.5664, 'Das ist die Bogenlänge. Gefragt ist die Fläche.']],
        hints: ['Der Radius ist r = 16 cm.', `A<sub>S</sub> = ${F('45°', '360°')} · π · (16 cm)²`, `A<sub>S</sub> ≈ 100,53 cm²`] },
      { type: 'num', say: 'Viele lassen den Rand liegen. Ich will wissen, wie lang die Kruste eines Stücks ist.', q: 'Wie lang ist der Rand b eines Stücks?', val: 12.5664, unit: 'cm', ans: 'b ≈ 12,57 cm',
        traps: [[100.531, 'Das ist die Fläche. Gefragt ist die Länge des Rands.'], [25.1327, 'Setze den Radius ein, also r = 16 cm.'], [100.5310, 'Das ist die Fläche. Gefragt ist die Länge des Rands.']],
        hints: [`Bogenlänge: b = ${F('α', '360°')} · 2 · π · r`, `b = ${F('45°', '360°')} · 2 · π · 16 cm`, 'b ≈ 12,57 cm'] }],
    doneSay: 'Grazie! Komm später vorbei, dann gibt es ein Stück.',
    sum: [['Winkel eines Stücks', 'α = 45°'], ['Fläche eines Stücks', 'A<sub>S</sub> ≈ 100,53 cm²'], ['Rand eines Stücks', 'b ≈ 12,57 cm']]
  }
};
const ORDER = ['kranz', 'leb', 'plae', 'pfl', 'glueh', 'eis', 'pizza'];
const FINAL = {
  name: 'Feierabend', npc: 'Frau Huber', role: 'Marktleitung', fig: 'Kreis',
  intro: ['Super, alle Stände sind versorgt. Danke dir!', 'Zum Feierabend spendiert Toni uns Pizza. Wir haben die Wahl. Eine große Pizza mit 32 cm Durchmesser oder zwei kleine mit je 22 cm Durchmesser. Beides kostet gleich viel.'],
  sketch: 'final',
  steps: [
    { type: 'guess', q: 'Schätze zuerst. Wo ist mehr Pizza?', opts: [{ t: 'Bei der großen Pizza' }, { t: 'Bei den zwei kleinen Pizzen' }, { t: 'Beides ist gleich viel' }], fb: 'Merk dir deine Schätzung. Jetzt rechnen wir nach.' },
    { type: 'num', q: 'Wie groß ist die Fläche der großen Pizza?', val: 804.2477, unit: 'cm²', ans: 'A ≈ 804,25 cm²',
      traps: [[3216.9909, 'Du hast den Durchmesser eingesetzt. r = 16 cm']],
      hints: ['A = π · r² mit r = 16 cm', 'A = π · (16 cm)²', 'A ≈ 804,25 cm²'] },
    { type: 'num', q: 'Wie groß ist die Fläche der zwei kleinen Pizzen zusammen?', val: 760.2654, unit: 'cm²', ans: 'A ≈ 760,27 cm²',
      traps: [[380.1327, 'Das ist nur eine kleine Pizza. Es sind zwei.'], [3041.0617, 'Du hast den Durchmesser eingesetzt. r = 11 cm']],
      hints: ['Eine kleine Pizza hat r = 11 cm.', 'Eine kleine: A = π · (11 cm)² ≈ 380,13 cm²', 'Zwei kleine: 2 · π · (11 cm)² ≈ 760,27 cm²'] },
    { type: 'mc', q: 'Wofür entscheiden wir uns?', opts: [
      { t: 'Für die zwei kleinen, zwei Pizzen sind mehr', fb: 'Vergleiche deine Ergebnisse. 760 cm² ist weniger als 804 cm².' },
      { t: 'Für die große Pizza, sie hat etwa 44 cm² mehr', ok: true },
      { t: 'Egal, beides ist gleich viel', fb: 'Vergleiche deine Ergebnisse noch einmal genau.' }] },
    { type: 'mc', q: 'Warum ist das so?', opts: [
      { t: 'Die große Pizza ist dicker.', fb: 'Die Dicke spielt hier keine Rolle. Wir vergleichen nur die Flächen.' },
      { t: '22 cm + 22 cm = 44 cm ist mehr als 32 cm.', fb: 'Durchmesser darf man nicht einfach addieren. In der Flächenformel steht r².' },
      { t: 'In der Flächenformel steht r². Ein etwas größerer Radius bringt deshalb viel mehr Fläche.', ok: true }] }],
  doneSay: 'Gut gerechnet! Viele hätten die zwei kleinen genommen. Dann holen wir uns die große Pizza.',
  sum: [['Große Pizza', 'A ≈ 804,25 cm²'], ['Zwei kleine Pizzen', 'A ≈ 760,27 cm²'], ['Entscheidung', 'große Pizza, etwa 44 cm² mehr']]
};
const HUBER_INTRO = ['Hallo! Ich bin Frau Huber und leite den Christkindlmarkt. Schön, dass du heute aushilfst.',
  'An sieben Stellen brauchen die Leute Hilfe beim Rechnen. Geh zu jedem Stand und rechne mit.',
  'Die Formeln hängen an der Tafel neben mir. Oben rechts findest du einen Rechner mit π-Taste. Im Laufzettel siehst du, was noch offen ist.',
  'Runde auf 2 Nachkommastellen. Wenn alles erledigt ist, komm wieder zu mir.'];
const FORMEL_HTML = `<table class="ft">
<tr><td>Rechteck</td><td>u = 2 · a + 2 · b<br>A = a · b</td></tr>
<tr><td>Dreieck</td><td>u = a + b + c<br>A = ${F('g · h', '2')}</td></tr>
<tr><td>Parallelogramm</td><td>u = 2 · a + 2 · b<br>A = a · h</td></tr>
<tr><td>Trapez</td><td>u = a + b + c + d<br>A = ${F('a + c', '2')} · h</td></tr>
<tr><td>Kreis</td><td>d = 2 · r<br>${FORM.uK}<br>${FORM.aK}</td></tr>
<tr><td>Kreissektor</td><td>${FORM.bS}<br>${FORM.aS}<br>u = b + 2 · r</td></tr>
<tr><td>Satz des Pythagoras</td><td>a² + b² = c²  (c ist die Hypotenuse)</td></tr>
<tr><td>Umrechnen</td><td>1 m² = 10 000 cm²</td></tr></table>`;

/* ---------- Bonus-Minispiele ---------- */
const MINI = {
  dosen: { name: 'Dosenwerfen', npc: 'Herr Maier', role: 'Stand „Dosenwerfen“', run: 'Tippe, wenn das Fadenkreuz auf den Dosen ist. Du hast 5 Bälle.',
    intro: ['Servus! Sechs Dosen, fünf Bälle. Tippe, wenn das Fadenkreuz auf den Dosen ist.', 'Das ist nur zum Spaß. Dafür gibt es bis zu 5 Bonuspunkte.'], res: n => `${n} von 6 Dosen getroffen.` },
  fang: { name: 'Geschenke fangen', npc: 'Frau Roth', role: 'Stand „Geschenke fangen“', run: 'Fang die Geschenke. Kohlestücke musst du auslassen. Ziehe mit dem Finger oder nutze die Pfeiltasten.',
    intro: ['Hallo! Fang mit dem Korb so viele Geschenke wie möglich. Kohlestücke musst du auslassen.', '20 Sekunden lang. Ziehe mit dem Finger oder nutze die Pfeiltasten. Dafür gibt es bis zu 5 Bonuspunkte.'], res: n => `${n} Punkte im Spiel.` }
};
const MINIS = ['dosen', 'fang'];
const bonusOf = id => S.mini[id] === undefined ? 0 : id === 'dosen' ? Math.min(5, S.mini.dosen) : Math.min(5, Math.floor(S.mini.fang / 3));

/* ---------- Spielstand ---------- */
function freshState() { const st = {}; ORDER.forEach(k => st[k] = { step: 0, done: false, hint: 0, err: 0, pts: 0 }); return { intro: true, st, fin: { step: 0, done: false, hint: 0, err: 0, pts: 0 }, mini: {}, x: 9, y: 13 }; }
let S;
try { S = JSON.parse(localStorage.getItem(SAVE_KEY)) || null; } catch (e) { S = null; }
if (!S || !S.st || ORDER.some(k => !S.st[k])) S = freshState();
S.intro = true; if (!S.mini) S.mini = {};
const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } };
const nDone = () => ORDER.filter(k => S.st[k].done).length;
const mathPts = () => ORDER.reduce((a, k) => a + (S.st[k].pts || 0), 0) + (S.fin.pts || 0);
const bonusPts = () => MINIS.reduce((a, k) => a + bonusOf(k), 0);
const totalPts = () => mathPts() + bonusPts();
const maxMath = () => [...ORDER.map(k => STATIONS[k]), FINAL].reduce((a, st) => a + st.steps.filter(x => x.type !== 'guess').length * 3, 0);

/* ---------- Karte ---------- */
const solid = Array.from({ length: MH }, (_, y) => Array.from({ length: MW }, () => y < 2));
const IA = []; // Interaktionsobjekte
const STALLS = [['kranz', 1, 2], ['leb', 6, 2], ['plae', 11, 2], ['glueh', 16, 2], ['pizza', 5, 8], ['dosen', 0, 5], ['fang', 16, 5]];
STALLS.forEach(([id, x, y]) => {
  const tiles = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { solid[y + j][x + i] = true; tiles.push([x + i, y + j]); }
  IA.push({ id, kind: MINI[id] ? 'mini' : 'station', tiles, stall: [x, y], label: (STATIONS[id] || MINI[id]).name, lab: [x * TS + 24, y * TS + 7], mark: [x * TS + 24, y * TS + 7] });
});
const block = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) solid[y + j][x + i] = true; };
block(9, 5, 2, 2); block(4, 6, 1, 1); block(15, 6, 1, 1); block(0, 10, 4, 2); block(12, 9, 7, 4);
const PEOPLE = {
  pfl: { x: 2, y: 12, pal: { hat: '#f39c12', coat: '#e67e22', scarf: '#ffd34d' } },
  eis: { x: 11, y: 10, pal: { hat: '#2c3e50', coat: '#16a085', scarf: '#ecf0f1' } },
  huber: { x: 8, y: 12, pal: { hat: '#6d4c41', coat: '#8e2b4f', scarf: '#f5d76e' } }
};
IA.push({ id: 'pfl', kind: 'station', tiles: [[2, 12]], label: 'Herr Kraus', lab: [2 * TS + 8, 12 * TS - 5], mark: [2 * TS + 8, 12 * TS - 5] });
IA.push({ id: 'eis', kind: 'station', tiles: [[11, 10]], label: 'Herr Bauer', lab: [11 * TS + 8, 10 * TS - 5], mark: [11 * TS + 8, 10 * TS - 5] });
IA.push({ id: 'huber', kind: 'huber', tiles: [[8, 12]], label: 'Frau Huber', lab: [8 * TS + 8, 12 * TS - 5], mark: [8 * TS + 8, 12 * TS - 5] });
IA.push({ id: 'board', kind: 'board', tiles: [[10, 12]], label: 'Formeln', lab: [10 * TS + 8, 12 * TS - 6], mark: null });
[[2, 12], [11, 10], [8, 12], [10, 12]].forEach(([x, y]) => solid[y][x] = true);
const DECO_LABELS = [['Bühne', 32, 167], ['Eisbahn', 264, 139]];
const free = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && !solid[y][x];
IA.forEach(o => {
  const t = []; o.tiles.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (free(x + dx, y + dy)) t.push([x + dx, y + dy]); }));
  o.trig = t;
});
const iaAt = (x, y) => IA.find(o => o.tiles.some(([a, b]) => a === x && b === y));

/* ---------- Grafik: statischer Hintergrund ---------- */
const bg = document.createElement('canvas'); bg.width = WW; bg.height = WH;
const fr = document.createElement('canvas'); fr.width = WW; fr.height = WH;
const B = bg.getContext('2d'), G = fr.getContext('2d');
const P = (c, x, y, w = 1, h = 1, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
function drawStatic() {
  const R = rng(7);
  // Boden
  for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
    const X = tx * TS, Y = ty * TS; P(B, X, Y, 16, 16, '#a9b1bb');
    for (let r = 0; r < 2; r++) { const off = ((ty * 2 + r) % 2) * 4; for (let sx = -off; sx < 16; sx += 8) {
      const x0 = Math.max(0, sx + 1), x1 = Math.min(16, sx + 8); if (x1 > x0) P(B, X + x0, Y + r * 8 + 1, x1 - x0, 7, ['#d3d8de', '#c4cbd3', '#ccd2d9'][Math.floor(R() * 3)]); } }
    for (let k = 0; k < 5; k++) P(B, X + Math.floor(R() * 16), Y + Math.floor(R() * 16), 1, 1, '#ffffff');
  }
  // Pflaster aus Parallelogrammen vor der Bühne
  for (let py = 0; py < 32; py++) for (let px = 0; px < 80; px++) {
    const edge = py % 4 === 0 || ((px - Math.floor(py / 2)) % 8 + 8) % 8 === 0;
    const k = Math.floor((px - Math.floor(py / 2) + 64) / 8) + Math.floor(py / 4);
    P(B, px, 192 + py, 1, 1, edge ? '#8f826c' : (k % 2 ? '#c8b89c' : '#bba98b'));
  }
  // Häuser
  let x = 0; const ws = [40, 48, 32, 48, 40, 56, 56], cols = ['#b5523b', '#d9a441', '#6e8fae', '#8a6d9e', '#5e8c61', '#c97a6d', '#d6c08a'];
  ws.forEach((w, i) => {
    P(B, x, 0, w, 32, cols[i]); P(B, x, 0, w, 4, '#5b4a44'); P(B, x, 0, w, 2, '#f4f7fb');
    for (let wx = x + 5; wx + 5 < x + w - 2; wx += 10) for (const wy of [8, 18]) { P(B, wx - 1, wy - 1, 7, 8, '#4a3a2a'); P(B, wx, wy, 5, 6, '#ffd36b'); P(B, wx + 2, wy, 1, 6, '#c9a14f'); P(B, wx - 1, wy + 6, 7, 1, '#f4f7fb'); }
    if (i % 2 === 0) { P(B, x + w / 2 - 3, 24, 6, 8, '#5a3a22'); }
    P(B, x + w - 1, 0, 1, 32, 'rgba(0,0,0,.25)'); x += w;
  });
  P(B, 0, 31, WW, 1, 'rgba(0,0,0,.3)');
  // Stände: Dach und Rückwand
  STALLS.forEach(([id, sx, sy]) => {
    const X = sx * TS, Y = sy * TS;
    P(B, X, Y + 2, 48, 10, '#7a2e2e'); for (let i = 0; i < 48; i += 6) P(B, X + i, Y + 4, 1, 8, '#652424');
    P(B, X, Y, 48, 4, '#f4f7fb'); for (let i = 2; i < 48; i += 7) P(B, X + i, Y + 4, 2, 2, '#f4f7fb');
    for (let i = 0; i < 48; i += 4) P(B, X + i, Y + 12, 4, 3, (i / 4) % 2 ? '#f4f4f4' : '#c0392b');
    for (let i = 0; i < 48; i += 4) P(B, X + i + 1, Y + 15, 2, 1, (i / 4) % 2 ? '#f4f4f4' : '#c0392b');
    P(B, X, Y + 16, 48, 10, '#5c3b22'); P(B, X, Y + 16, 3, 16, '#3e2714'); P(B, X + 45, Y + 16, 3, 16, '#3e2714');
    for (let i = 4; i < 44; i += 8) P(B, X + i, Y + 17, 4, 1, '#ffd36b'); // Lichterkette
  });
  // Baum
  { const X = 9 * TS, Y = 5 * TS; P(B, X + 14, Y + 26, 4, 6, '#5a3a1e');
    for (let py = 2; py < 27; py++) { let hw = 0; if (py >= 2 && py <= 11) hw = Math.max(hw, (py - 2) * .7 + 1); if (py >= 9 && py <= 19) hw = Math.max(hw, (py - 9) * .8 + 3); if (py >= 16 && py <= 26) hw = Math.max(hw, (py - 16) * .9 + 5);
      hw = Math.round(hw); P(B, X + 16 - hw, Y + py, hw, 1, '#2e7d4a'); P(B, X + 16, Y + py, hw, 1, '#256b3e');
      if ([2, 9, 16].some(t => py - t < 2 && py >= t)) P(B, X + 16 - hw, Y + py, hw * 2, 1, '#eef4f8'); }
    P(B, X + 15, Y, 2, 4, '#ffd84a'); P(B, X + 14, Y + 1, 4, 2, '#ffd84a'); }
  // Laternen
  for (const [lx, ly] of [[4, 6], [15, 6]]) { const X = lx * TS, Y = ly * TS; P(B, X + 7, Y + 5, 2, 11, '#333'); P(B, X + 5, Y + 1, 6, 5, '#333'); P(B, X + 6, Y + 2, 4, 3, '#ffe08a'); P(B, X + 5, Y, 6, 1, '#f4f7fb'); }
  // Bühne
  P(B, 0, 160, 64, 16, '#7d1d2c'); for (let i = 3; i < 64; i += 6) P(B, i, 162, 1, 14, '#5e1420'); P(B, 0, 160, 64, 3, '#d4a017'); P(B, 0, 159, 64, 1, '#f4f7fb');
  P(B, 0, 176, 64, 12, '#8a5a2b'); for (let i = 0; i < 64; i += 8) P(B, i, 176, 1, 12, '#6e4520'); P(B, 0, 188, 64, 4, '#5e3b1a');
  // Eisbahn
  { const X0 = 192, Y0 = 144, cy = Y0 + 32; for (let py = 0; py < 64; py++) for (let px = 0; px < 112; px++) {
      const X = X0 + px, Y = Y0 + py; let d;
      if (X >= 224 && X <= 272) d = 32 - Math.abs(Y + .5 - cy); else { const cx = X < 224 ? 224 : 272; d = 32 - Math.hypot(X + .5 - cx, Y + .5 - cy); }
      if (d < 0) continue;
      P(B, X, Y, 1, 1, d < 1.2 ? '#7a8a99' : d < 3.5 ? '#f5f5f5' : ((px + py * 3) % 23 < 2 ? '#eef8fd' : '#cde8f7'));
    } }
  // Formeltafel
  { const X = 10 * TS, Y = 12 * TS; P(B, X + 2, Y + 8, 2, 8, '#5a3a1e'); P(B, X + 12, Y + 8, 2, 8, '#5a3a1e'); P(B, X + 1, Y, 14, 10, '#7a5230'); P(B, X + 3, Y + 2, 10, 6, '#fbf7ea');
    for (let i = 0; i < 3; i++) P(B, X + 4, Y + 3 + i * 2, 7 - i * 2, 1, '#888'); P(B, X + 1, Y - 1, 14, 1, '#f4f7fb'); }
}

/* ---------- Figuren ---------- */
function person(c, cx, foot, pal, dir = 'down', frame = 0, upper = false) {
  const x = Math.round(cx) - 5, y = Math.round(foot) - 15;
  P(c, x + 1, y, 8, 3, pal.hat); P(c, x + 4, y - 1, 2, 1, '#fff');
  P(c, x + 1, y + 3, 8, 5, '#f1c9a5');
  if (dir === 'down') { P(c, x + 3, y + 5, 1, 1, '#222'); P(c, x + 6, y + 5, 1, 1, '#222'); }
  else if (dir === 'left') P(c, x + 2, y + 5, 1, 1, '#222');
  else if (dir === 'right') P(c, x + 7, y + 5, 1, 1, '#222');
  else P(c, x + 1, y + 3, 8, 3, pal.hat);
  P(c, x + 1, y + 8, 8, 2, pal.scarf); P(c, x, y + 9, 10, 4, pal.coat); P(c, x, y + 10, 1, 3, '#f1c9a5'); P(c, x + 9, y + 10, 1, 3, '#f1c9a5');
  if (upper) return;
  const a = frame % 2; P(c, x + 2, y + 13, 2, 2 - a, '#2d2d3a'); P(c, x + 6, y + 13, 2, 1 + a, '#2d2d3a');
}
const STALL_NPC = { kranz: { hat: '#5d4037', coat: '#2e7d32', scarf: '#c62828' }, leb: { hat: '#ffffff', coat: '#795548', scarf: '#d7ccc8' },
  dosen: { hat: '#1565c0', coat: '#ef6c00', scarf: '#ffffff' }, fang: { hat: '#c62828', coat: '#00695c', scarf: '#ffd54f' }, plae: { hat: '#9e9e9e', coat: '#ad1457', scarf: '#ffffff' }, glueh: { hat: '#c0392b', coat: '#4e342e', scarf: '#ffd54f' }, pizza: { hat: '#ffffff', coat: '#fafafa', scarf: '#2e7d32' } };
function goods(c, id, X, Y) {
  const b = Y + 26; // Brettkante
  const L = [X + 6, X + 12, X + 34, X + 40];
  L.forEach((gx, i) => {
    if (id === 'kranz') { P(c, gx - 2, b - 3, 5, 3, '#2e7d32'); P(c, gx - 1, b - 2, 3, 1, '#1b5e20'); P(c, gx, b - 6, 1, 3, '#c62828'); P(c, gx, b - 7, 1, 1, '#ffd84a'); }
    if (id === 'leb') { P(c, gx - 2, b - 4, 5, 4, '#8b4a1f'); P(c, gx - 1, b - 3, 3, 1, '#f5f5f5'); P(c, gx - 2, b - 5, 2, 1, '#8b4a1f'); P(c, gx + 1, b - 5, 2, 1, '#8b4a1f'); }
    if (id === 'plae') { for (let k = 0; k < 4; k++) P(c, gx - k / 2 | 0, b - 4 + k, k + 1, 1, '#43a047'); P(c, gx, b - 5, 1, 1, '#ffd84a'); }
    if (id === 'glueh') { P(c, gx - 1, b - 4, 3, 4, '#c62828'); P(c, gx + 2, b - 3, 1, 2, '#c62828'); if ((Math.floor(T * 2) + i) % 2) P(c, gx, b - 6, 1, 1, '#ffffff'); }
    if (id === 'dosen') { P(c, gx - 2, b - 5, 4, 5, '#cfd8dc'); P(c, gx - 2, b - 3, 4, 1, '#c62828'); }
    if (id === 'fang') { P(c, gx - 2, b - 4, 5, 4, ['#c62828', '#2e7d32', '#1565c0', '#f9a825'][i]); P(c, gx, b - 4, 1, 4, '#ffd84a'); }
    if (id === 'pizza') { P(c, gx - 2, b - 2, 5, 2, '#e0a050'); P(c, gx - 1, b - 2, 1, 1, '#c62828'); P(c, gx + 1, b - 1, 1, 1, '#c62828'); }
  });
}

/* ---------- Spieler und Bewegung ---------- */
const pl = { x: S.x, y: S.y, px: S.x * TS, py: S.y * TS, dir: 'up', path: [], target: null, step: 0 };
if (!free(pl.x, pl.y)) { pl.x = 9; pl.y = 13; pl.px = pl.x * TS; pl.py = pl.y * TS; }
const SPEED = 56;
function bfs(goals) {
  const key = (x, y) => y * MW + x, prev = new Map(), q = [[pl.x, pl.y]]; prev.set(key(pl.x, pl.y), null);
  const isGoal = (x, y) => goals.some(([a, b]) => a === x && b === y);
  while (q.length) {
    const [x, y] = q.shift();
    if (isGoal(x, y)) { const p = []; let k = key(x, y); while (k !== null && k !== key(pl.x, pl.y)) { p.unshift([k % MW, Math.floor(k / MW)]); k = prev.get(k); } return p; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (free(nx, ny) && !prev.has(key(nx, ny))) { prev.set(key(nx, ny), key(x, y)); q.push([nx, ny]); } }
  }
  return null;
}
function goTo(o) {
  if (o.trig.some(([a, b]) => a === pl.x && b === pl.y) && !pl.path.length) { face(o); openIA(o); return; }
  const p = bfs(o.trig); if (p) { pl.path = p; pl.target = o; }
}
function face(o) { const [tx, ty] = o.tiles.reduce((m, t) => Math.abs(t[0] - pl.x) + Math.abs(t[1] - pl.y) < Math.abs(m[0] - pl.x) + Math.abs(m[1] - pl.y) ? t : m); pl.dir = tx > pl.x ? 'right' : tx < pl.x ? 'left' : ty < pl.y ? 'up' : 'down'; }
function update(dt) {
  if (overlayOpen()) return;
  if (!pl.path.length && heldDir) {
    const [dx, dy] = DIRS[heldDir]; pl.dir = heldDir;
    if (free(pl.x + dx, pl.y + dy)) pl.path = [[pl.x + dx, pl.y + dy]];
  }
  if (pl.path.length) {
    const [nx, ny] = pl.path[0], gx = nx * TS, gy = ny * TS, dx = gx - pl.px, dy = gy - pl.py, d = Math.hypot(dx, dy), st = SPEED * dt;
    if (Math.abs(dx) > .1 || Math.abs(dy) > .1) pl.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    pl.step += dt;
    if (d <= st) {
      pl.px = gx; pl.py = gy; pl.x = nx; pl.y = ny; pl.path.shift();
      if (!pl.path.length) { S.x = pl.x; S.y = pl.y; save(); if (pl.target) { const o = pl.target; pl.target = null; face(o); openIA(o); } updateHint(); }
    } else { pl.px += dx / d * st; pl.py += dy / d * st; }
  }
}
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
let heldDir = null;
const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
addEventListener('keydown', e => {
  if ($('start').style.display !== 'none') return;
  if (overlayOpen()) { if (e.key === 'Escape') closeAll(); return; }
  if (KEYMAP[e.key]) { heldDir = KEYMAP[e.key]; pl.target = null; e.preventDefault(); }
  if (e.key === ' ' || e.key === 'Enter') { const o = adjacentIA(); if (o) { face(o); openIA(o); } e.preventDefault(); }
});
addEventListener('keyup', e => { if (KEYMAP[e.key] === heldDir) heldDir = null; });
const adjacentIA = () => IA.find(o => o.trig.some(([a, b]) => a === pl.x && b === pl.y));

/* ---------- Zeichnen ---------- */
const cv = $('cv'), ctx = cv.getContext('2d');
let sc = 3, vw = WW, vh = WH, cw = 0, ch = 0, dpr = 1, camX = 0, camY = 0, T = 0;
function layout() {
  const st = $('stage'), W = st.clientWidth, H = st.clientHeight;
  sc = Math.min(W / WW, H / WH); if (sc < 2.2) sc = 2.2; if (H > W * 1.2) sc = Math.max(sc, Math.min(2.6, H / WH));
  cw = Math.floor(Math.min(W, WW * sc)); ch = Math.floor(Math.min(H, WH * sc));
  vw = cw / sc; vh = ch / sc; dpr = window.devicePixelRatio || 1;
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
}
addEventListener('resize', layout);
const flakes = Array.from({ length: 70 }, (_, i) => ({ x: Math.random(), y: Math.random(), v: .03 + Math.random() * .05, r: Math.random() < .3 ? 2 : 1.3, p: Math.random() * 6 }));
const LIGHTS = (() => { const R = rng(3), L = []; while (L.length < 16) { const px = Math.floor(R() * 32), py = 4 + Math.floor(R() * 22); const id = B.getImageData(9 * TS + px, 5 * TS + py, 1, 1).data; if (id[1] > 100 && id[0] < 80) L.push([px, py]); } return L; });
let lights = [];
function render() {
  G.drawImage(bg, 0, 0);
  // Tannenbaum-Lichter
  lights.forEach(([lx, ly], i) => P(G, 9 * TS + lx, 5 * TS + ly, 1, 1, ['#ff5252', '#ffd740', '#40c4ff', '#ffffff'][(i + Math.floor(T * 2)) % 4]));
  // Lichterketten an den Ständen blinken
  STALLS.forEach(([id, sx, sy]) => { for (let i = 4; i < 44; i += 8) if ((i / 8 + Math.floor(T * 1.5)) % 2 < 1) P(G, sx * TS + i, sy * TS + 17, 4, 1, '#fff3c4'); });
  // Verkäufer und Theken
  STALLS.forEach(([id, sx, sy]) => { const X = sx * TS, Y = sy * TS; person(G, X + 24, Y + 31, STALL_NPC[id], 'down', 0, true); P(G, X, Y + 26, 48, 6, '#9b6a3c'); P(G, X, Y + 26, 48, 1, '#c08a55'); P(G, X, Y + 31, 48, 1, '#6b4423'); goods(G, id, X, Y); });
  // Eisläufer
  for (let k = 0; k < 2; k++) { const t = (T * .06 + k * .5) % 1, per = 2 * 48 + 2 * Math.PI * 22; let s = t * per, x, y;
    if (s < 48) { x = 224 + s; y = 154; } else if ((s -= 48) < Math.PI * 22) { const a = -Math.PI / 2 + s / 22; x = 272 + 22 * Math.cos(a); y = 176 + 22 * Math.sin(a); }
    else if ((s -= Math.PI * 22) < 48) { x = 272 - s; y = 198; } else { s -= 48; const a = Math.PI / 2 + s / 22; x = 224 + 22 * Math.cos(a); y = 176 + 22 * Math.sin(a); }
    person(G, x, y + 6, k ? { hat: '#e91e63', coat: '#3f51b5', scarf: '#fff' } : { hat: '#00897b', coat: '#f57c00', scarf: '#fff' }, 'down', Math.floor(T * 3)); }
  // Personen auf dem Platz
  for (const k in PEOPLE) { const p = PEOPLE[k]; person(G, p.x * TS + 8, p.y * TS + 15, p.pal, 'down', 0); }
  person(G, pl.px + 8, pl.py + 15, { hat: '#c0392b', coat: '#2f5d8a', scarf: '#f2f2f2' }, pl.dir, pl.path.length ? Math.floor(pl.step * 8) : 0);

  camX = Math.max(0, Math.min(WW - vw, pl.px + 8 - vw / 2)); camY = Math.max(0, Math.min(WH - vh, pl.py + 8 - vh / 2));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(fr, camX, camY, vw, vh, 0, 0, cv.width, cv.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sx = x => (x - camX) * sc, sy = y => (y - camY) * sc;
  // Schilder
  const fs = Math.max(11, Math.min(15, sc * 4.6)); ctx.font = `bold ${fs}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const plate = (t, x, y, bgc = 'rgba(40,20,10,.82)') => { const w = ctx.measureText(t).width + 10; ctx.fillStyle = bgc; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - fs * .7, w, fs * 1.4, 5) : ctx.rect(x - w / 2, y - fs * .7, w, fs * 1.4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(t, x, y + 1); };
  IA.forEach(o => plate(o.label, sx(o.lab[0]), sy(o.lab[1]), o.kind === 'board' ? 'rgba(30,60,30,.85)' : o.kind === 'huber' ? 'rgba(122,31,31,.9)' : 'rgba(40,20,10,.82)'));
  DECO_LABELS.forEach(([t, x, y]) => plate(t, sx(x), sy(y), 'rgba(30,40,70,.75)'));
  // Markierungen
  const allDone = nDone() === ORDER.length;
  IA.forEach(o => {
    if (!o.mark) return; let m = null;
    if (o.kind === 'station') m = S.st[o.id].done ? '✓' : '!';
    if (o.kind === 'mini') m = S.mini[o.id] !== undefined ? '✓' : '!';
    if (o.kind === 'huber') m = (!S.intro || (allDone && !S.fin.done)) ? '!' : S.fin.done ? '✓' : null;
    if (!m) return;
    const x = sx(o.mark[0]), y = sy(o.mark[1]) - (m === '!' ? Math.abs(Math.sin(T * 3)) * 4 : 0) - fs * 1.55, r = fs * .72;
    ctx.fillStyle = m === '!' ? '#ffd740' : '#43a047'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = m === '!' ? '#222' : '#fff'; ctx.fillText(m, x, y + 1);
  });
  // Ziel-Markierung
  if (pl.path.length) { const [tx, ty] = pl.path[pl.path.length - 1]; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.strokeRect(sx(tx * TS) + 3, sy(ty * TS) + 3, TS * sc - 6, TS * sc - 6); }
  // Schnee
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  flakes.forEach(f => { f.y += f.v / 60; if (f.y > 1) { f.y = 0; f.x = Math.random(); } const x = (f.x + Math.sin(T + f.p) * .01) * cw; ctx.fillRect(x, f.y * ch, f.r, f.r); });
}
let last = performance.now();
function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; T += dt; update(dt); render(); requestAnimationFrame(loop); }

/* ---------- Eingabe auf dem Canvas ---------- */
cv.addEventListener('pointerdown', e => {
  if (overlayOpen()) return;
  const r = cv.getBoundingClientRect(), wx = camX + (e.clientX - r.left) / sc, wy = camY + (e.clientY - r.top) / sc;
  const tx = Math.floor(wx / TS), ty = Math.floor(wy / TS);
  const o = iaAt(tx, ty);
  if (o) { goTo(o); return; }
  if (free(tx, ty)) { const p = bfs([[tx, ty]]); if (p) { pl.path = p; pl.target = null; } }
});

/* ---------- Dialoge ---------- */
const dlgOv = $('dlgOv'), dlg = $('dlg');
const overlayOpen = () => dlgOv.classList.contains('show') || $('calcOv').classList.contains('show') || $('zoomOv').classList.contains('show') || $('start').style.display !== 'none';
function show(html) { stopMG(); dlg.innerHTML = html; dlgOv.classList.add('show'); dlg.scrollTop = 0; }
function closeAll() { stopMG(); dlgOv.classList.remove('show'); $('calcOv').classList.remove('show'); $('zoomOv').classList.remove('show'); activeInput = null; updateHint(); }
dlgOv.addEventListener('pointerdown', e => { if (e.target === dlgOv) closeAll(); });
const head = (nm, role) => `<div class="head"><div><div class="nm">${nm}</div><div class="role">${role}</div></div><button class="x" data-a="close" aria-label="Schließen">✕</button></div>`;
const sayBox = arr => `<div class="say">${arr.map(t => `<p>${t}</p>`).join('')}</div>`;
const skBox = k => `<div class="sk" data-zoom="${k}"><span class="zm">🔍 antippen</span>${SK[k]}</div>`;
let activeInput = null, flash = null;
const PRAISE = ['Genau!', 'Richtig!', 'Passt!', 'Stark!', 'Sehr gut!'];

function openIA(o) {
  heldDir = null;
  if (o.kind === 'board') { show(head('Formeltafel', 'Alle Formeln auf einen Blick') + FORMEL_HTML + `<div class="row" style="margin-top:12px"><button class="btn" data-a="close">Zurück zum Markt</button></div>`); return; }
  if (o.kind === 'huber') {
    if (!S.intro) { show(head('Frau Huber', 'Marktleitung') + sayBox(HUBER_INTRO) + `<div class="row"><button class="btn" data-a="intro">Alles klar!</button></div>`); return; }
    if (nDone() < ORDER.length) {
      const open = ORDER.filter(k => !S.st[k].done).map(k => STATIONS[k].name);
      show(head('Frau Huber', 'Marktleitung') + sayBox([`Du hast schon ${nDone()} von ${ORDER.length} Stellen geschafft.`, `Offen sind noch: ${open.join(', ')}.`]) + `<div class="row"><button class="btn" data-a="close">Weiter</button><button class="btn sec" data-a="list">Laufzettel</button></div>`); return;
    }
    flash = null; renderStation('fin'); return;
  }
  if (o.kind === 'mini') { renderMini(o.id); return; }
  flash = null; renderStation(o.id);
}
function getSt(id) { return id === 'fin' ? FINAL : STATIONS[id]; }
function getP(id) { return id === 'fin' ? S.fin : S.st[id]; }
function renderStation(id) {
  const st = getSt(id), p = getP(id);
  let h = head(st.npc, st.role) + sayBox(st.intro) + skBox(st.sketch);
  for (let i = 0; i < Math.min(p.step, st.steps.length); i++) {
    const s = st.steps[i]; if (s.say) h += sayBox([s.say]);
    h += `<div class="done">✓ ${s.type === 'num' ? s.ans : s.type === 'guess' ? 'Schätzung abgegeben' : s.opts.find(o => o.ok).t}</div>`;
  }
  if (flash) { h += `<div class="fb ok">${flash}</div>`; }
  if (!p.done) {
    const s = st.steps[p.step];
    if (s.say) h += sayBox([s.say]); if (s.sketch) h += skBox(s.sketch);
    h += `<div class="q">${s.q}</div>`;
    if (s.type === 'mc' || s.type === 'guess') s.opts.forEach((o, i) => h += `<button class="opt" data-a="opt" data-i="${i}">${o.t}</button>`);
    if (s.type === 'num') {
      h += `<div class="row"><input id="ans" inputmode="decimal" autocomplete="off" placeholder="Ergebnis"><span class="unit">${s.unit}</span><button class="btn" data-a="check">Prüfen</button></div>`;
      h += `<div class="row"><button class="btn sec" data-a="calc">🧮 Rechner</button>`;
      const nh = s.hints.length - 1;
      if (p.hint < nh) h += `<button class="btn sec" data-a="hint">💡 Tipp ${p.hint + 1} von ${nh}</button>`;
      h += `<button class="btn sec" data-a="board">📋 Formeln</button></div>`;
      for (let k = 0; k < p.hint; k++) h += `<div class="tip">Tipp: ${s.hints[k]}</div>`;
    }
    h += `<div style="font-size:13px;color:#777;margin-top:8px">Pro Aufgabe gibt es bis zu 3 Punkte. Jeder Tipp und jeder Fehlversuch kostet 1 Punkt.</div><div id="fb"></div>`;
  } else {
    h += sayBox([st.doneSay]);
    h += id === 'fin' ? `<div class="row"><button class="btn" data-a="end">Zur Ergebnisübersicht</button></div>` : `<div class="row"><button class="btn" data-a="close">Weiter über den Markt</button></div>`;
  }
  show(h); dlg.dataset.id = id;
  activeInput = $('ans'); if (activeInput) { activeInput.addEventListener('keydown', e => { if (e.key === 'Enter') check(id); }); }
  if (flash) { const f = dlg.querySelector('.fb.ok'); if (f) setTimeout(() => f.scrollIntoView({ block: 'start', behavior: 'smooth' }), 30); }
}
function advance(id, msg) {
  const st = getSt(id), p = getP(id), s = st.steps[p.step];
  const g = s.type === 'guess' ? 0 : Math.max(1, 3 - (p.err || 0) - p.hint); p.pts = (p.pts || 0) + g;
  p.step++; p.hint = 0; p.err = 0; if (p.step >= st.steps.length) p.done = true; save();
  flash = msg + (g ? ` · +${g} ${g === 1 ? 'Punkt' : 'Punkte'}` : ''); renderStation(id); updateProg();
}
function parseNum(v) { v = String(v).trim().replace(/\s/g, '').replace(/[^0-9,.\-]/g, ''); if (/,/.test(v)) v = v.replace(/\./g, '').replace(',', '.'); return v === '' ? NaN : Number(v); }
function check(id) {
  const st = getSt(id), p = getP(id), s = st.steps[p.step], fb = $('fb'), v = parseNum($('ans').value);
  if (isNaN(v)) { fb.innerHTML = '<div class="fb bad">Gib eine Zahl ein.</div>'; return; }
  const tol = s.tol !== undefined ? s.tol + 1e-9 : Math.max(0.011, Math.abs(s.val) * 0.005);
  if (Math.abs(v - s.val) <= tol) { advance(id, `${PRAISE[(p.step + ORDER.indexOf(id) + 7) % PRAISE.length]} ${s.ans}`); return; }
  const tr = (s.traps || []).find(([t]) => Math.abs(v - t) <= Math.max(0.02, Math.abs(t) * 0.006));
  let msg = tr ? tr[1] : (Math.abs(v - s.val) <= Math.abs(s.val) * 0.03 ? 'Fast. Prüfe die Rundung oder rechne mit der π-Taste.' : 'Das passt noch nicht. Prüfe deine Rechnung oder hol dir einen Tipp.');
  p.err = (p.err || 0) + 1; save();
  fb.innerHTML = `<div class="fb bad">${msg}</div>`;
}
dlg.addEventListener('click', e => {
  const b = e.target.closest('[data-a],[data-zoom]'); if (!b) return;
  if (b.dataset.zoom) { $('zoomOv').innerHTML = SK[b.dataset.zoom]; $('zoomOv').classList.add('show'); return; }
  const a = b.dataset.a, id = dlg.dataset.id;
  if (a === 'close') closeAll();
  if (a === 'intro') { S.intro = true; save(); closeAll(); updateProg(); }
  if (a === 'list') openList();
  if (a === 'end') openEnd();
  if (a === 'calc') openCalc();
  if (a === 'board') { const back = id; show(head('Formeltafel', 'Alle Formeln auf einen Blick') + FORMEL_HTML + `<div class="row" style="margin-top:12px"><button class="btn" data-a="back">Zurück zur Aufgabe</button></div>`); dlg.dataset.id = back; }
  if (a === 'back') { flash = null; renderStation(id); }
  if (a === 'check') check(id);
  if (a === 'hint') { const pp = getP(id); if (pp.hint < getSt(id).steps[pp.step].hints.length - 1) pp.hint++; save(); const val = $('ans') ? $('ans').value : ''; flash = null; renderStation(id); if ($('ans')) $('ans').value = val; const tips = dlg.querySelectorAll('.tip'); if (tips.length) tips[tips.length - 1].scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  if (a === 'opt') {
    const st = getSt(id), p = getP(id), s = st.steps[p.step], o = s.opts[+b.dataset.i];
    if (s.type === 'guess') { advance(id, s.fb); return; }
    if (o.ok) { advance(id, `${PRAISE[(p.step + 2) % PRAISE.length]} ${o.t}`); return; }
    if (!b.classList.contains('bad')) { p.err = (p.err || 0) + 1; save(); }
    b.classList.add('bad'); $('fb').innerHTML = `<div class="fb bad">${o.fb}</div>`;
  }
  if (a === 'go') { const o = IA.find(x => x.id === b.dataset.id); closeAll(); goTo(o); }
  if (a === 'mg') startMG(b.dataset.id);
  if (a === 'reset') { if (b.dataset.sure) { S = freshState(); save(); location.reload(); } else { b.dataset.sure = 1; b.textContent = 'Wirklich? Dann ist alles gelöscht.'; } }
});
$('zoomOv').addEventListener('click', () => $('zoomOv').classList.remove('show'));

function openList() {
  let h = head('Laufzettel', `${nDone()} von ${ORDER.length} Stellen erledigt · ${totalPts()} Punkte`) + '<div class="list">';
  ORDER.forEach(k => { const s = STATIONS[k], d = S.st[k].done; h += `<div class="it"><span class="st">${d ? '✅' : '⬜'}</span><span class="t">${s.name} · ${s.npc}<small>${s.fig}</small></span><button class="btn sec" data-a="go" data-id="${k}">Hingehen</button></div>`; });
  const allDone = nDone() === ORDER.length;
  h += `<div class="it"><span class="st">${S.fin.done ? '✅' : '⬜'}</span><span class="t">Feierabend bei Frau Huber<small>${allDone ? 'Jetzt freigeschaltet' : 'Erst, wenn alle Stellen erledigt sind'}</small></span><button class="btn sec" data-a="go" data-id="huber">Hingehen</button></div>`;
  MINIS.forEach(k => h += `<div class="it"><span class="st">${S.mini[k] !== undefined ? '⭐' : '🎯'}</span><span class="t">${MINI[k].name} (freiwillig)<small>Bonus bis 5 Punkte</small></span><button class="btn sec" data-a="go" data-id="${k}">Hingehen</button></div>`);
  h += `<div class="it"><span class="st">📋</span><span class="t">Formeltafel</span><button class="btn sec" data-a="go" data-id="board">Hingehen</button></div></div>`;
  h += `<div class="row" style="margin-top:12px">${S.fin.done ? '<button class="btn" data-a="end">Ergebnisübersicht</button>' : ''}<button class="btn sec" data-a="reset">Spiel neu starten</button></div>`;
  show(h);
}
function openEnd() {
  const pct = mathPts() / maxMath(), title = pct >= .9 ? 'Marktprofi' : pct >= .7 ? 'Fleißige Aushilfe' : pct >= .5 ? 'Gute Hilfskraft' : 'Marktneuling';
  let h = head('Geschafft! 🎉', 'Deine Ergebnisse') + `<div class="say" style="text-align:center"><div style="font-size:15px">Dein Titel</div><div style="font-size:24px;font-weight:bold;color:#7a1f1f">${title}</div><div style="font-size:20px;margin-top:4px"><b>${totalPts()} Punkte</b></div><div style="font-size:14px;color:#555">${mathPts()} von ${maxMath()} aus den Rechenaufgaben, ${bonusPts()} von 10 Bonuspunkte aus den Spielen</div></div>` + sayBox(['Vergleiche Titel und Punkte mit deinen Nachbarn. Wer hat am wenigsten Tipps gebraucht?']);
  h += '<table class="endt" style="width:100%;border-collapse:collapse">';
  [...ORDER.map(k => STATIONS[k]), FINAL].forEach(s => { h += `<tr><td colspan="2" style="font-weight:bold;color:#7a1f1f;padding-top:10px">${s.name} · ${s.fig}</td></tr>`; s.sum.forEach(([a, b]) => h += `<tr><td>${a}</td><td>${b}</td></tr>`); });
  h += '</table><div class="row" style="margin-top:12px"><button class="btn" data-a="close">Weiter umsehen</button><button class="btn sec" data-a="reset">Spiel neu starten</button></div>';
  show(h);
}

/* ---------- Rechner ---------- */
let cx = '';
const KEYS = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', ',', 'π', '+', '(', ')', 'x²', '√', 'C', '⌫', '='];
$('keys').innerHTML = KEYS.map(k => `<button data-k="${k}" class="${'÷×−+'.includes(k) ? 'op' : k === '=' ? 'eq' : 'π()x²√C⌫'.includes(k) ? 'fn' : ''}" ${k === '=' ? 'style="grid-column:span 2"' : ''}>${k}</button>`).join('');
function evalExpr(s) {
  const t = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9,.]/.test(c)) { let j = i; while (j < s.length && /[0-9,.]/.test(s[j])) j++; const n = Number(s.slice(i, j).replace(',', '.')); if (isNaN(n)) throw 0; t.push(n); i = j; continue; }
    if ('+−-×*÷/()²√π'.includes(c)) { t.push(c === '-' ? '−' : c === '*' ? '×' : c === '/' ? '÷' : c); i++; continue; }
    if (c === ' ') { i++; continue; } throw 0;
  }
  let p = 0;
  const peek = () => t[p], next = () => t[p++];
  const startsFactor = x => typeof x === 'number' || x === 'π' || x === '(' || x === '√';
  function expr() { let v = term(); while (peek() === '+' || peek() === '−') { const o = next(), r = term(); v = o === '+' ? v + r : v - r; } return v; }
  function term() { let v = unary(); for (;;) { if (peek() === '×' || peek() === '÷') { const o = next(), r = unary(); v = o === '×' ? v * r : v / r; } else if (startsFactor(peek())) v *= unary(); else return v; } }
  function unary() { if (peek() === '−') { next(); return -unary(); } return power(); }
  function power() { let v = prim(); while (peek() === '²') { next(); v = v * v; } return v; }
  function prim() { const x = next(); if (typeof x === 'number') return x; if (x === 'π') return Math.PI; if (x === '(') { const v = expr(); if (peek() === ')') next(); return v; } if (x === '√') { const v = power(); return Math.sqrt(v); } throw 0; }
  const v = expr(); if (p !== t.length) throw 0; return v;
}
function calcShow(final) {
  $('cexp').textContent = cx || ' ';
  let r = ''; try { if (cx) { const v = evalExpr(cx); if (isFinite(v)) r = v.toLocaleString('de-DE', { maximumFractionDigits: 6 }); } } catch (e) { r = final ? 'Fehler' : ''; }
  $('cres').textContent = r ? '= ' + r : '';
}
$('keys').addEventListener('click', e => {
  const k = e.target.dataset.k; if (!k) return;
  if (k === 'C') cx = ''; else if (k === '⌫') cx = cx.slice(0, -1); else if (k === 'x²') cx += '²'; else if (k === '√') cx += '√('; else if (k === '=') { try { const v = evalExpr(cx); if (isFinite(v)) cx = String(Number(v.toFixed(8))).replace('.', ','); } catch (e2) { calcShow(true); return; } } else cx += k;
  calcShow(k === '=');
});
function openCalc() { $('calcOv').classList.add('show'); $('cTake').style.display = activeInput ? '' : 'none'; calcShow(); }
$('cClose').onclick = () => $('calcOv').classList.remove('show');
$('calcOv').addEventListener('pointerdown', e => { if (e.target === $('calcOv')) $('calcOv').classList.remove('show'); });
$('cTake').onclick = () => { try { const v = evalExpr(cx); if (activeInput && isFinite(v)) activeInput.value = de(v); } catch (e) { } $('calcOv').classList.remove('show'); if (activeInput) activeInput.focus(); };
addEventListener('keydown', e => {
  if (!$('calcOv').classList.contains('show')) return;
  const m = { '*': '×', '/': '÷', '-': '−', '.': ',', 'p': 'π' }; let k = m[e.key] || e.key;
  if (/^[0-9+×÷−,()π]$/.test(k)) cx += k; else if (k === 'Backspace') cx = cx.slice(0, -1); else if (k === 'Enter' || k === '=') { try { const v = evalExpr(cx); cx = String(Number(v.toFixed(8))).replace('.', ','); } catch (e2) { } } else if (k === 'Escape') { $('calcOv').classList.remove('show'); return; } else return;
  e.preventDefault(); calcShow();
});


/* ---------- Minispiele ---------- */
let MG = null;
function stopMG() { if (MG) { MG.stop(); MG = null; } }
function loopMG(step) { let alive = true, raf, last = performance.now(); const f = t => { if (!alive) return; const dt = Math.min(.05, (t - last) / 1000); last = t; step(dt); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => { alive = false; cancelAnimationFrame(raf); }; }
function renderMini(id) {
  const m = MINI[id], best = S.mini[id];
  let h = head(m.npc, m.role) + sayBox(m.intro);
  if (best !== undefined) h += `<div class="done">Bestes Ergebnis: ${m.res(best)} Bonus: ${bonusOf(id)} von 5 Punkten.</div>`;
  h += `<div class="row"><button class="btn" data-a="mg" data-id="${id}">${best === undefined ? 'Spielen' : 'Nochmal spielen'}</button><button class="btn sec" data-a="close">Zurück zum Markt</button></div>`;
  show(h); dlg.dataset.id = id;
}
function startMG(id) {
  const m = MINI[id];
  show(head(m.npc, m.name) + `<canvas id="mgc" width="300" height="220" style="width:100%;max-width:440px;display:block;margin:6px auto;border-radius:8px;touch-action:none"></canvas><div class="say" style="text-align:center">${m.run}</div><div class="row"><button class="btn sec" data-a="close">Abbrechen</button></div>`);
  dlg.dataset.id = id;
  const c = $('mgc'), g = c.getContext('2d');
  const finish = raw => {
    const old = S.mini[id]; S.mini[id] = old === undefined ? raw : Math.max(old, raw); save(); updateProg();
    setTimeout(() => { if (MG !== game) return; show(head(m.npc, m.name) + sayBox([m.res(raw), `Bonus: ${bonusOf(id)} von 5 Punkten (dein Bestwert).`]) + `<div class="row"><button class="btn" data-a="mg" data-id="${id}">Nochmal spielen</button><button class="btn sec" data-a="close">Zurück zum Markt</button></div>`); dlg.dataset.id = id; }, 800);
  };
  const game = id === 'dosen' ? dosenGame(c, g, finish) : fangGame(c, g, finish);
  MG = game;
}
const bx = (c, e) => (e.clientX - c.getBoundingClientRect().left) / c.getBoundingClientRect().width * 300;
function dosenGame(c, g, done) {
  const cans = [[105, 116], [135, 116], [165, 116], [120, 82], [150, 82], [135, 48]].map(([x, y]) => ({ x, y, down: false, vx: 0, vy: 0, rot: 0 }));
  const sup = [[3], [3, 4], [4], [5], [5], []];
  let balls = 5, t = 0, over = false, flash = null;
  const knock = i => { const q = cans[i]; if (q.down) return; q.down = true; q.vx = (Math.random() - .5) * 140; q.vy = -90 - Math.random() * 40; sup[i].forEach(knock); };
  const aim = () => [150 + 105 * Math.sin(t * 1.5), 95 + 60 * Math.sin(t * 2.1 + 1)];
  const hits = () => cans.filter(q => q.down).length;
  const shoot = () => {
    if (over) return; const [ax, ay] = aim(); balls--; flash = { x: ax, y: ay, t: .3 };
    cans.forEach((q, i) => { if (!q.down && Math.hypot(ax - (q.x + 15), ay - (q.y + 17)) <= 25) knock(i); });
    if (balls === 0 || hits() === 6) { over = true; setTimeout(() => done(hits()), 600); }
  };
  const onKey = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); shoot(); } };
  c.addEventListener('pointerdown', shoot); addEventListener('keydown', onKey);
  const stopLoop = loopMG(dt => {
    t += dt;
    const sky = g.createLinearGradient(0, 0, 0, 150); sky.addColorStop(0, '#16233d'); sky.addColorStop(1, '#2d4a73'); g.fillStyle = sky; g.fillRect(0, 0, 300, 150);
    g.fillStyle = '#6b4423'; g.fillRect(0, 150, 300, 70); g.fillStyle = '#8a5a2b'; g.fillRect(0, 150, 300, 6); g.fillStyle = '#3e2714'; g.fillRect(70, 156, 6, 64); g.fillRect(224, 156, 6, 64);
    g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) g.fillRect((i * 53 + t * 8) % 300, (i * 37 + t * 14) % 150, 1.5, 1.5);
    cans.forEach(q => {
      if (q.down) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 520 * dt; q.rot += dt * 6; if (q.y > 230) return; }
      g.save(); g.translate(q.x + 15, q.y + 17); if (q.down) g.rotate(q.rot);
      g.fillStyle = '#cfd8dc'; g.fillRect(-15, -17, 30, 34); g.fillStyle = '#c62828'; g.fillRect(-15, -6, 30, 12); g.fillStyle = '#90a4ae'; g.fillRect(-15, -17, 30, 3); g.fillRect(-15, 14, 30, 3);
      g.strokeStyle = '#000'; g.lineWidth = 1.5; g.strokeRect(-15, -17, 30, 34); g.restore();
    });
    if (flash) { flash.t -= dt; if (flash.t > 0) { g.strokeStyle = '#ffd740'; g.lineWidth = 3; g.beginPath(); g.arc(flash.x, flash.y, 30 - flash.t * 40, 0, 7); g.stroke(); } }
    if (!over) { const [ax, ay] = aim(); g.strokeStyle = '#ff5252'; g.lineWidth = 2; g.beginPath(); g.arc(ax, ay, 22, 0, 7); g.moveTo(ax - 30, ay); g.lineTo(ax + 30, ay); g.moveTo(ax, ay - 30); g.lineTo(ax, ay + 30); g.stroke(); }
    g.fillStyle = '#fff'; g.font = 'bold 15px Arial'; g.textAlign = 'left'; g.fillText('Bälle: ' + '●'.repeat(Math.max(0, balls)), 8, 20); g.textAlign = 'right'; g.fillText('Dosen: ' + hits() + ' / 6', 292, 20);
  });
  return { stop() { stopLoop(); removeEventListener('keydown', onKey); } };
}
function fangGame(c, g, done) {
  let x = 150, tx = 150, T = 20, sc = 0, sp = 0, items = [], over = false, dir = 0, msg = null;
  const cols = ['#c62828', '#2e7d32', '#1565c0', '#f9a825'];
  const mv = e => { tx = Math.max(28, Math.min(272, bx(c, e))); };
  c.addEventListener('pointermove', mv); c.addEventListener('pointerdown', mv);
  const kd = e => { if (e.key === 'ArrowLeft') dir = -1; if (e.key === 'ArrowRight') dir = 1; if (e.key.startsWith('Arrow')) e.preventDefault(); };
  const ku = e => { if ((e.key === 'ArrowLeft' && dir < 0) || (e.key === 'ArrowRight' && dir > 0)) dir = 0; };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  const stopLoop = loopMG(dt => {
    if (!over) {
      T -= dt; sp -= dt; tx = Math.max(28, Math.min(272, tx + dir * 280 * dt));
      if (sp <= 0) { sp = .5 + Math.random() * .35; items.push({ x: 18 + Math.random() * 264, y: -12, v: 85 + Math.random() * 55, coal: Math.random() < .2, c: cols[Math.floor(Math.random() * 4)] }); }
      x += Math.max(-300 * dt, Math.min(300 * dt, tx - x));
      items = items.filter(it => { it.y += it.v * dt; if (it.y > 182 && it.y < 206 && Math.abs(it.x - x) < 30) { if (it.coal) { sc = Math.max(0, sc - 2); msg = { t: .5, s: '−2', c: '#ff8a80' }; } else { sc++; msg = { t: .4, s: '+1', c: '#b9f6ca' }; } return false; } return it.y < 232; });
      if (T <= 0) { over = true; T = 0; done(sc); }
    }
    const sky = g.createLinearGradient(0, 0, 0, 220); sky.addColorStop(0, '#16233d'); sky.addColorStop(1, '#35527f'); g.fillStyle = sky; g.fillRect(0, 0, 300, 220);
    g.fillStyle = '#eef4f8'; g.fillRect(0, 208, 300, 12);
    items.forEach(it => { if (it.coal) { g.fillStyle = '#263238'; g.beginPath(); g.arc(it.x, it.y, 8, 0, 7); g.fill(); g.fillStyle = '#607d8b'; g.fillRect(it.x - 3, it.y - 4, 3, 2); } else { g.fillStyle = it.c; g.fillRect(it.x - 8, it.y - 8, 16, 16); g.fillStyle = '#ffd84a'; g.fillRect(it.x - 1.5, it.y - 8, 3, 16); g.fillRect(it.x - 8, it.y - 1.5, 16, 3); } });
    g.fillStyle = '#8a5a2b'; g.fillRect(x - 28, 190, 56, 18); g.fillStyle = '#6b4423'; g.fillRect(x - 32, 186, 64, 5); g.fillStyle = '#a97a44'; for (let i = -24; i < 28; i += 8) g.fillRect(x + i, 192, 2, 14);
    g.fillStyle = '#fff'; g.font = 'bold 15px Arial'; g.textAlign = 'left'; g.fillText('Zeit: ' + Math.ceil(T) + ' s', 8, 20); g.textAlign = 'right'; g.fillText('Punkte: ' + sc, 292, 20);
    if (msg && (msg.t -= dt) > 0) { g.fillStyle = msg.c; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText(msg.s, x, 176); }
  });
  return { stop() { stopLoop(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); } };
}

/* ---------- Leiste, Hinweis, Start ---------- */
$('bList').onclick = () => { if ($('start').style.display === 'none') openList(); };
$('bCalc').onclick = () => { if ($('start').style.display === 'none') openCalc(); };
function updateProg() { $('prog').textContent = `${nDone()}/${ORDER.length} ✓ · ${totalPts()} P`; }
function updateHint() {
  const h = $('hint');
  if (!S.intro) { h.textContent = 'Geh zuerst zu Frau Huber.'; h.style.display = ''; return; }
  const o = adjacentIA();
  if (o && !overlayOpen()) { h.textContent = 'Antippen oder Leertaste zum Sprechen'; h.style.display = ''; return; }
  h.style.display = nDone() === 0 ? '' : 'none'; h.textContent = 'Tippe auf einen Stand, um hinzugehen.';
}
if (nDone() > 0 || Object.keys(S.mini).length) { $('bStart').textContent = 'Weiterspielen'; $('bReset').style.display = ''; }
$('bStart').onclick = () => { $('start').style.display = 'none'; updateHint(); };
$('bReset').onclick = () => { S = freshState(); save(); location.reload(); };

drawStatic(); lights = LIGHTS(); layout(); updateProg(); updateHint(); requestAnimationFrame(loop);
window.__game = { MINI, S: () => S, pl, IA, goTo, evalExpr, STATIONS, FINAL, ORDER };
