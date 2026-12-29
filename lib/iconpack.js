// makes the icon pack zip in the browser
// only the sizes that are needed, picked from the team's list

import { artRatio, inkFor, lookOf, photoReach, photoScale, styleColors, styleInk } from "./appicon";

// legacy icon for each screen type
const legacy = [
  ["mdpi", 48],
  ["hdpi", 72],
  ["xhdpi", 96],
  ["xxhdpi", 144],
  ["xxxhdpi", 192],
];

const font = '"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif';

const table = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = table[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function concat(list) {
  const out = new Uint8Array(list.reduce((n, a) => n + a.length, 0));
  let at = 0;
  for (const a of list) {
    out.set(a, at);
    at += a.length;
  }
  return out;
}

// png without alpha channel, ios does not accept alpha in icons
async function encodePng(rgba, w, h) {
  const raw = new Uint8Array((w * 3 + 1) * h);
  for (let y = 0, i = 0, o = 0; y < h; y++) {
    raw[o++] = 0;
    for (let x = 0; x < w; x++, i += 4) {
      raw[o++] = rgba[i];
      raw[o++] = rgba[i + 1];
      raw[o++] = rgba[i + 2];
    }
  }
  const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"));
  const data = new Uint8Array(await new Response(stream).arrayBuffer());
  const chunk = (type, body) => {
    const out = new Uint8Array(12 + body.length);
    const view = new DataView(out.buffer);
    view.setUint32(0, body.length);
    for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
    out.set(body, 8);
    view.setUint32(8 + body.length, crc32(out.subarray(4, 8 + body.length)));
    return out;
  };
  const head = new Uint8Array(13);
  const view = new DataView(head.buffer);
  view.setUint32(0, w);
  view.setUint32(4, h);
  head[8] = 8;
  head[9] = 2;
  return concat([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", data), chunk("IEND", new Uint8Array(0))]);
}

// simple zip, files are stored without compression
export function makeZip(files) {
  const enc = new TextEncoder();
  const d = new Date();
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  const parts = [];
  const central = [];
  let offset = 0;
  for (const file of files) {
    const name = enc.encode(file.name);
    const crc = crc32(file.data);
    const size = file.data.length;
    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(10, time, true);
    lv.setUint16(12, date, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, name.length, true);
    local.set(name, 30);
    const cen = new Uint8Array(46 + name.length);
    const cv = new DataView(cen.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(12, time, true);
    cv.setUint16(14, date, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    cen.set(name, 46);
    parts.push(local, file.data);
    central.push(cen);
    offset += local.length + size;
  }
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, central.reduce((n, c) => n + c.length, 0), true);
  ev.setUint32(16, offset, true);
  return concat([...parts, ...central, end]);
}

function canvas(size) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return c;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image could not be loaded"));
    img.src = src;
  });
}

function glyphImage(inner, ink) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 256 256" fill="${ink}">${inner}</svg>`;
  return loadImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
}

