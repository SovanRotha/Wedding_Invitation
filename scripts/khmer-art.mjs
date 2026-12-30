/**
 * Draws the artwork of the Khmer templates: node scripts/khmer-art.mjs
 * Run scripts/template-art.mjs first: the seals and the silk start from its recoloured artwork.
 * The Angkor Wat skyline, champei flowers and silk motifs are vector drawings; nothing here comes from a photograph.
 */
import { mkdir, rm } from "node:fs/promises";
import sharp from "sharp";

const n = (v) => +v.toFixed(1);

/* ---------- Angkor Wat, from the west ---------- */

const W = 2400;
const H = 640;
const GROUND = 500;

/** A lotus-bud tower: stacked tiers, each with a cornice and a row of leaf-shaped antefixes. */
function tower(cx, base, width, height, c) {
  const tiers = 9;
  const bud = (t) => (width / 2) * Math.pow(1 - Math.pow(t, 1.7), 0.8);
  let out = "";
  let y = base;
  // The square sanctuary beneath, with a porch.
  const body = height * 0.2;
  out += `<path d="M${n(cx - width * 0.54)} ${y}V${n(y - body)}H${n(cx + width * 0.54)}V${y}Z" fill="${c.fill}"/>`;
  out += pediment(cx, y, width * 0.5, body * 1.18, c);
  y -= body;
  const rise = height * 0.72;
  for (let i = 0; i < tiers; i++) {
    const t0 = 1 - Math.pow(1 - i / tiers, 1.25);
    const t1 = 1 - Math.pow(1 - (i + 1) / tiers, 1.25);
    const [a, b] = [bud(t0), bud(t1)];
    const [y0, y1] = [y - rise * t0, y - rise * t1];
    const lip = (y0 - y1) * 0.22;
    const over = a * 0.07 + 1;
    out += `<path d="M${n(cx - a - over)} ${n(y0)}V${n(y0 - lip)}L${n(cx - (a * 0.45 + b * 0.55))} ${n(y1)}H${n(cx + (a * 0.45 + b * 0.55))}L${n(cx + a + over)} ${n(y0 - lip)}V${n(y0)}Z" fill="${c.fill}"/>`;
    out += `<path d="M${n(cx - a - over)} ${n(y0 - lip)}H${n(cx + a + over)}" stroke="${c.line}" stroke-width="${n(Math.max(0.9, width / 95))}" opacity=".85"/>`;
    const leaves = Math.max(3, 9 - i);
    for (let k = 0; k < leaves; k++) {
      const x = cx + (a + over * 0.4) * (leaves === 1 ? 0 : (k / (leaves - 1)) * 2 - 1);
      const lw = (a * 1.7) / leaves;
      const lh = (y0 - y1) * (k === 0 || k === leaves - 1 ? 1.02 : 0.8);
      out += `<path d="M${n(x - lw / 2)} ${n(y0 - lip)}Q${n(x - lw * 0.42)} ${n(y0 - lip - lh * 0.6)} ${n(x)} ${n(y0 - lip - lh)}Q${n(x + lw * 0.42)} ${n(y0 - lip - lh * 0.6)} ${n(x + lw / 2)} ${n(y0 - lip)}Z" fill="${c.fill}" stroke="${c.line}" stroke-width=".9" stroke-opacity=".55"/>`;
    }
  }
  const tip = y - rise;
  const f = height * 0.085;
  out += `<path d="M${n(cx - f * 0.42)} ${n(tip + 3)}Q${n(cx - f * 0.5)} ${n(tip - f * 0.35)} ${n(cx)} ${n(tip - f)}Q${n(cx + f * 0.5)} ${n(tip - f * 0.35)} ${n(cx + f * 0.42)} ${n(tip + 3)}Z" fill="${c.fill}" stroke="${c.line}" stroke-width=".9"/>`;
  return out;
}

