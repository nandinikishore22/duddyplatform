// crop, turn, flip and recolour an uploaded picture before it becomes the icon

// crop is the part that is kept, size is how much of the icon it fills
export const startEdit = { crop: null, size: 1, turn: 0, flip: false, filter: "none", bright: 0, contrast: 0, sat: 0 };

// a colour change is three rows of [red, green, blue, add], worked on 0 to 255
const gain = (r, g, b) => [[r, 0, 0, 0], [0, g, 0, 0], [0, 0, b, 0]];
const brightness = (v) => gain(v, v, v);
const contrast = (v) => {
  const add = 127.5 * (1 - v);
  return [[v, 0, 0, add], [0, v, 0, add], [0, 0, v, add]];
};
// 0 is grey, 1 leaves the colours as they are
const saturate = (s) => [
  [0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s, 0],
  [0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s, 0],
  [0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s, 0],
];
const sepia = (a) => {
  const brown = [[0.393, 0.769, 0.189], [0.349, 0.686, 0.168], [0.272, 0.534, 0.131]];
  return brown.map((row, i) => [...row.map((value, j) => value * a + (i === j ? 1 - a : 0)), 0]);
};

// one change that does first and then next
function join(first, next) {
  return next.map((row) => {
    const out = [0, 1, 2].map((j) => row[0] * first[0][j] + row[1] * first[1][j] + row[2] * first[2][j]);
    out.push(row[0] * first[0][3] + row[1] * first[1][3] + row[2] * first[2][3] + row[3]);
    return out;
  });
}

export const filters = [
  ["none", "Original", []],
  ["vivid", "Vivid", [saturate(1.4), contrast(1.08)]],
  ["bright", "Bright", [brightness(1.12), contrast(1.04)]],
  ["warm", "Warm", [gain(1.08, 1.01, 0.9)]],
  ["cool", "Cool", [gain(0.92, 1, 1.1)]],
  ["fade", "Fade", [contrast(0.82), brightness(1.08), saturate(0.8)]],
  ["mono", "Mono", [saturate(0), contrast(1.1)]],
  ["sepia", "Sepia", [sepia(0.85)]],
];

// the filter first, then brightness, contrast and saturation. nothing picked gives null
function colourOf(edit) {
  const steps = [...(filters.find(([id]) => id === edit.filter)?.[2] ?? [])];
  if (edit.bright) steps.push(brightness(1 + edit.bright / 100));
  if (edit.contrast) steps.push(contrast(1 + edit.contrast / 100));
  if (edit.sat) steps.push(saturate(1 + edit.sat / 50));
  return steps.length ? steps.reduce(join) : null;
}

function recolour(ctx, size, m) {
  const image = ctx.getImageData(0, 0, size, size);
  const d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    d[i] = m[0][0] * r + m[0][1] * g + m[0][2] * b + m[0][3];
    d[i + 1] = m[1][0] * r + m[1][1] * g + m[1][2] * b + m[1][3];
    d[i + 2] = m[2][0] * r + m[2][1] * g + m[2][2] * b + m[2][3];
  }
  ctx.putImageData(image, 0, 0);
}

// width and height of the picture after its quarter turns
export function turnedSize(img, edit) {
  return edit.turn % 2 === 1 ? [img.naturalHeight, img.naturalWidth] : [img.naturalWidth, img.naturalHeight];
}

// the part that is kept, in pixels of the turned picture
// until one is chosen it is the biggest square in the middle
export function cropOf(img, edit) {
  const [w, h] = turnedSize(img, edit);
  if (!edit.crop) {
    const side = Math.min(w, h);
    return { x: (w - side) / 2, y: (h - side) / 2, w: side, h: side };
  }
  return { x: edit.crop.x * w, y: edit.crop.y * h, w: edit.crop.w * w, h: edit.crop.h * h };
}

// the crop is saved as shares of the picture, so it stays right when the picture is turned
export function withCrop(img, edit, box) {
  const [w, h] = turnedSize(img, edit);
  return { ...edit, crop: { x: box.x / w, y: box.y / h, w: box.w / w, h: box.h / h } };
}

// quarter turn to the right, the crop turns with the picture
export function turnRight(edit) {
  const c = edit.crop;
  return { ...edit, turn: (edit.turn + 1) % 4, crop: c && { x: 1 - c.y - c.h, y: c.x, w: c.h, h: c.w } };
}

// mirrors what is on screen left to right, whatever way the picture is turned
export function flipSides(edit) {
  const c = edit.crop;
  return { ...edit, flip: !edit.flip, turn: (4 - edit.turn) % 4, crop: c && { ...c, x: 1 - c.x - c.w } };
}

// the whole turned picture with its middle at 0,0
function paint(ctx, img, edit) {
  ctx.rotate((edit.turn * Math.PI) / 2);
  ctx.scale(edit.flip ? -1 : 1, 1);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
}

function blank(size, colour) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d", { willReadFrequently: Boolean(colour) });
  ctx.imageSmoothingQuality = "high";
  return [c, ctx];
}

// the square the icon is made from: the cropped part, fitted inside it
export function drawEdited(img, edit, size) {
  const colour = colourOf(edit);
  const [c, ctx] = blank(size, colour);
  const [w, h] = turnedSize(img, edit);
  const box = cropOf(img, edit);
  const scale = (size / Math.max(box.w, box.h)) * (edit.size ?? 1);
  ctx.translate(size / 2, size / 2);
  ctx.scale(scale, scale);
  ctx.translate(w / 2 - box.x - box.w / 2, h / 2 - box.y - box.h / 2);
  ctx.beginPath();
  ctx.rect(box.x - w / 2, box.y - h / 2, box.w, box.h);
  ctx.clip();
  paint(ctx, img, edit);
  if (colour) recolour(ctx, size, colour);
  return c;
}

// where the whole picture sits when it is shown with room around it for the crop frame
export function wholeView(img, edit, size, pad) {
  const [w, h] = turnedSize(img, edit);
  const k = (size - pad * 2) / Math.max(w, h);
  return { w, h, k, left: (size - w * k) / 2, top: (size - h * k) / 2 };
}

export function drawWhole(img, edit, size, pad) {
  const colour = colourOf(edit);
  const [c, ctx] = blank(size, colour);
  const { k } = wholeView(img, edit, size, pad);
  ctx.translate(size / 2, size / 2);
  ctx.scale(k, k);
  paint(ctx, img, edit);
  if (colour) recolour(ctx, size, colour);
  return c;
}

// pixels of the picture that end up across the icon
export function pixelsAcross(img, edit) {
  const box = cropOf(img, edit);
  return Math.round(Math.max(box.w, box.h) / (edit.size ?? 1));
}
