// colours and icons a developer can pick for an app icon

export const palette = ["#483faa", "#7c6cf0", "#2563eb", "#0891b2", "#059669", "#65a30d", "#ca8a04", "#ea580c", "#dc2626", "#db2777", "#9333ea", "#1f2937"];

export const iconNames = [
  "shopping-cart", "shopping-bag", "heart", "star", "house", "message-circle", "calendar", "camera",
  "music", "book-open", "map-pin", "zap", "user", "circle-check", "clock", "wallet",
  "dumbbell", "utensils", "graduation-cap", "truck", "globe", "bell", "scissors", "play",
  "rocket", "sparkles", "flame", "leaf", "crown", "gift", "gamepad-2", "coffee", "plane", "paw-print",
];

// background styles for the icon
export const iconStyles = [
  ["gradient", "Gradient"],
  ["glow", "Glow"],
  ["badge", "Badge"],
  ["flat", "Flat"],
];

export const isIconStyle = (value) => iconStyles.some(([id]) => id === value);

export const isHexColor = (value) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

export const isPackageName = (value) => typeof value === "string" && /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(value);

export function defaultPackage(name) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  return "com.duddy." + (!slug ? "app" : /^[0-9]/.test(slug) ? "app" + slug : slug);
}

export function toRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

export function toHex(r, g, b) {
  return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

export function toHsv(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return [h, max ? d / max : 0, max];
}

export function fromHsv(h, s, v) {
  const f = (n) => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))));
  };
  return [f(5), f(3), f(1)];
}

// lighter shade when amount is above 0, darker when below
export function shade(hex, amount) {
  const target = amount > 0 ? 255 : 0;
  const t = Math.abs(amount);
  return toHex(...toRgb(hex).map((x) => Math.round(x + (target - x) * t)));
}

// colours each style is made of
export function styleColors(hex, style) {
  if (style === "gradient") return [shade(hex, 0.28), shade(hex, -0.22)];
  if (style === "glow") return [shade(hex, 0.4), hex, shade(hex, -0.25)];
  if (style === "badge") return [shade(hex, 0.16), shade(hex, -0.3)];
  return [hex];
}

// css background for the preview
export function styleBackground(hex, style) {
  const c = styleColors(hex, style);
  if (style === "gradient") return { backgroundImage: `linear-gradient(145deg, ${c[0]}, ${c[1]})` };
  if (style === "glow") return { backgroundImage: `radial-gradient(circle at 30% 25%, ${c[0]}, ${c[1]} 55%, ${c[2]})` };
  if (style === "badge") return { backgroundColor: c[1], backgroundImage: `radial-gradient(circle closest-side, ${c[0]} 72%, transparent 73%)` };
  return {};
}

// the art is a little smaller inside the badge circle
export const artRatio = (style) => (style === "badge" ? 0.85 : 1);

export const styleInk = (hex, style) => inkFor(style === "badge" ? shade(hex, 0.16) : hex);

// true when an uploaded picture fills its corners, a round mask would cut those
export function fillsCorners(img) {
  const c = document.createElement("canvas");
  c.width = c.height = 24;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0, 24, 24);
  const data = ctx.getImageData(0, 0, 24, 24).data;
  return [0, 23, 23 * 24, 24 * 24 - 1].some((i) => data[i * 4 + 3] > 128);
}

// android shows the middle 66dp of the 108dp layer on every phone
// a picture that fills its corners is made smaller so a round mask does not cut it
export const photoScale = (solid) => (solid ? 66 / 108 / Math.SQRT2 : 66 / 108);

// white on dark colours, dark on very light colours
export function inkFor(hex) {
  const [r, g, b] = toRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.72 ? "#1b1b1f" : "#ffffff";
}