/** A doorway under a pointed, flame-edged gable. */
function pediment(cx, base, width, height, c) {
  const a = width / 2;
  const eave = base - height * 0.52;
  return (
    `<path d="M${n(cx - a)} ${base}V${n(eave)}Q${n(cx - a * 1.16)} ${n(eave - height * 0.1)} ${n(cx - a * 0.86)} ${n(eave - height * 0.13)}Q${n(cx - a * 0.3)} ${n(eave - height * 0.22)} ${n(cx)} ${n(base - height)}Q${n(cx + a * 0.3)} ${n(eave - height * 0.22)} ${n(cx + a * 0.86)} ${n(eave - height * 0.13)}Q${n(cx + a * 1.16)} ${n(eave - height * 0.1)} ${n(cx + a)} ${n(eave)}V${base}Z" fill="${c.fill}" stroke="${c.line}" stroke-width="1.1" stroke-opacity=".9"/>` +
    `<path d="M${n(cx - a * 0.3)} ${base}V${n(eave + height * 0.06)}H${n(cx + a * 0.3)}V${base}Z" fill="${c.door}"/>` +
    `<path d="M${n(cx - a * 0.8)} ${n(eave)}H${n(cx + a * 0.8)}" stroke="${c.line}" stroke-width=".9" opacity=".7"/>`
  );
}

/** A long gallery: plinth, colonnade and a curved roof with a comb of finials. */
function gallery(x0, x1, base, height, c, step = 15) {
  const roof = base - height * 0.58;
  const top = base - height;
  let out = `<path d="M${x0} ${base}V${n(roof)}Q${n(x0 + 3)} ${n(top + 2)} ${n(x0 + 12)} ${n(top)}H${n(x1 - 12)}Q${n(x1 - 3)} ${n(top + 2)} ${x1} ${n(roof)}V${base}Z" fill="${c.fill}"/>`;
  out += `<path d="M${x0 - 3} ${n(roof)}H${x1 + 3}M${x0 - 4} ${n(base - 5)}H${x1 + 4}M${x0 + 10} ${n(top)}H${x1 - 10}" stroke="${c.line}" stroke-width="1.1" opacity=".8"/>`;
  for (let x = x0 + step * 0.8; x < x1 - step * 0.6; x += step) out += `<path d="M${n(x)} ${n(roof + 4)}h${n(step * 0.5)}V${n(base - 7)}h${n(-step * 0.5)}Z" fill="${c.door}"/>`;
  for (let x = x0 + 14; x < x1 - 12; x += 8) out += `<path d="M${n(x)} ${n(top)}l2-5 2 5Z" fill="${c.fill}" stroke="${c.line}" stroke-width=".5" stroke-opacity=".6"/>`;
  return out;
}

function terrace(cx, half, base, height, c) {
  let out = `<path d="M${n(cx - half - height * 0.3)} ${base}L${n(cx - half)} ${n(base - height)}H${n(cx + half)}L${n(cx + half + height * 0.3)} ${base}Z" fill="${c.fill}"/>`;
  for (const t of [0.2, 0.4, 0.65, 0.98]) {
    const e = half + height * 0.3 * (1 - t);
    out += `<path d="M${n(cx - e)} ${n(base - height * t)}H${n(cx + e)}" stroke="${c.line}" stroke-width="${t > 0.9 ? 1.4 : 0.8}" opacity="${t > 0.9 ? 0.9 : 0.45}"/>`;
  }
  return out;
}

function stairs(cx, width, base, height, c) {
  let out = `<path d="M${n(cx - width * 0.66)} ${base}L${n(cx - width / 2)} ${n(base - height)}H${n(cx + width / 2)}L${n(cx + width * 0.66)} ${base}Z" fill="${c.fill}" stroke="${c.line}" stroke-width=".9" stroke-opacity=".7"/>`;
  for (let i = 1; i < 8; i++) out += `<path d="M${n(cx - width * (0.5 + 0.16 * (1 - i / 8)) + 3)} ${n(base - (height * i) / 8)}H${n(cx + width * (0.5 + 0.16 * (1 - i / 8)) - 3)}" stroke="${c.line}" stroke-width=".6" opacity=".45"/>`;
  return out;
}

