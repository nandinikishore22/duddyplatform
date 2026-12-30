// store screenshots: an app screen in a phone, with a title and a line under it, drawn on a canvas
import { makeZip } from "./iconpack";

export const sizes = [
  ["ios", "iPhone", 1290, 2796],
  ["android", "Android", 1080, 1920],
];

export const styles = [
  ["top", "Text on top"],
  ["bottom", "Text below"],
  ["tilt", "Tilted"],
  ["duo", "Two phones"],
  ["cards", "Two cards"],
  ["fan", "Three phones"],
  ["pair", "Side by side"],
  ["side", "Off the edge"],
  ["float", "Floating"],
  ["zoom", "Close up"],
  ["stack", "Card stack"],
  ["steps", "Steps"],
  ["flat", "Laid flat"],
  ["layers", "Layers"],
  ["middle", "Middle text"],
  ["wall", "Screen wall"],
  ["spot", "Spotlight"],
  ["split", "Split colour"],
  ["hill", "Curve"],
  ["bubble", "Zoom bubble"],
  ["echo", "Outlines"],
  ["round", "In a circle"],
  ["plain", "No phone"],
  ["cover", "Text only"],
];

// a different style on each screenshot, in an order that looks good as a set
export const mix = ["top", "duo", "tilt", "cards", "bottom", "side", "fan", "pair", "zoom", "plain", "stack", "steps", "spot", "bubble", "echo"];

export const looks = [
  ["normal", "Normal"],
  ["caps", "All caps"],
  ["kicker", "Small line on top"],
];

export const backdrops = [
  ["#4f46e5", "#9333ea"],
  ["#f97316", "#db2777"],
  ["#0ea5e9", "#2563eb"],
  ["#10b981", "#0f766e"],
  ["#f43f5e", "#f59e0b"],
  ["#111827", "#374151"],
  ["#fde68a", "#fca5a5"],
  ["#e0f2fe", "#ddd6fe"],
  ["#ffffff", "#e5e7eb"],
  ["#0f172a", "#4c1d95"],
];

// the first one is the font of the site
export const fonts = [
  ["clean", "Clean", ""],
  ["bold", "Heavy", '"Arial Black", "Segoe UI Black", Impact, sans-serif'],
  ["serif", "Classic", 'Georgia, "Times New Roman", serif'],
  ["round", "Friendly", '"Trebuchet MS", "Segoe UI", sans-serif'],
  ["mono", "Tech", '"Courier New", Consolas, monospace'],
];

export const inks = ["#ffffff", "#0f172a", "#fde047", "#f97316", "#22d3ee", "#f472b6"];

// starting titles for each kind of app, they can be changed after
export const copy = {
  food: [
    "Food",
    [
      ["Hungry? Sorted.", "Your favourite meals at your door in minutes"],
      ["Order in two taps", "Pick, pay and you are done"],
      ["Track every order", "See where your food is, live on the map"],
      ["Offers every day", "Fresh deals on the food you already love"],
      ["Made your way", "Add notes, pick the spice, change anything"],
      ["Your usual, again", "One tap brings back your last order"],
    ],
  ],
  shop: [
    "Shopping",
    [
      ["Shop it all here", "Thousands of products in one place"],
      ["Find it fast", "Search, filter and compare in seconds"],
      ["Prices that drop", "Get told the moment something goes on sale"],
      ["Checkout in a blink", "Saved address, saved cards, one tap"],
      ["Know where it is", "Live tracking from store to your door"],
      ["Easy returns", "Changed your mind? Send it back, no fuss"],
    ],
  ],
  fit: [
    "Fitness",
    [
      ["Train your way", "Workouts that fit your day and your level"],
      ["See your progress", "Every rep, run and rest day in one place"],
      ["Plans that push you", "New goals each week to keep you moving"],
      ["Eat better, easily", "Simple meal ideas with calories counted"],
      ["Never miss a day", "Gentle reminders right when you need them"],
      ["Stronger together", "Join friends and cheer each other on"],
    ],
  ],
  money: [
    "Finance",
    [
      ["Money, made simple", "All your accounts in one clear view"],
      ["Know where it goes", "Spending sorted for you, automatically"],
      ["Pay anyone, instantly", "Send money in seconds, any time"],
      ["Save without trying", "Set a goal and watch it grow"],
      ["Bills on time", "Reminders before every due date"],
      ["Safe and private", "Your data stays locked to you"],
    ],
  ],
  trip: [
    "Travel",
    [
      ["Your next trip, planned", "Flights, stays and plans in one app"],
      ["Find the best price", "Compare fares across dates in a glance"],
      ["Stay where you love", "Handpicked stays for every budget"],
      ["Everything in one place", "Tickets, bookings and maps, offline too"],
      ["Explore like a local", "Food, sights and hidden spots near you"],
      ["Help, any hour", "Support that answers when plans change"],
    ],
  ],
  learn: [
    "Education",
    [
      ["Learn anything, anywhere", "Short lessons that fit into your day"],
      ["Practice makes it stick", "Quick quizzes after every lesson"],
      ["Learn at your pace", "Pause, repeat and pick up where you left"],
      ["Ask, get answers", "Doubts cleared by real teachers"],
      ["See how far you came", "Track streaks, scores and badges"],
      ["Ready for the exam", "Mock tests that feel like the real one"],
    ],
  ],
  social: [
    "Social",
    [
      ["Your people, closer", "Share moments with the ones who matter"],
      ["Say it your way", "Photos, voice notes, stickers and more"],
      ["Find your crowd", "Groups for everything you are into"],
      ["Never miss a moment", "Catch up on what your friends are doing"],
      ["You are in control", "Choose who sees what, every time"],
      ["Go live in a tap", "Start a room and let everyone join"],
    ],
  ],
  work: [
    "Productivity",
    [
      ["Get more done", "Tasks, notes and plans in one place"],
      ["Plan your day", "A clear list of what matters today"],
      ["Work as a team", "Share, assign and finish together"],
      ["Never forget again", "Reminders at the right time and place"],
      ["Everything in sync", "Phone, tablet and web, always up to date"],
      ["Focus, finally", "Quiet mode for when it is time to work"],
    ],
  ],
};

