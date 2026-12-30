/**
 * Redraws the Royal Luxury artwork in each template's colours: node scripts/template-art.mjs
 * Shading becomes a dark-to-light ramp; gilded parts (strongly coloured in the originals) keep their gold.
 */
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const art = {
  blush: {
    satin: ["#cf9a9a", "#efcac6", "#fdf1ee"], paper: ["#b98083", "#efcfca", "#fdf0ec"], flowers: ["#a04f5f", "#e79ba3", "#fdeae8"],
    pearls: ["#a87a76", "#efcfc8", "#fffaf7"], seal: ["#5f2a2c", "#b9736b", "#f3c9ba"],
  },
  emerald: {
    satin: ["#03190f", "#0f4a35", "#4f9277"], paper: ["#041d13", "#0f4331", "#1d6249"], flowers: ["#77806a", "#e4e4d0", "#fffef6"],
    pearls: ["#8d8360", "#e9dfc0", "#fffdf2"], seal: ["#4d3208", "#b98a35", "#f6dd95"],
  },
  midnight: {
    satin: ["#050b1b", "#17294f", "#6379a8"], paper: ["#070f22", "#172747", "#273c66"], flowers: ["#53648a", "#c3cfe4", "#fcfdff"],
    pearls: ["#6c7690", "#d3daea", "#ffffff"], seal: ["#4f3d18", "#bfa266", "#f6e8c2"],
  },
  garden: {
    satin: ["#9aa78a", "#d0d9c1", "#f5f7ec"], paper: ["#6f7f60", "#a9b797", "#c9d3ba"], flowers: ["#8d9477", "#f0ecdb", "#fffef9"],
    pearls: ["#8f8c72", "#ebe7d2", "#fffef8"], seal: ["#2f3d25", "#6f8259", "#c5d1ad"],
  },
  heritage: {
    satin: ["#2b0306", "#861a20", "#d65f52"], paper: ["#3a0508", "#7d151b", "#a3272a"], flowers: ["#9a5a20", "#f5d796", "#fffbe9"],
    pearls: ["#94702c", "#f0d596", "#fffbe6"], seal: ["#5a3204", "#c9932c", "#ffe596"],
  },
  // The Khmer templates: scripts/khmer-art.mjs draws the rest of their artwork, and runs after this script.
  angkor: { paper: ["#36101c", "#74262c", "#a04038"], pearls: ["#94602c", "#f2cf94", "#fff8e4"], seal: ["#5a3204", "#cf962f", "#ffe596"] },
  moonlight: { paper: ["#130f30", "#2a235a", "#41387c"], pearls: ["#6f6c93", "#d6d3ea", "#ffffff"], seal: ["#4f3d18", "#c4a45f", "#f8eac4"] },
  sandstone: { paper: ["#a3875a", "#dac49a", "#f0e3c8"], pearls: ["#9b8154", "#ecdcb8", "#fffaf0"], seal: ["#4d2f14", "#96683a", "#d9b27c"] },
  silk: { satin: ["#26041c", "#6a184d", "#b8588e"], paper: ["#2b0620", "#5a1442", "#7f2a60"], pearls: ["#94702c", "#f0d9a6", "#fffbe9"], seal: ["#5a3204", "#c9932c", "#ffe596"] },
};
const files = {
  satin: ["photos/satin.jpg", 2000], paper: ["botanical/envelope-back.webp", 1472], paperFront: ["botanical/envelope-front.webp", 1472],
  flowers: ["botanical/white-spray.webp", 900], pearls: ["botanical/pearls.webp", 552], seal: ["botanical/seal.webp", 400],
};
const names = { satin: "satin", paper: "envelope-back", paperFront: "envelope-front", flowers: "spray", pearls: "pearls", seal: "seal" };

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

for (const [kind, [file, width]] of Object.entries(files)) {
  const { data, info } = await sharp(`src/assets/${file}`).resize({ width }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const light = (i) => (0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]) / 255;
  // Stretch between the artwork's own darkest and brightest areas.
  const seen = [];
  for (let i = 0; i < data.length; i += 4 * 37) if (data[i + 3] > 200) seen.push(light(i));
  seen.sort((a, b) => a - b);
  const [low, high] = [seen[Math.floor(seen.length * 0.02)], seen[Math.floor(seen.length * 0.98)]];
  const gilded = kind === "paper" || kind === "flowers";

  for (const [id, ramps] of Object.entries(art)) {
    const ramp = ramps[kind === "paperFront" ? "paper" : kind];
    if (!ramp) continue;
    const [dark, mid, bright] = ramp.map(rgb);
    const out = Buffer.from(data);
    for (let i = 0; i < data.length; i += 4) {
      if (!data[i + 3]) continue;
      const max = Math.max(data[i], data[i + 1], data[i + 2]);
      const saturation = max ? (max - Math.min(data[i], data[i + 1], data[i + 2])) / max : 0;
      const keep = gilded ? smooth(...(kind === "paper" ? [0.17, 0.25] : [0.3, 0.46]), saturation) : 0;
      const l = Math.min(1, Math.max(0, (light(i) - low) / (high - low)));
      const [from, to, t] = l < 0.55 ? [dark, mid, l / 0.55] : [mid, bright, (l - 0.55) / 0.45];
      for (let c = 0; c < 3; c++) out[i + c] = Math.round((from[c] + (to[c] - from[c]) * t) * (1 - keep) + data[i + c] * keep);
    }
    await mkdir(`src/assets/templates/${id}`, { recursive: true });
    await sharp(out, { raw: info }).webp({ quality: kind === "satin" ? 78 : 82, alphaQuality: 90 }).toFile(`src/assets/templates/${id}/${names[kind]}.webp`);
  }
}