/** A sugar palm: tall bare trunk, round head of fan leaves. */
function palm(x, base, height, c, lean = 0) {
  const [tx, ty] = [x + lean, base - height];
  const r = height * 0.17;
  let out = `<path d="M${n(x - height * 0.014)} ${base}Q${n(x + lean * 0.2)} ${n(base - height * 0.5)} ${n(tx - 1.5)} ${n(ty)}H${n(tx + 1.5)}Q${n(x + lean * 0.2 + height * 0.02)} ${n(base - height * 0.5)} ${n(x + height * 0.014)} ${base}Z" fill="${c.tree}"/>`;
  for (let i = 0; i < 15; i++) {
    const a = ((-205 + i * 16.4) * Math.PI) / 180;
    const len = r * (0.82 + 0.18 * Math.sin(i * 2.7));
    const [ex, ey] = [tx + Math.cos(a) * len * 0.55, ty + Math.sin(a) * len * 0.55];
    let fan = `M${n(tx)} ${n(ty)}L${n(ex)} ${n(ey)}`;
    for (let k = -3; k <= 3; k++) {
      const b = a + k * 0.3;
      fan += `L${n(ex + Math.cos(b) * len * 0.52)} ${n(ey + Math.sin(b) * len * 0.52)}L${n(ex + Math.cos(b + 0.15) * len * 0.3)} ${n(ey + Math.sin(b + 0.15) * len * 0.3)}`;
    }
    out += `<path d="${fan}Z" fill="${c.tree}"/>`;
  }
  return out;
}

function bushes(x0, x1, base, size, c, seed) {
  let out = "";
  let s = seed;
  for (let x = x0; x < x1; x += size * 0.5) {
    s = (s * 16807) % 2147483647;
    const r = size * (0.5 + (s % 100) / 150);
    out += `<ellipse cx="${n(x)}" cy="${n(base - r * 0.35)}" rx="${n(r)}" ry="${n(r * 0.78)}" fill="${c.tree}"/>`;
  }
  return out;
}

function temple(p) {
  const c = { fill: p.front, line: p.line, door: p.door, tree: p.tree };
  const far = { fill: p.back, line: p.line, door: p.door, tree: p.tree };
  const cx = W / 2;
  const mirror = (draw) => draw(-1) + draw(1);
  const span = (s, a, b) => (s < 0 ? [cx - b, cx - a] : [cx + a, cx + b]);
  return [
    bushes(0, 700, GROUND, 34, { tree: p.farTree }, 7), bushes(1700, 2420, GROUND, 34, { tree: p.farTree }, 11),
    // The rear pair of corner towers, then the third level with the front pair and the central tower.
    mirror((s) => tower(cx + s * 118, GROUND - 150, 74, 192, far)),
    terrace(cx, 262, GROUND - 82, 68, far),
    tower(cx, GROUND - 146, 108, 318, c),
    mirror((s) => tower(cx + s * 226, GROUND - 138, 86, 226, c)),
    mirror((s) => gallery(...span(s, 48, 190), GROUND - 142, 42, c, 13)),
    stairs(cx, 54, GROUND - 82, 66, c), mirror((s) => stairs(cx + s * 226, 40, GROUND - 82, 60, c)),
    // Second level.
    terrace(cx, 372, GROUND - 46, 38, c),
    mirror((s) => gallery(...span(s, 34, 366), GROUND - 80, 34, c, 13)),
    pediment(cx, GROUND - 80, 74, 66, c), mirror((s) => pediment(cx + s * 366, GROUND - 78, 50, 58, c)),
    // The outer gallery with its bas-reliefs, its gates and corner pavilions.
    terrace(cx, 610, GROUND, 22, c),
    mirror((s) => gallery(...span(s, 40, 596), GROUND - 20, 48, c, 16)),
    mirror((s) => pediment(cx + s * 596, GROUND - 18, 74, 88, c)), mirror((s) => pediment(cx + s * 140, GROUND - 18, 58, 78, c)),
    pediment(cx, GROUND - 18, 108, 112, c), stairs(cx, 96, GROUND, 20, c),
    bushes(0, 560, GROUND + 4, 24, c, 23), bushes(1850, 2420, GROUND + 4, 24, c, 31),
    palm(500, GROUND, 250, c, 14), palm(424, GROUND, 190, c, -10), palm(250, GROUND, 292, c, 18), palm(120, GROUND, 214, c, -12),
    palm(1908, GROUND, 262, c, -12), palm(1990, GROUND, 196, c, 10), palm(2160, GROUND, 300, c, -20), palm(2300, GROUND, 220, c, 12),
  ].join("");
}

