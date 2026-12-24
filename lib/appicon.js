// colours and icons a developer can pick for an app icon

export const palette = ["#483faa", "#7c6cf0", "#2563eb", "#0891b2", "#059669", "#65a30d", "#ca8a04", "#ea580c", "#dc2626", "#db2777", "#9333ea", "#1f2937"];

export const iconNames = [
  "shopping-cart", "shopping-bag", "store", "tag", "gift", "wallet", "rupee", "coins", "receipt", "diamond", "shirt", "dress", "sneaker",
  "utensils", "pizza", "burger", "coffee", "ice-cream", "cake", "cookie", "bowl", "cooking", "carrot", "plane", "car", "taxi", "bus",
  "train", "scooter", "bicycle", "truck", "map-pin", "compass", "suitcase", "mountains", "tent", "bed", "globe", "heart", "heartbeat",
  "stethoscope", "first-aid", "pill", "tooth", "dumbbell", "yoga", "run", "lotus", "baby", "gamepad-2", "music", "headphones", "guitar",
  "film", "tv", "camera", "palette", "trophy", "cricket", "football", "basketball", "popcorn", "confetti", "balloon", "ticket", "play",
  "graduation-cap", "book-open", "books", "pencil", "briefcase", "chart", "bank", "calculator", "calendar", "clock", "circle-check",
  "message-circle", "envelope", "phone", "megaphone", "newspaper", "code", "robot", "brain", "lightbulb", "key", "shield", "wrench",
  "scissors", "house", "buildings", "user", "bell", "paw-print", "dog", "cat", "bird", "fish", "butterfly", "leaf", "plant", "tree",
  "flower", "sun", "moon", "drop", "flame", "zap", "sparkles", "star", "crown", "rocket", "planet", "atom", "flask", "ghost", "umbrella",
];

// how the picked icon is drawn
export const iconWeights = [
  ["duotone", "Two tone"],
  ["fill", "Filled"],
  ["bold", "Outline"],
];

export const weightOf = (icon) => (iconWeights.some(([id]) => id === icon.weight) ? icon.weight : "duotone");

// two colour backgrounds a developer can pick
export const gradients = [
  ["#6d5df6", "#483faa"], ["#7c3aed", "#db2777"], ["#2563eb", "#06b6d4"], ["#0891b2", "#34d399"], ["#059669", "#a3e635"], ["#f59e0b", "#ef4444"],
  ["#f97316", "#db2777"], ["#ef4444", "#7f1d1d"], ["#ec4899", "#8b5cf6"], ["#4f46e5", "#0ea5e9"], ["#334155", "#0f172a"], ["#0f172a", "#483faa"],
];

// looks for the icon background, on top of the colour
export const iconStyles = [
  ["plain", "Plain"],
  ["glow", "Glow"],
  ["badge", "Badge"],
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

// colour halfway between two colours
export function mix(a, b) {
  const y = toRgb(b);
  return toHex(...toRgb(a).map((v, i) => Math.round((v + y[i]) / 2)));
}

// second colour that goes well with the first, used when gradient is switched on
export function partnerColor(hex) {
  const [h, s, v] = toHsv(...toRgb(hex));
  return s < 0.08 ? shade(hex, v > 0.5 ? -0.45 : 0.45) : toHex(...fromHsv((h + 40) % 360, s, v));
}

// what the background of an icon is made of
// colors holds the same colour twice when the fill is solid
// bare is an uploaded picture with no colour picked, it sits on the colour of its own edge
export function lookOf(icon) {
  const bare = icon.type === "image" && icon.fill === "none";
  const first = bare ? icon.edge || "#ffffff" : icon.color;
  const gradient = !bare && icon.fill === "gradient" && isHexColor(icon.color2);
  return { style: isIconStyle(icon.style) ? icon.style : "plain", gradient, bare, colors: [first, gradient ? icon.color2 : first] };
}

// colours each style is made of
export function styleColors({ style, gradient, colors: [a, b] }) {
  if (style === "glow") return gradient ? [shade(a, 0.3), a, b] : [shade(a, 0.4), a, shade(a, -0.25)];
  if (style === "badge") return gradient ? [a, shade(mix(a, b), -0.5)] : [shade(a, 0.16), shade(a, -0.3)];
  return [a, b];
}

export const fillLine = ([a, b]) => `linear-gradient(145deg, ${a}, ${b})`;

// css background for the preview
export function styleBackground(look) {
  const c = styleColors(look);
  if (look.style === "glow") return { backgroundImage: `radial-gradient(circle at 30% 25%, ${c[0]}, ${c[1]} 55%, ${c[2]})` };
  if (look.style === "badge") {
    return look.gradient
      ? { backgroundColor: c[1], backgroundImage: `radial-gradient(circle closest-side, transparent 72%, ${c[1]} 73%), ${fillLine(look.colors)}` }
      : { backgroundColor: c[1], backgroundImage: `radial-gradient(circle closest-side, ${c[0]} 72%, transparent 73%)` };
  }
  return look.gradient ? { backgroundImage: fillLine(look.colors) } : {};
}

// the art is a little smaller inside the badge circle
export const artRatio = (style) => (style === "badge" ? 0.85 : 1);

// colour of the letter or icon on top
export function styleInk({ style, gradient, colors: [a, b] }) {
  if (gradient) return inkFor(mix(a, b));
  return inkFor(style === "badge" ? shade(a, 0.16) : a);
}

// how far an uploaded picture reaches from its middle
// 1 means it touches the sides, 1.41 means it fills the corners
export function photoReach(img) {
  const n = 64;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0, n, n);
  const data = ctx.getImageData(0, 0, n, n).data;
  let far = 0;
  for (let p = 0; p < n * n; p++) {
    if (data[p * 4 + 3] < 128) continue;
    const x = Math.abs((p % n) + 0.5 - n / 2) + 0.5;
    const y = Math.abs(Math.floor(p / n) + 0.5 - n / 2) + 0.5;
    far = Math.max(far, Math.hypot(x, y));
  }
  return Math.min(Math.SQRT2, Math.max(1, far / (n / 2)));
}

// colour along the edge of an uploaded picture, white when the edge is clear
export function photoEdge(img) {
  const n = 48;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0, n, n);
  const data = ctx.getImageData(0, 0, n, n).data;
  const seen = new Map();
  let ring = 0;
  for (let p = 0; p < n * n; p++) {
    const x = p % n;
    const y = Math.floor(p / n);
    if (x > 0 && x < n - 1 && y > 0 && y < n - 1) continue;
    ring++;
    if (data[p * 4 + 3] < 128) continue;
    const key = ((data[p * 4] >> 4) << 8) | ((data[p * 4 + 1] >> 4) << 4) | (data[p * 4 + 2] >> 4);
    const hit = seen.get(key) ?? [0, 0, 0, 0];
    seen.set(key, [hit[0] + 1, hit[1] + data[p * 4], hit[2] + data[p * 4 + 1], hit[3] + data[p * 4 + 2]]);
  }
  const top = [...seen.values()].sort((a, b) => b[0] - a[0])[0];
  if (!top || top[0] < ring * 0.3) return "#ffffff";
  return toHex(...top.slice(1).map((x) => Math.round(x / top[0])));
}

// android shows the middle 66dp of the 108dp layer on every phone
// the picture is made smaller until all of it sits inside that circle
export const photoScale = (reach) => 66 / 108 / (reach || 1);

// white on dark colours, dark on very light colours
export function inkFor(hex) {
  const [r, g, b] = toRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.72 ? "#1b1b1f" : "#ffffff";
}