export const sizeOf = (look) => sizes.find(([id]) => id === look.size) ?? sizes[0];

function familyOf(look) {
  const picked = fonts.find(([id]) => id === look.font)?.[2];
  return picked || getComputedStyle(document.body).fontFamily || "sans-serif";
}

function roundRect(ctx, x, y, w, h, r) {
  const q = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + q, y);
  ctx.arcTo(x + w, y, x + w, y + h, q);
  ctx.arcTo(x + w, y + h, x, y + h, q);
  ctx.arcTo(x, y + h, x, y, q);
  ctx.arcTo(x, y, x + w, y, q);
  ctx.closePath();
}

// sample app screens, one colour each, shown inside the phone until a real screenshot is added
const demos = [
  ["Home", "#ef4444"],
  ["Explore", "#22c55e"],
  ["Activity", "#3b82f6"],
  ["Saved", "#f59e0b"],
  ["Profile", "#a855f7"],
  ["Inbox", "#14b8a6"],
];

function sampleScreen(ctx, x, y, w, h, turn = 0) {
  const [label, colour] = demos[turn % demos.length];
  const u = w / 100;
  const box = (left, top, wide, tall, round, fill, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    roundRect(ctx, x + left * u, y + top * u, wide * u, tall * u, round * u);
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  ctx.fillStyle = "#f5f6fa";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, 58 * u);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${10 * u}px sans-serif`;
  ctx.fillText(label, x + 8 * u, y + 29 * u);
  ctx.globalAlpha = 0.85;
  ctx.font = `500 ${4.6 * u}px sans-serif`;
  ctx.fillText("Sample screen", x + 8 * u, y + 40 * u);
  ctx.globalAlpha = 1;

  // search bar
  box(8, 50, 84, 16, 8, "#ffffff");
  box(14, 55.5, 5, 5, 2.5, colour, 0.5);
  box(23, 56.5, 34, 3, 1.5, "#d9dce6");

  // two cards
  box(8, 74, 40, 44, 5, colour, 0.16);
  box(52, 74, 40, 44, 5, "#e9ebf2");
  for (const left of [13, 57]) {
    box(left, 79, 12, 12, 3.5, colour, left === 13 ? 1 : 0.55);
    box(left, 100, 24, 3.5, 1.7, "#b9bdcb");
    box(left, 107, 16, 3, 1.5, "#d3d6e0");
  }

  // list
  for (let i = 0; i < 4; i++) {
    const top = 126 + i * 22;
    box(8, top, 84, 18, 4.5, "#ffffff");
    box(12, top + 4, 10, 10, 3, colour, i % 2 ? 0.55 : 1);
    box(27, top + 5, 30, 3.5, 1.7, "#b9bdcb");
    box(27, top + 10.5, 42, 3, 1.5, "#dfe2ea");
    box(76, top + 6, 12, 6, 3, colour, 0.18);
  }
}

function drawScreen(ctx, img, x, y, w, h, turn) {
  if (!img) return sampleScreen(ctx, x, y, w, h, turn);
  // the screenshot fills the screen, the extra is cut from the sides or the bottom
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, 0, sw, sh, x, y, w, h);
}

// each style is a list of phones, back to front
// wide, mid and top are shares of the page, pick 1 or 2 shows the next screenshots on that phone
const layouts = {
  top: [{ wide: 0.76, top: 0.3 }],
  bottom: [{ wide: 0.72, top: 0.045, tall: 0.7 }],
  tilt: [{ wide: 0.78, top: 0.34, turn: -7, mid: 0.54 }],
  duo: [
    { pick: 1, wide: 0.6, mid: 0.66, top: 0.38, turn: 8 },
    { wide: 0.62, mid: 0.38, top: 0.31, turn: -6 },
  ],
  cards: [
    { pick: 1, wide: 0.6, mid: 0.66, top: 0.37, turn: 7, bare: true },
    { wide: 0.6, mid: 0.38, top: 0.31, turn: -5, bare: true },
  ],
  fan: [
    { pick: 1, wide: 0.5, mid: 0.25, top: 0.42, turn: -10 },
    { pick: 2, wide: 0.5, mid: 0.75, top: 0.42, turn: 10 },
    { wide: 0.58, top: 0.33 },
  ],
  pair: [
    { pick: 1, wide: 0.6, mid: 0.82, top: 0.38 },
    { wide: 0.6, mid: 0.18, top: 0.3 },
  ],
  side: [{ wide: 0.98, mid: 0.7, top: 0.3, turn: -12 }],
  float: [{ wide: 0.6, top: 0.3, tall: 0.62 }],
  zoom: [{ wide: 1.04, top: 0.36 }],
  stack: [
    { pick: 2, wide: 0.56, top: 0.27, bare: true },
    { pick: 1, wide: 0.66, top: 0.305, bare: true },
    { wide: 0.76, top: 0.345, bare: true },
  ],
  steps: [
    { pick: 2, wide: 0.42, mid: 0.82, top: 0.5 },
    { pick: 1, wide: 0.42, mid: 0.5, top: 0.4 },
    { wide: 0.42, mid: 0.18, top: 0.3 },
  ],
  flat: [{ wide: 0.7, top: 0.27, turn: -32, flat: 0.72 }],
  layers: [
    { pick: 2, wide: 0.5, top: 0.25, turn: -32, flat: 0.6, bare: true },
    { pick: 1, wide: 0.5, top: 0.35, turn: -32, flat: 0.6, bare: true },
    { wide: 0.5, top: 0.45, turn: -32, flat: 0.6, bare: true },
  ],
  middle: [
    { pick: 1, wide: 0.7, foot: 0.27 },
    { wide: 0.7, top: 0.63 },
  ],
  wall: [
    { wide: 0.3, mid: 0.17, top: 0.3, tall: 0.29, bare: true },
    { pick: 1, wide: 0.3, mid: 0.17, top: 0.61, tall: 0.29, bare: true },
    { pick: 2, wide: 0.3, mid: 0.17, top: 0.92, tall: 0.29, bare: true },
    { pick: 1, wide: 0.3, top: 0.245, tall: 0.29, bare: true },
    { pick: 2, wide: 0.3, top: 0.555, tall: 0.29, bare: true },
    { wide: 0.3, top: 0.865, tall: 0.29, bare: true },
    { pick: 2, wide: 0.3, mid: 0.83, top: 0.34, tall: 0.29, bare: true },
    { wide: 0.3, mid: 0.83, top: 0.65, tall: 0.29, bare: true },
    { pick: 1, wide: 0.3, mid: 0.83, top: 0.96, tall: 0.29, bare: true },
  ],
  spot: [{ wide: 0.68, top: 0.31 }],
  split: [{ wide: 0.7, top: 0.31 }],
  hill: [{ wide: 0.6, top: 0.3, tall: 0.58 }],
  bubble: [{ wide: 0.66, mid: 0.42, top: 0.31, lens: true }],
  echo: [{ wide: 0.62, top: 0.33, echo: true }],
  round: [{ wide: 0.86, top: 0.39, round: true }],
  plain: [{ wide: 0.8, top: 0.3, bare: true }],
  cover: [],
};

// shapes painted behind the phone for some styles
const backs = {
  spot(ctx, W, H) {
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.62, W * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = W * 0.012;
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.62, W * 0.66, 0, Math.PI * 2);
    ctx.stroke();
  },
  split(ctx, W, H) {
    ctx.beginPath();
    ctx.moveTo(0, H * 0.68);
    ctx.lineTo(W, H * 0.36);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.fill();
  },
  hill(ctx, W, H) {
    ctx.beginPath();
    ctx.ellipse(W / 2, H, W * 0.95, H * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  },
};

function drawPhone(ctx, W, H, img, look, place, turn) {
  const shape = img ? Math.min(2.3, Math.max(1.5, img.naturalHeight / img.naturalWidth)) : 2.16;
  const rim = place.bare ? 0 : 0.034;
  let pw = W * place.wide;
  let ph = pw * (1 - rim * 2) * shape + pw * rim * 2;
  if (place.tall && ph > H * place.tall) {
    pw *= (H * place.tall) / ph;
    ph = H * place.tall;
  }
  const edge = pw * rim;
  const x = W * (place.mid ?? 0.5) - pw / 2;
  // foot places the phone by its bottom edge, for a phone that hangs in from the top
  const y = place.foot === undefined ? H * place.top : H * place.foot - ph;

  // round shows the screen inside a circle, with no phone around it
  if (place.round) {
    const r = pw / 2;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
    ctx.shadowBlur = pw * 0.07;
    ctx.shadowOffsetY = pw * 0.03;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x + r, y + r, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + r, y + r, r * 0.955, 0, Math.PI * 2);
    ctx.clip();
    drawScreen(ctx, img, x, y, pw, pw * shape, turn);
    ctx.restore();
    return;
  }

  ctx.save();
  if (place.turn || place.flat) {
    ctx.translate(x + pw / 2, y + ph / 2);
    // flat squashes the turned phone so it looks like it is lying down
    if (place.flat) ctx.scale(1, place.flat);
    if (place.turn) ctx.rotate((place.turn * Math.PI) / 180);
    ctx.translate(-(x + pw / 2), -(y + ph / 2));
  }
  if (place.echo) {
    // two faint outlines of the phone around it
    ctx.strokeStyle = look.ink;
    ctx.lineWidth = pw * 0.008;
    for (const n of [1, 2]) {
      const gap = pw * 0.1 * n;
      ctx.globalAlpha = 0.5 / n;
      roundRect(ctx, x - gap, y - gap, pw + gap * 2, ph + gap * 2, pw * 0.13 + gap);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
  ctx.shadowBlur = pw * 0.09;
  ctx.shadowOffsetY = pw * 0.04;
  ctx.fillStyle = place.bare ? "#000000" : look.frame === "light" ? "#f1f1f4" : "#0c0c10";
  roundRect(ctx, x, y, pw, ph, pw * (place.bare ? 0.06 : 0.13));
  ctx.fill();
  ctx.restore();
  if (!place.bare) {
    ctx.strokeStyle = look.frame === "light" ? "rgba(0, 0, 0, 0.18)" : "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = pw * 0.006;
    roundRect(ctx, x, y, pw, ph, pw * 0.13);
    ctx.stroke();
  }
  ctx.save();
  roundRect(ctx, x + edge, y + edge, pw - edge * 2, ph - edge * 2, pw * (place.bare ? 0.06 : 0.1));
  ctx.clip();
  drawScreen(ctx, img, x + edge, y + edge, pw - edge * 2, ph - edge * 2, turn);
  ctx.restore();
  if (!place.bare) {
    ctx.fillStyle = "#0c0c10";
    roundRect(ctx, x + pw / 2 - pw * 0.13, y + edge + pw * 0.022, pw * 0.26, pw * 0.062, pw * 0.031);
    ctx.fill();
  }
  if (place.lens) {
    // a round close up of the screen, sitting on the right edge of the phone
    const r = pw * 0.36;
    const cx = x + pw * 0.95;
    const cy = y + ph * 0.36;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
    ctx.shadowBlur = pw * 0.07;
    ctx.shadowOffsetY = pw * 0.03;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
    ctx.clip();
    const zw = (pw - edge * 2) * 1.9;
    const zh = (ph - edge * 2) * 1.9;
    drawScreen(ctx, img, cx - zw * 0.5, cy - zh * 0.36, zw, zh, turn);
    ctx.restore();
  }
  ctx.restore();
}

function wrap(ctx, text, limit) {
  const lines = [];
  for (const part of String(text).split("\n")) {
    let line = "";
    for (const word of part.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > limit) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines.slice(0, 4);
}

// draws centred lines from the top down and gives back the box they take
function drawText(ctx, text, mid, top, size, weight, family, colour, limit, lineHeight) {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = colour;
  const lines = wrap(ctx, text, limit);
  let wide = 0;
  lines.forEach((line, i) => {
    ctx.fillText(line, mid, top + i * size * lineHeight);
    wide = Math.max(wide, ctx.measureText(line).width);
  });
  const tall = lines.length * size * lineHeight;
  return { x: mid - wide / 2, y: top, w: wide, h: tall };
}

// the screens shown on the other phones when a style has more than one phone
export function matesOf(slides, slide) {
  const rest = slides.filter((other) => other.img);
  const at = rest.findIndex((other) => other.id === slide.id);
  if (at < 0 || rest.length < 2) return [];
  return [rest[(at + 1) % rest.length].img, rest[(at + 2) % rest.length].img];
}

// draws one screenshot on the canvas at whatever size the canvas is
// gives back where the title and the line under it ended up, in full size pixels
export function drawSlide(canvas, slide, look, mates = []) {
  const [, , W, H] = sizeOf(look);
  // drawn in memory, so the picture is not lost when the graphics card runs short
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const k = canvas.width / W;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.imageSmoothingQuality = "high";

  if (look.fill === "solid") ctx.fillStyle = look.c1;
  else {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, look.c1);
    g.addColorStop(1, look.c2);
    ctx.fillStyle = g;
  }
  ctx.fillRect(0, 0, W, H);

  const style = slide.style ?? look.style;
  if (backs[style]) {
    // in the text colour, so the shape shows on any background
    ctx.save();
    ctx.fillStyle = look.ink;
    ctx.strokeStyle = look.ink;
    ctx.globalAlpha = 0.3;
    backs[style](ctx, W, H);
    ctx.restore();
  }
  for (const place of layouts[style] ?? layouts.top) {
    drawPhone(ctx, W, H, (place.pick && mates[place.pick - 1]) || slide.img, look, place, (slide.demo ?? 0) + (place.pick ?? 0));
  }

  // kicker is the small line first and the big title under it
  const kicker = look.type === "kicker";
  const caps = kicker || look.type === "caps";
  const say = (text) => (caps ? String(text).toUpperCase() : text);
  const lines = {
    title: { text: say(slide.title), at: slide.titleAt, size: W * (caps ? 0.082 : 0.092), weight: 800, limit: 0.88, gap: 1.1, show: 1 },
    sub: { text: say(slide.sub), at: slide.subAt, size: W * (kicker ? 0.046 : caps ? 0.04 : 0.044), weight: kicker ? 400 : 500, limit: 0.82, gap: 1.32, show: kicker ? 0.95 : 0.86 },
  };
  const family = familyOf(look);
  const start = style === "bottom" ? 0.78 : style === "cover" ? 0.4 : style === "middle" ? 0.36 : 0.075;
  const boxes = {};
  let last = null;
  for (const key of kicker ? ["sub", "title"] : ["title", "sub"]) {
    const line = lines[key];
    const at = line.at ?? (last ? { x: last.x, y: last.bottom + 0.012 } : { x: 0.5, y: start });
    ctx.globalAlpha = line.show;
    boxes[key] = drawText(ctx, line.text, at.x * W, at.y * H, line.size, line.weight, family, look.ink, W * line.limit, line.gap);
    last = { x: at.x, bottom: (boxes[key].y + boxes[key].h) / H };
  }
  ctx.globalAlpha = 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return boxes;
}

async function slidePng(slide, look, mates) {
  const [, , W, H] = sizeOf(look);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  drawSlide(c, slide, look, mates);
  const blob = await new Promise((done) => c.toBlob(done, "image/png"));
  return new Uint8Array(await blob.arrayBuffer());
}

function save(bytes, type, name) {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

const two = (n) => String(n).padStart(2, "0");

export async function downloadSlide(slide, look, number, mates) {
  const [id, , W, H] = sizeOf(look);
  save(await slidePng(slide, look, mates), "image/png", `screenshot-${two(number)}-${id}-${W}x${H}.png`);
}

// one zip with every screenshot, numbered in the order they are shown
export async function downloadSlides(slides, look) {
  const [id, , W, H] = sizeOf(look);
  const files = [];
  for (let i = 0; i < slides.length; i++) {
    const data = await slidePng(slides[i], look, matesOf(slides, slides[i]));
    files.push({ name: `${id}-${W}x${H}/screenshot-${two(i + 1)}.png`, data });
  }
  save(makeZip(files), "application/zip", `app-screenshots-${id}.zip`);
  return files.length;
}