function skyline(p) {
  const art = temple(p);
  let ripples = "";
  let s = 5;
  for (let i = 0; i < 90; i++) {
    s = (s * 48271) % 2147483647;
    const y = GROUND + 8 + ((s % 1000) / 1000) ** 1.2 * (H - GROUND - 12);
    const x = (s >> 7) % W;
    const w = 30 + (y - GROUND) * 1.4;
    ripples += `<path d="M${x} ${n(y)}q${n(w / 2)} -2.500 ${n(w)} 0" stroke="${p.ripple}" stroke-width="${n(0.8 + (y - GROUND) / 90)}" opacity=".5"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" fill="none" stroke-linejoin="round">
<defs><linearGradient id="w" x1="0" y1="${GROUND}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop stop-color="${p.water[0]}"/><stop offset="1" stop-color="${p.water[1]}"/></linearGradient>
<linearGradient id="f" x1="0" y1="${GROUND}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
<mask id="m"><rect y="${GROUND}" width="${W}" height="${H - GROUND}" fill="url(#f)"/></mask></defs>
${art}
<rect y="${GROUND}" width="${W}" height="${H - GROUND}" fill="url(#w)"/>
<g mask="url(#m)"><g transform="translate(0 ${GROUND * 1.42}) scale(1 -.42)">${art}</g></g>
${ripples}
<path d="M0 ${GROUND + 1}H${W}" stroke="${p.line}" stroke-width="1.500" opacity=".6"/></svg>`;
}

const scenes = {
  angkor: { front: "#3b1220", back: "#6b2430", line: "#e8a54a", door: "#1f0810", tree: "#2c0d19", farTree: "#6d2932", water: ["#b8512f", "#3a1024"], ripple: "#ffd487" },
  moonlight: { front: "#161136", back: "#2f285f", line: "#d9bd77", door: "#0a0720", tree: "#100c2c", farTree: "#2c2559", water: ["#3c3372", "#100c2c"], ripple: "#e9ddb4" },
  sandstone: { front: "#e3cda4", back: "#eddcba", line: "#94703a", door: "#b8955c", tree: "#cfb88c", farTree: "#e9dabd", water: ["#efe0c2", "#f6ecd8"], ripple: "#b8955c" },
};

for (const [id, palette] of Object.entries(scenes)) {
  await mkdir(`src/assets/templates/${id}`, { recursive: true });
  await sharp(Buffer.from(skyline(palette))).webp({ quality: 84, alphaQuality: 90 }).toFile(`src/assets/templates/${id}/skyline.webp`);
}

/* ---------- The temple alone, in gold, for the head of the card ---------- */

const crests = { angkor: ["#f7e3bd", "#a8672a"], moonlight: ["#f1e8cf", "#8f7440"], sandstone: ["#f3e4c4", "#8a6a38"], silk: ["#f7e6c0", "#a3761f"] };
for (const [id, [fill, line]] of Object.entries(crests)) {
  const art = temple({ front: fill, back: fill, line, door: line, tree: "none", farTree: "none" });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="560 20 1280 490" width="900" height="345" fill="none" stroke-linejoin="round">${art.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${n(w * 1.7)}"`)}</svg>`;
  await mkdir(`src/assets/templates/${id}`, { recursive: true });
  await sharp(Buffer.from(svg)).webp({ quality: 86, alphaQuality: 92 }).toFile(`src/assets/templates/${id}/crest.webp`);
}

/* ---------- Champei (frangipani) in a corner spray ---------- */

/** One pinwheel petal, pointing up from the origin, 100 units long. */
const PETAL = "M0 0C-13 -16 -36 -40 -33 -72C-31 -92 -14 -103 4 -101C25 -98 35 -78 30 -56C26 -36 12 -16 0 0Z";

function flower(x, y, size, turn, id) {
  const k = size / 100;
  const petal = (i) => `<g transform="rotate(${i * 72})"><path d="${PETAL}" fill="url(#${id}p)"/><path d="${PETAL}" fill="url(#${id}s)"/><path d="M0 -4C-4 -30 -3 -60 4 -90" stroke="url(#${id}v)" stroke-width="1.400" opacity=".5"/><path d="M30 -56C35 -78 25 -98 4 -101" stroke="#fff" stroke-width="2.200" opacity=".7"/></g>`;
  // The first petal tucks over the last, as they do in life.
  return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})" filter="url(#drop)">${[0, 1, 2, 3, 4].map(petal).join("")}<g clip-path="url(#tuck)">${petal(0)}</g><circle r="7" fill="url(#${id}c)"/></g>`;
}

function leaf(x, y, length, turn, p) {
  const l = length;
  const w = l * 0.17;
  let veins = "";
  for (let i = 1; i < 9; i++) veins += `M0 ${n(-l * i * 0.105)}L${n(w * 0.8 * Math.sin((i / 9) * Math.PI) + 2)} ${n(-l * i * 0.105 - w * 0.4)}M0 ${n(-l * i * 0.105)}L${n(-w * 0.8 * Math.sin((i / 9) * Math.PI) - 2)} ${n(-l * i * 0.105 - w * 0.4)}`;
  return `<g transform="translate(${x} ${y}) rotate(${turn})" filter="url(#drop)"><path d="M0 0C${n(-w * 1.3)} ${n(-l * 0.3)} ${n(-w * 1.2)} ${n(-l * 0.72)} 0 ${-l}C${n(w * 1.2)} ${n(-l * 0.72)} ${n(w * 1.3)} ${n(-l * 0.3)} 0 0Z" fill="url(#leaf)"/><path d="M0 0C${n(w * 1.3)} ${n(-l * 0.3)} ${n(w * 1.2)} ${n(-l * 0.72)} 0 ${-l}Z" fill="#000" opacity=".12"/><path d="M0 0V${-l * 0.97}${veins}" stroke="${p.vein}" stroke-width="1.600" opacity=".75"/></g>`;
}

function bud(x, y, length, turn, id) {
  const l = length;
  return `<g transform="translate(${x} ${y}) rotate(${turn})" filter="url(#drop)"><path d="M0 ${l * 0.5}V0" stroke="url(#leaf)" stroke-width="6"/><path d="M0 4C${-l * 0.2} ${-l * 0.2} ${-l * 0.2} ${-l * 0.7} 0 ${-l}C${l * 0.2} ${-l * 0.7} ${l * 0.2} ${-l * 0.2} 0 4Z" fill="url(#${id}b)"/><path d="M${-l * 0.05} ${-l * 0.02}C${-l * 0.12} ${-l * 0.4} ${l * 0.1} ${-l * 0.6} 0 ${-l}" stroke="#000" stroke-width="1.500" opacity=".18"/></g>`;
}

function spray(p) {
  const id = "a";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" fill="none" stroke-linecap="round"><defs>
<filter id="drop" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur in="SourceAlpha" stdDeviation="7"/><feOffset dx="5" dy="9" result="b"/><feFlood flood-color="${p.shadow}" flood-opacity=".42"/><feComposite in2="b" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="tuck"><path d="M0 0L-3 -110H-60V0Z"/></clipPath>
<radialGradient id="ap" cx="0" cy="0" r="104" gradientUnits="userSpaceOnUse"><stop offset=".04" stop-color="${p.heart}"/><stop offset=".3" stop-color="${p.throat}"/><stop offset=".62" stop-color="${p.petal}"/><stop offset="1" stop-color="${p.edge}"/></radialGradient>
<linearGradient id="as" x1="-34" y1="-50" x2="32" y2="-58" gradientUnits="userSpaceOnUse"><stop stop-color="${p.shade}" stop-opacity=".6"/><stop offset=".4" stop-color="${p.shade}" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".28"/></linearGradient>
<linearGradient id="av" x1="0" y1="0" x2="0" y2="-90" gradientUnits="userSpaceOnUse"><stop stop-color="${p.shade}"/><stop offset="1" stop-color="${p.shade}" stop-opacity="0"/></linearGradient>
<radialGradient id="ac"><stop stop-color="${p.shade}"/><stop offset="1" stop-color="${p.heart}" stop-opacity="0"/></radialGradient>
<linearGradient id="ab" x1="0" y1="1" x2="0" y2="0"><stop stop-color="${p.throat}"/><stop offset="1" stop-color="${p.edge}"/></linearGradient>
<linearGradient id="leaf" x1="0" y1="1" x2="0" y2="0"><stop stop-color="${p.leaf[0]}"/><stop offset="1" stop-color="${p.leaf[1]}"/></linearGradient></defs>
<g transform="translate(52 4) scale(.92)">${leaf(250, 640, 430, 6, p)}${leaf(300, 660, 420, 38, p)}${leaf(330, 720, 420, 72, p)}${leaf(180, 620, 330, -22, p)}${leaf(360, 800, 330, 98, p)}
${bud(470, 440, 92, 28, id)}${bud(540, 510, 84, 48, id)}${bud(420, 385, 74, 12, id)}
${flower(545, 640, 104, 20, id)}${flower(330, 440, 112, -14, id)}${flower(130, 470, 104, 30, id)}${flower(600, 790, 96, -30, id)}
${flower(400, 600, 138, 8, id)}${flower(215, 625, 150, -20, id)}${flower(430, 790, 134, 44, id)}${flower(245, 795, 156, 12, id)}${flower(80, 760, 128, -8, id)}</g>
</svg>`;
}

const flowers = {
  angkor: { heart: "#f39a1e", throat: "#ffc658", petal: "#ffe3c4", edge: "#f59a86", shade: "#b6432f", shadow: "#2a0612", leaf: ["#3c4a20", "#7d8a3a"], vein: "#d3c877" },
  moonlight: { heart: "#f0b429", throat: "#ffe48c", petal: "#fffdf3", edge: "#f1efff", shade: "#8077b5", shadow: "#06041a", leaf: ["#1f3d3c", "#4d7a6c"], vein: "#b5d2b8" },
  sandstone: { heart: "#eeb02c", throat: "#ffe08a", petal: "#fffcf0", edge: "#fffaf0", shade: "#c39a5a", shadow: "#6d5027", leaf: ["#66703a", "#a3aa68"], vein: "#dfdfae" },
  silk: { heart: "#f0a81f", throat: "#ffdb78", petal: "#fffaf0", edge: "#fbdcea", shade: "#b0517f", shadow: "#1b0213", leaf: ["#2f4524", "#74883f"], vein: "#cfcf80" },
};
for (const [id, palette] of Object.entries(flowers)) {
  await mkdir(`src/assets/templates/${id}`, { recursive: true });
  await sharp(Buffer.from(spray(palette))).webp({ quality: 84, alphaQuality: 90 }).toFile(`src/assets/templates/${id}/spray.webp`);
}

/* ---------- Woven silk: gold diamond lattice with four-petalled blossoms, over satin ---------- */

{
  const tile = 150;
  const blossom = (x, y, k) => {
    let out = "";
    for (let a = 0; a < 360; a += 90) out += `<path transform="translate(${x} ${y}) rotate(${a}) scale(${k})" d="M0 -3C-9 -10 -9 -20 0 -30C9 -20 9 -10 0 -3Z"/><path transform="translate(${x} ${y}) rotate(${a + 45}) scale(${k})" d="M0 -5C-3.500 -9 -3.500 -14 0 -19C3.500 -14 3.500 -9 0 -5Z"/>`;
    return out;
  };
  const h = tile / 2;
  const motif = `<g fill="#fff">${blossom(h, h, 1)}${[[0, 0], [tile, 0], [0, tile], [tile, tile]].map(([x, y]) => blossom(x, y, 0.62)).join("")}</g>
<g stroke="#fff" fill="none"><path stroke-width="2" d="M${h} 2L${tile - 2} ${h}L${h} ${tile - 2}L2 ${h}Z"/><path stroke-width="1" d="M${h} 13L${tile - 13} ${h}L${h} ${tile - 13}L13 ${h}Z"/><path stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round" d="M${h} 8L${tile - 8} ${h}L${h} ${tile - 8}L8 ${h}Z"/></g>`;
  const base = await sharp("src/assets/templates/silk/satin.webp").removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = base.info;
  const weave = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><pattern id="t" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse">${motif}</pattern></defs><rect width="100%" height="100%" fill="url(#t)"/></svg>`)).ensureAlpha().raw().toBuffer();
  const shade = await sharp("src/assets/photos/satin.jpg").resize(width, height).greyscale().normalise().raw().toBuffer();
  const out = Buffer.from(base.data);
  for (let i = 0; i < width * height; i++) {
    const a = (weave[i * 4 + 3] / 255) * 0.72;
    const l = 0.22 + (shade[i] / 255) * 0.86;
    [232, 184, 92].forEach((g, c) => (out[i * 3 + c] = Math.min(255, Math.round(out[i * 3 + c] * (1 - a) + g * l * a))));
  }
  await sharp(out, { raw: base.info }).webp({ quality: 78 }).toFile("src/assets/templates/silk/brocade.webp");
  await rm("src/assets/templates/silk/satin.webp");
}

/* ---------- Wax seals pressed with the three towers ---------- */

{
  const bud3 = (cx, base, w, h) => `M${cx - w / 2} ${base}C${cx - w * 0.62} ${base - h * 0.45} ${cx - w * 0.2} ${base - h * 0.8} ${cx} ${base - h}C${cx + w * 0.2} ${base - h * 0.8} ${cx + w * 0.62} ${base - h * 0.45} ${cx + w / 2} ${base}Z`;
  const relief = `${bud3(200, 218, 40, 92)}${bud3(156, 222, 30, 62)}${bud3(244, 222, 30, 62)}M128 226H272V236H128ZM116 242H284V252H116ZM190 252V242H210V252Z`;
  const bands = "M184 204H216M186 190H214M189 176H211M192 162H208M143 210H169M145 198H167M149 186H163M231 210H257M233 198H255M237 186H251";
  const seals = { angkor: ["#ffe596", "#cf962f", "#6b3d06"], moonlight: ["#fbf0d0", "#c4a45f", "#5b471d"], sandstone: ["#e2bd8a", "#96683a", "#4d2f14"], silk: ["#ffe596", "#c9932c", "#633806"] };
  for (const [id, [light, mid, dark]] of Object.entries(seals)) {
    const press = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><defs><radialGradient id="d" cx=".38" cy=".32" r=".8"><stop stop-color="${light}" stop-opacity=".95"/><stop offset=".35" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient><filter id="s"><feGaussianBlur stdDeviation="1.400"/></filter></defs>
<circle cx="200" cy="200" r="122" fill="${mid}"/><circle cx="200" cy="200" r="122" fill="url(#d)" opacity=".5"/>
<path d="${relief}" fill="${dark}" transform="translate(3.500 4)" filter="url(#s)" opacity=".85"/><path d="${relief}" fill="${light}" transform="translate(-2 -2.500)" filter="url(#s)"/><path d="${relief}" fill="${mid}"/><path d="${bands}" stroke="${dark}" stroke-width="2.200" opacity=".6"/><path d="${bands}" stroke="${light}" stroke-width="1.400" transform="translate(0 2)" opacity=".7"/>
<path d="M150 282Q200 300 250 282" stroke="${dark}" stroke-width="3" fill="none" opacity=".6"/><path d="M150 280Q200 298 250 280" stroke="${light}" stroke-width="2" fill="none" opacity=".8"/></svg>`;
    const file = `src/assets/templates/${id}/seal.webp`;
    const pressed = await sharp(await sharp(file).png().toBuffer()).composite([{ input: Buffer.from(press) }]).webp({ quality: 86 }).toBuffer();
    await sharp(pressed).toFile(file);
  }
}