// same looks as styleBackground in appicon.js
// scale below 1 pulls the look into the middle, the part android shows
function paintBackground(ctx, size, scale, look) {
  const c = styleColors(look);
  const at = (x) => size * (0.5 + (x - 0.5) * scale);
  const line = () => {
    const g = ctx.createLinearGradient(at(0.1), at(-0.07), at(0.9), at(1.07));
    g.addColorStop(0, look.colors[0]);
    g.addColorStop(1, look.colors[1]);
    return g;
  };
  if (look.style === "glow") {
    const g = ctx.createRadialGradient(at(0.3), at(0.25), 0, at(0.3), at(0.25), size * 1.026 * scale);
    g.addColorStop(0, c[0]);
    g.addColorStop(0.55, c[1]);
    g.addColorStop(1, c[2]);
    ctx.fillStyle = g;
  } else if (look.style === "badge") {
    ctx.fillStyle = c[1];
  } else {
    ctx.fillStyle = look.gradient ? line() : look.colors[0];
  }
  ctx.fillRect(0, 0, size, size);
  if (look.style === "badge") {
    ctx.fillStyle = look.gradient ? line() : c[0];
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.36 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

// scale 1 fills the icon, 2/3 keeps the art inside the android safe area
// look is the background, art is the icon on top, either can be left out
function paint(size, scale, look, art, ink, depth) {
  const c = canvas(size);
  const ctx = c.getContext("2d");
  if (look) paintBackground(ctx, size, scale, look);
  if (!art) return c;
  if (depth && !art.photo) {
    ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
    ctx.shadowBlur = size * 0.05;
    ctx.shadowOffsetY = size * 0.02;
  }
  if (art.photo) {
    const img = art.photo;
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    const side = Math.min(w, h);
    const d = size * scale;
    const o = (size - d) / 2;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, (w - side) / 2, (h - side) / 2, side, side, o, o, d, d);
  } else if (art.glyph) {
    const d = size * 0.56 * scale * art.ratio;
    const o = (size - d) / 2;
    ctx.drawImage(art.glyph[ink], o, o, d, d);
  } else {
    ctx.fillStyle = ink;
    ctx.font = `700 ${size * 0.56 * scale * art.ratio}px ${font}`;
    ctx.textAlign = "center";
    const m = ctx.measureText(art.letter);
    ctx.fillText(art.letter, size / 2, size / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  }
  return c;
}

// go down in halves so small sizes stay sharp
function resample(src, size) {
  let cur = src;
  while (cur.width / 2 >= size) {
    const half = canvas(cur.width / 2);
    const hx = half.getContext("2d");
    hx.imageSmoothingQuality = "high";
    hx.drawImage(cur, 0, 0, half.width, half.height);
    cur = half;
  }
  if (cur.width === size) return cur;
  const out = canvas(size);
  const ox = out.getContext("2d");
  ox.imageSmoothingQuality = "high";
  ox.drawImage(cur, 0, 0, size, size);
  return out;
}

function rounded(src, size) {
  const out = canvas(size);
  const ctx = out.getContext("2d");
  const r = size * 0.2;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.arcTo(size, 0, size, size, r);
  ctx.arcTo(size, size, 0, size, r);
  ctx.arcTo(0, size, 0, 0, r);
  ctx.arcTo(0, 0, size, 0, r);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(resample(src, size), 0, 0);
  return out;
}

// white shape of an uploaded picture, for the themed icon on android 13
// a logo on a plain background keeps only the logo, any other picture keeps its outline
function photoShape(photo, size, scale) {
  const c = paint(size, scale, null, { photo }, null, false);
  const ctx = c.getContext("2d");
  const image = ctx.getImageData(0, 0, size, size);
  const d = image.data;
  let filled = 0;
  let x0 = size;
  let y0 = size;
  let x1 = 0;
  let y1 = 0;
  for (let p = 0; p < size * size; p++) {
    if (d[p * 4 + 3] < 128) continue;
    filled++;
    const x = p % size;
    const y = (p - x) / size;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  // a picture that is one filled block has a background, its colour is the one along the edge
  const block = filled > 0.7 * (x1 - x0 + 1) * (y1 - y0 + 1);
  const band = Math.max(2, Math.round((x1 - x0) * 0.04));
  const count = new Uint32Array(4096);
  if (block) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x - x0 >= band && x1 - x >= band && y - y0 >= band && y1 - y >= band) continue;
        const i = (y * size + x) * 4;
        if (d[i + 3] >= 128) count[((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4)]++;
      }
    }
  }
  let top = 0;
  for (let k = 1; k < 4096; k++) if (count[k] > count[top]) top = k;
  const back = [(top >> 8) * 17, ((top >> 4) & 15) * 17, (top & 15) * 17];
  const alpha = new Uint8ClampedArray(size * size);
  let kept = 0;
  for (let p = 0; p < size * size && block; p++) {
    const i = p * 4;
    const far = Math.hypot(d[i] - back[0], d[i + 1] - back[1], d[i + 2] - back[2]);
    alpha[p] = d[i + 3] * Math.min(1, Math.max(0, (far - 40) / 60));
    if (alpha[p] > 128) kept++;
  }
  // nothing stands out, or almost everything does, so there is no logo to cut out
  const outline = !block || kept < filled * 0.02 || kept > filled * 0.9;
  for (let p = 0; p < size * size; p++) {
    const i = p * 4;
    d[i] = d[i + 1] = d[i + 2] = 255;
    if (!outline) d[i + 3] = alpha[p];
  }
  ctx.putImageData(image, 0, 0);
  return c;
}

const toPng = (c) => new Promise((done) => c.toBlob(async (blob) => done(new Uint8Array(await blob.arrayBuffer())), "image/png"));

async function toPngNoAlpha(c) {
  if (typeof CompressionStream === "undefined") return toPng(c);
  return encodePng(c.getContext("2d").getImageData(0, 0, c.width, c.height).data, c.width, c.height);
}

export function packSlug(name) {
  const s = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return s || "app";
}

// every icon in the zip: [folder, file, size, what it is for]
// the name of each file says what it is and its size
export function packContents() {
  return [
    ["iOS", "ios/app-store-icon-1024x1024.png", "1024 x 1024 px", "App Store icon"],
    ["iOS", "ios/app-icon-180x180.png", "180 x 180 px", "App icon on the iPhone home screen"],
    ["Android", "android/adaptive-foreground-108dp-1024x1024.png", "108 dp, 1024 x 1024 px", "Adaptive icon, front layer. The art stays inside the middle 66 dp"],
    ["Android", "android/adaptive-background-108dp-1024x1024.png", "108 dp, 1024 x 1024 px", "Adaptive icon, back layer"],
    ["Android", "android/monochrome-foreground-108dp-1024x1024.png", "108 dp, 1024 x 1024 px", "Themed icon on Android 13 and above"],
    ["Android", "android/play-store-icon-512x512.png", "512 x 512 px", "Play Store listing"],
    ...legacy.map(([dpi, px]) => ["Android", `android/legacy-${dpi}-${px}x${px}.png`, `${px} x ${px} px`, `Legacy icon, ${dpi} screens`]),
    ["Android", "android/splash-icon-288dp-1024x1024.png", "288 dp, 1024 x 1024 px", "Splash screen icon. The art stays inside the middle 192 dp circle"],
    ["Web", "web/favicon-32x32.png", "32 x 32 px", "Browser tab"],
    ["Web", "web/apple-touch-icon-180x180.png", "180 x 180 px", "Home screen on iPhone and iPad"],
    ["Web", "web/pwa-icon-192x192.png", "192 x 192 px", "Web app icon"],
    ["Web", "web/pwa-icon-512x512.png", "512 x 512 px", "Web app icon, large"],
  ];
}

function readme({ appName, look, rows }) {
  const [a, b] = look.colors.map((x) => x.toUpperCase());
  const colour = look.gradient
    ? `${a} to ${b} (gradient). Splash screen background: ${a}`
    : look.bare
      ? `none picked. ${a} from the edge of the image is used behind it`
      : `${a} (also the splash screen background)`;
  const lines = [`${appName} icon pack`, "", `App colour: ${colour}`, ""];
  let group = "";
  for (const [name, path, size, use] of rows) {
    if (name !== group) {
      group = name;
      lines.push(`${name.toUpperCase()} (folder: ${path.split("/")[0]})`, "");
    }
    lines.push(`  ${path.split("/")[1]}`, `      Size: ${size}`, `      Use:  ${use}`, "");
  }
  lines.push("The 108 dp and 288 dp icons are 1024 x 1024 px. Android makes the smaller sizes from them.", "");
  return lines.join("\r\n");
}

// icon: { type: "preset" | "letter" | "image", color, color2, fill, style }
// glyph: inner svg of the preset icon, imageUrl: uploaded image
// photo is the picture as a canvas or an image, when there is none it is loaded from imageUrl
export async function buildIconPack({ appName, icon, glyph, imageUrl, photo }) {
  const letter = (appName.trim()[0] || "A").toUpperCase();
  const isPhoto = icon.type === "image" && Boolean(photo || imageUrl);
  const isGlyph = !isPhoto && icon.type === "preset" && Boolean(glyph);
  const look = lookOf(isPhoto ? { ...icon, style: "plain" } : icon);
  const ink = styleInk(look);
  const plain = inkFor(look.colors[0]);
  const depth = look.gradient || look.style !== "plain";

  const art = { letter, ratio: artRatio(look.style) };
  if (isPhoto) art.photo = photo || (await loadImage(imageUrl));
  const layerScale = isPhoto ? photoScale(photoReach(art.photo)) : 2 / 3;
  if (isGlyph) {
    art.glyph = {};
    for (const tone of new Set([ink, plain, "#ffffff"])) art.glyph[tone] = await glyphImage(glyph, tone);
  }

  const full = paint(1024, 1, look, art, ink, depth);
  const foreground = paint(1024, layerScale, null, art, ink, depth);
  const background = paint(1024, 2 / 3, look, null);
  const monochrome = isPhoto ? photoShape(art.photo, 1024, layerScale) : paint(1024, 2 / 3, null, art, "#ffffff", false);
  // splash art goes on the plain app colour, android keeps the middle two thirds
  const splash = paint(1024, layerScale, null, art, plain, false);

  const rows = packContents();
  const files = [];
  const add = (name, data) => files.push({ name, data });

  add("README.txt", new TextEncoder().encode(readme({ appName, look, rows })));

  // ios
  add("ios/app-store-icon-1024x1024.png", await toPngNoAlpha(full));
  add("ios/app-icon-180x180.png", await toPngNoAlpha(resample(full, 180)));

  // android
  add("android/adaptive-foreground-108dp-1024x1024.png", await toPng(foreground));
  add("android/adaptive-background-108dp-1024x1024.png", await toPngNoAlpha(background));
  add("android/monochrome-foreground-108dp-1024x1024.png", await toPng(monochrome));
  add("android/play-store-icon-512x512.png", await toPngNoAlpha(resample(full, 512)));
  for (const [dpi, px] of legacy) add(`android/legacy-${dpi}-${px}x${px}.png`, await toPng(rounded(full, px)));
  add("android/splash-icon-288dp-1024x1024.png", await toPng(splash));

  // web
  add("web/favicon-32x32.png", await toPng(rounded(full, 32)));
  add("web/apple-touch-icon-180x180.png", await toPngNoAlpha(resample(full, 180)));
  add("web/pwa-icon-192x192.png", await toPng(rounded(full, 192)));
  add("web/pwa-icon-512x512.png", await toPng(rounded(full, 512)));

  // every icon in the list has to be in the zip
  const missing = rows.filter((row) => !files.some((file) => file.name === row[1]));
  if (missing.length) throw new Error("icon missing from the pack: " + missing[0][1]);
  return files;
}

export async function downloadIconPack(options) {
  const files = await buildIconPack(options);
  const url = URL.createObjectURL(new Blob([makeZip(files)], { type: "application/zip" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${packSlug(options.appName)}-icons.zip`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return files.length - 1;
}
