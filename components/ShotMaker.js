"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, CopyCheck, Download, ImagePlus, Layers, Maximize2, Palette, Plus, Shuffle, Trash2, Undo2, Upload, X } from "lucide-react";
import { fromHsv, toHex, toHsv, toRgb } from "@/lib/appicon";
import { backdrops, copy, downloadSlide, downloadSlides, drawSlide, fonts, inkOn, inks, looks, matesOf, mix, sizeOf, sizes, styles, tintOf } from "@/lib/shots";

const most = 10;
const quick = "text-accent flex cursor-pointer items-center gap-2 text-sm font-semibold whitespace-nowrap hover:underline disabled:cursor-default disabled:opacity-40";
const hold = (value, low, high) => Math.min(high, Math.max(low, value));
const tool =
  "text-ink-2 hover:bg-surface-2 hover:text-ink flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:cursor-default disabled:opacity-30 @min-[340px]:h-9 @min-[340px]:w-9";
const name = "text-ink mb-2.5 block text-sm font-medium";
const heading = "text-ink text-base font-semibold";
const picked = "ring-accent ring-offset-surface ring-2 ring-offset-2";
const tabs = [
  ["text", "Text"],
  ["style", "Style"],
  ["colours", "Colours"],
];

function loadImage(file) {
  return new Promise((done) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => done(null);
    img.src = URL.createObjectURL(file);
  });
}

// one finished screenshot, drawn small
function Shot({ slide, look, width, className, mates = [] }) {
  const ref = useRef(null);
  const [, , W, H] = sizeOf(look);
  const [next, after] = mates;
  useEffect(() => {
    drawSlide(ref.current, slide, look, [next, after]);
  }, [slide, look, width, next, after]);
  return <canvas ref={ref} width={width} height={Math.round((width * H) / W)} className={className} />;
}

// small picture of one style, with the text in its usual place
function StyleTile({ slide, style, look, mates = [] }) {
  const ref = useRef(null);
  const [, , W, H] = sizeOf(look);
  const { img, title, sub, demo, tint } = slide;
  const [next, after] = mates;
  useEffect(() => {
    drawSlide(ref.current, { img, title, sub, style, demo, tint }, look, [next, after]);
  }, [img, title, sub, style, demo, tint, look, next, after]);
  return <canvas ref={ref} width={150} height={Math.round((150 * H) / W)} className="block h-auto w-full rounded-md" />;
}

// the big one. the title and the line under it can be dragged to a new place
function Stage({ slide, look, mates = [], onMove }) {
  const ref = useRef(null);
  const boxes = useRef(null);
  const grab = useRef(null);
  const [, , W, H] = sizeOf(look);
  const [next, after] = mates;

  useEffect(() => {
    boxes.current = drawSlide(ref.current, slide, look, [next, after]);
  }, [slide, look, next, after]);

  function spot(event) {
    const r = event.currentTarget.getBoundingClientRect();
    return [((event.clientX - r.left) / r.width) * W, ((event.clientY - r.top) / r.height) * H];
  }

  function under(x, y) {
    const b = boxes.current;
    if (!b) return null;
    const pad = W * 0.025;
    const hit = (box) => x > box.x - pad && x < box.x + box.w + pad && y > box.y - pad && y < box.y + box.h + pad;
    return hit(b.sub) ? "sub" : hit(b.title) ? "title" : null;
  }

  function down(event) {
    const [x, y] = spot(event);
    const which = under(x, y);
    if (!which || !onMove) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const box = boxes.current[which];
    grab.current = { which, dx: x - (box.x + box.w / 2), dy: y - box.y };
    event.currentTarget.style.cursor = "grabbing";
  }

  function move(event) {
    const [x, y] = spot(event);
    const g = grab.current;
    if (!g || !event.buttons) {
      event.currentTarget.style.cursor = onMove && under(x, y) ? "grab" : "";
      return;
    }
    onMove(g.which, { x: hold((x - g.dx) / W, 0.12, 0.88), y: hold((y - g.dy) / H, 0.01, 0.95) });
  }

  return (
    <canvas
      ref={ref}
      width={645}
      height={Math.round((645 * H) / W)}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={(event) => {
        grab.current = null;
        event.currentTarget.style.cursor = "";
      }}
      aria-label="Preview of the screenshot. Drag the title or the line under it to move them."
      className="mx-auto block h-auto max-h-[max(260px,min(480px,calc(100vh_-_var(--head)_-_145px)))] w-auto max-w-full touch-none rounded-2xl shadow-[0_18px_36px_-22px_rgba(0,0,0,0.6)]"
    />
  );
}

function Pick({ label, options, value, onChange, wide }) {
  return (
    <div className={`bg-surface-2 rounded-xl p-1 ${wide ? "grid w-full grid-cols-3 @min-[300px]:inline-flex @min-[300px]:w-auto" : "inline-flex flex-wrap"}`} role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-pressed={value === id}
          className={`cursor-pointer rounded-lg py-2 text-[13px] leading-5 font-semibold transition-colors ${wide ? "px-1.5 @min-[300px]:px-3.5 @min-[300px]:whitespace-nowrap" : "px-3.5 whitespace-nowrap"} ${value === id ? "bg-primary text-white" : "text-ink-2 hover:text-ink"}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

// a colour button, it opens the colour wheel
function Swatch({ label, value, open, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={open} className="text-ink-2 hover:text-ink flex cursor-pointer items-center gap-2.5 text-sm">
      <span className={`border-line h-10 w-11 rounded-lg border ${open ? picked : ""}`} style={{ background: value }} />
      {label}
    </button>
  );
}

// colour wheel with hex and rgb boxes
function Wheel({ label, value, onChange }) {
  const [hsv, setHsv] = useState(() => toHsv(...toRgb(value)));
  const [text, setText] = useState(value.toUpperCase());
  const [last, setLast] = useState(value);
  const box = useRef(null);
  const rgb = toRgb(value);

  // the colour was changed from outside, by a ready swatch or by moving to another mockup
  if (value !== last) {
    setLast(value);
    setHsv(toHsv(...toRgb(value)));
    setText(value.toUpperCase());
  }

  function apply(hex, next, keepText) {
    const [h, s, v] = toHsv(...toRgb(hex));
    setHsv(next ?? [s > 0 && v > 0 ? h : hsv[0], s, v]);
    if (!keepText) setText(hex.toUpperCase());
    setLast(hex);
    onChange(hex);
  }

  function moveKnob(event) {
    const rect = box.current.getBoundingClientRect();
    const s = hold((event.clientX - rect.left) / rect.width, 0, 1);
    const v = 1 - hold((event.clientY - rect.top) / rect.height, 0, 1);
    apply(toHex(...fromHsv(hsv[0], s, v)), [hsv[0], s, v]);
  }

  function typeHex(entry) {
    setText(entry);
    let v = entry.trim().replace(/^#/, "");
    if (/^[0-9a-f]{3}$/i.test(v)) v = v.replace(/./g, "$&$&");
    if (/^[0-9a-f]{6}$/i.test(v)) apply("#" + v.toLowerCase(), null, true);
  }

  function typeRgb(at, entry) {
    const next = [...rgb];
    next[at] = hold(Math.round(Number(entry) || 0), 0, 255);
    apply(toHex(...next));
  }

  return (
    <div className="border-line mt-4 rounded-xl border p-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <p className="text-ink mr-auto text-sm font-medium">{label}</p>
        <input
          type="text"
          value={text}
          onChange={(event) => typeHex(event.target.value)}
          onBlur={() => setText(value.toUpperCase())}
          maxLength={7}
          spellCheck={false}
          aria-label="Hex colour"
          className="field h-10 w-[104px] font-mono text-sm"
        />
        {["R", "G", "B"].map((letter, at) => (
          <label key={letter} className="text-muted flex items-center gap-1.5 text-[13px]">
            {letter}
            <input type="number" min={0} max={255} value={rgb[at]} onChange={(event) => typeRgb(at, event.target.value)} className="field h-10 w-[64px] px-2 text-sm" />
          </label>
        ))}
      </div>
      <div
        ref={box}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          moveKnob(event);
        }}
        onPointerMove={(event) => {
          if (event.buttons) moveKnob(event);
        }}
        className="border-line relative mt-4 h-32 cursor-crosshair touch-none rounded-xl border"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv[0]}, 100%, 50%))` }}
      >
        <span className="pointer-events-none absolute -mt-2 -ml-2 h-4 w-4 rounded-full border-2 border-white shadow" style={{ left: `${hsv[1] * 100}%`, top: `${(1 - hsv[2]) * 100}%` }} />
      </div>
      <input
        type="range"
        min={0}
        max={360}
        value={hsv[0]}
        onChange={(event) => {
          const h = Number(event.target.value);
          apply(toHex(...fromHsv(h, hsv[1], hsv[2])), [h, hsv[1], hsv[2]]);
        }}
        aria-label="Hue"
        className="mt-4 h-3 w-full cursor-pointer appearance-none rounded-full [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-black/60 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-black/60 [&::-webkit-slider-thumb]:bg-white"
        style={{ background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" }}
      />
    </div>
  );
}

// a mockup that is waiting for a screen
function blank(id, at, kind, turn) {
  const set = copy[kind][1];
  const [title, sub] = set[(at + turn) % set.length];
  return { id, img: null, demo: at, style: mix[at % mix.length], tint: tintOf(at), title, sub, titleAt: null, subAt: null };
}

// ready when it has a screen, or when it only shows text
const done = (slide) => Boolean(slide.img) || slide.style === "cover";

export function ShotMaker() {
  const [slides, setSlides] = useState(() => [0, 1, 2, 3, 4].map((i) => blank(`start-${i}`, i, "food", 0)));
  const [pickedId, setPickedId] = useState(null);
  const [kind, setKind] = useState("food");
  const [turn, setTurn] = useState(0);
  const [look, setLook] = useState({ size: "ios", style: "top", fill: "gradient", c1: backdrops[0][0], c2: backdrops[0][1], font: "clean", type: "normal", ink: "#ffffff", frame: "dark" });
  const [note, setNote] = useState(null);
  const [status, setStatus] = useState({ state: "idle" });
  const [full, setFull] = useState(false);
  const [wheel, setWheel] = useState(null);
  const [tab, setTab] = useState("text");
  const dragged = useRef(null);
  const input = useRef(null);
  const slot = useRef(-1);
  const [head, setHead] = useState(65);
  const [mini, setMini] = useState(false);
  const root = useRef(null);
  const stageBox = useRef(null);

  // the site header can be one row or two, so its height is measured
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const watch = new ResizeObserver(() => setHead(Math.round(header.getBoundingClientRect().height)));
    watch.observe(header);
    return () => watch.disconnect();
  }, []);

  // a small preview floats in the corner once the big one is scrolled away
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const box = stageBox.current.getBoundingClientRect();
      const all = root.current.getBoundingClientRect();
      setMini(box.bottom < head + 150 && all.bottom > window.innerHeight * 0.6);
    };
    const later = () => {
      frame ||= requestAnimationFrame(check);
    };
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    return () => {
      window.removeEventListener("scroll", later);
      window.removeEventListener("resize", later);
      cancelAnimationFrame(frame);
    };
  }, [head]);

  const current = slides.find((slide) => slide.id === pickedId) ?? slides[0];
  const index = slides.indexOf(current);
  const moved = Boolean(current.titleAt || current.subAt);
  const mates = matesOf(slides, current);
  // background and text colour of the mockup being edited
  const tone = { ...look, ...current.tint };
  const ready = slides.filter(done);
  const [, sizeName, W, H] = sizeOf(look);

  // opens the file picker for one mockup, or for the next empty ones when at is -1
  function browse(at) {
    slot.current = at;
    input.current.click();
  }

  async function addFiles(list, at = -1) {
    const files = [...list].filter((file) => /^image\/(png|jpeg|webp)$/.test(file.type));
    if (!files.length) return setNote("Only PNG, JPG or WebP images work.");
    const queue = (await Promise.all(files.map(loadImage))).filter(Boolean);
    if (!queue.length) return setNote("That image could not be opened.");
    const next = [...slides];
    let first = null;
    const put = (i) => {
      next[i] = { ...next[i], img: queue.shift() };
      first ??= next[i].id;
    };
    if (at >= 0 && next[at]) put(at);
    for (let i = 0; i < next.length && queue.length; i++) if (!done(next[i])) put(i);
    while (queue.length && next.length < most) {
      next.push({ ...blank(crypto.randomUUID(), next.length, kind, turn), img: queue.shift() });
      first ??= next[next.length - 1].id;
    }
    setNote(queue.length ? `Only ${most} mockups fit in one set, the rest were left out.` : null);
    setSlides(next);
    setPickedId(first);
  }

  function addSlide() {
    const slide = blank(crypto.randomUUID(), slides.length, kind, turn);
    setSlides([...slides, slide]);
    setPickedId(slide.id);
  }

  const patch = (id, changes) => setSlides((now) => now.map((slide) => (slide.id === id ? { ...slide, ...changes } : slide)));
  const paint = (changes) => setLook({ ...look, ...changes });
  const restyle = (pick) => setSlides(slides.map((slide, i) => ({ ...slide, style: pick(i) })));
  const shade = (changes) => patch(current.id, { tint: { ...current.tint, ...changes } });
  const retint = (pick) => setSlides(slides.map((slide, i) => ({ ...slide, tint: pick(i) })));
  const turnWheel = (which) => setWheel(wheel === which ? null : which);

  function reorder(from, to) {
    if (from === to || to < 0 || to >= slides.length) return;
    const next = [...slides];
    next.splice(to, 0, next.splice(from, 1)[0]);
    setSlides(next);
  }

  // new starting text on every mockup, anything typed by hand is replaced
  function retext(nextKind, nextTurn) {
    const set = copy[nextKind][1];
    setKind(nextKind);
    setTurn(nextTurn);
    setSlides(slides.map((slide, i) => ({ ...slide, title: set[(i + nextTurn) % set.length][0], sub: set[(i + nextTurn) % set.length][1] })));
  }

  async function download(all) {
    setStatus({ state: "working" });
    try {
      if (all) {
        const count = await downloadSlides(ready, look);
        setStatus({ state: "done", text: `Downloaded, ${count} screenshot${count === 1 ? "" : "s"}` });
      } else {
        await downloadSlide(current, look, ready.indexOf(current) + 1, mates);
        setStatus({ state: "done", text: "Downloaded" });
      }
    } catch {
      setStatus({ state: "error", text: "The download did not work. Try again." });
    }
  }

  return (
    <div ref={root} style={{ "--head": `${head}px` }} className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-[300px_minmax(0,1fr)] md:grid-rows-[auto_1fr] lg:grid-cols-[352px_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[384px_minmax(0,1fr)]">
      <section
        className="card @container min-w-0 p-5 sm:p-6 md:col-start-2 md:row-start-1"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files);
        }}
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className={heading}>Your mockups</h2>
            <p aria-live="polite" className={`mt-0.5 text-[13px] ${status.state === "error" ? "text-danger" : "text-muted"}`}>
              {status.text ?? (ready.length ? `${ready.length} of ${slides.length} ready` : "Add your app screens to start")}
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-3 @2xl:w-auto">
            <Pick label="Screenshot size" options={sizes.map(([id, text]) => [id, text])} value={look.size} onChange={(size) => paint({ size })} />
            <button type="button" onClick={() => browse(-1)} className="btn btn-outline h-11 flex-1 @lg:flex-none">
              <Upload size={16} aria-hidden="true" />
              <span>
                Upload<span className="hidden @min-[340px]:inline"> screens</span>
              </span>
            </button>
            <button type="button" onClick={() => download(true)} disabled={!ready.length || status.state === "working"} className="btn btn-primary h-11 flex-1 basis-full px-5 @lg:flex-none @lg:basis-auto">
              <Download size={16} aria-hidden="true" />
              {status.state === "working" ? "Making them" : "Download all"}
            </button>
          </div>
        </div>
        <input
          ref={input}
          id="shot-files"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          tabIndex={-1}
          aria-label="Upload app screens"
          onChange={(event) => {
            addFiles(event.target.files, slot.current);
            slot.current = -1;
            event.target.value = "";
          }}
          className="sr-only"
        />
        <ul className="-mx-1 flex gap-3.5 overflow-x-auto p-1">
          {slides.map((slide, i) => (
            <li
              key={slide.id}
              draggable
              onDragStart={() => {
                dragged.current = i;
              }}
              onDragEnd={() => {
                dragged.current = null;
              }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                event.stopPropagation();
                if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files, i);
                else if (dragged.current !== null) reorder(dragged.current, i);
                dragged.current = null;
              }}
              className="w-[88px] shrink-0"
            >
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPickedId(slide.id)}
                  aria-pressed={slide.id === current.id}
                  aria-label={`Mockup ${i + 1}`}
                  className={`block w-full cursor-pointer overflow-hidden rounded-xl ${slide.id === current.id ? picked : ""}`}
                >
                  <Shot slide={slide} look={look} mates={matesOf(slides, slide)} width={176} className="block h-auto w-full" />
                </button>
                {!done(slide) && (
                  <button
                    type="button"
                    onClick={() => {
                      setPickedId(slide.id);
                      browse(i);
                    }}
                    aria-label={`Add a screen to mockup ${i + 1}`}
                    title="Add a screen"
                    className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-black shadow-md transition-transform hover:scale-105"
                  >
                    <Plus size={18} aria-hidden="true" />
                  </button>
                )}
              </div>
              <span className={`mt-1.5 block text-center text-xs ${slide.id === current.id ? "text-ink font-semibold" : "text-muted"}`}>{i + 1}</span>
            </li>
          ))}
          {slides.length < most && (
            <li className="w-[88px] shrink-0">
              <button
                type="button"
                onClick={addSlide}
                aria-label="Add a mockup"
                title="Add a mockup"
                className="border-line text-muted hover:border-accent hover:text-accent flex w-full cursor-pointer items-center justify-center rounded-xl border-2 border-dashed transition-colors"
                style={{ aspectRatio: `${W} / ${H}` }}
              >
                <Plus size={22} aria-hidden="true" />
              </button>
            </li>
          )}
        </ul>
        {note && <p className="text-danger mt-3 text-sm">{note}</p>}
        <p className="text-muted mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-[13px]">
          <span>Drop a screen on a mockup or press its plus. Drag to reorder.</span>
          <span className="whitespace-nowrap">
            {sizeName}, {W} x {H} px, PNG
          </span>
        </p>
      </section>

      <section
        ref={stageBox}
        className="card @container min-w-0 self-start p-5 md:top-[calc(var(--head)_+_11px)] md:col-start-1 md:row-span-2 md:row-start-1 md:[@media(min-height:560px)]:sticky"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <h2 className="text-ink text-[15px] font-semibold whitespace-nowrap">
            Mockup {index + 1} of {slides.length}
          </h2>
          <div className="flex items-center">
            <button type="button" onClick={() => reorder(index, index - 1)} disabled={index === 0} aria-label="Move this mockup left" title="Move left" className={tool}>
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => reorder(index, index + 1)} disabled={index === slides.length - 1} aria-label="Move this mockup right" title="Move right" className={tool}>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => browse(index)}
              aria-label={current.img ? "Change the screen of this mockup" : "Add a screen to this mockup"}
              title={current.img ? "Change screen" : "Add screen"}
              className={tool}
            >
              <ImagePlus size={18} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => download(false)} disabled={!done(current) || status.state === "working"} aria-label="Download this mockup" title="Download this one" className={tool}>
              <Download size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setSlides(slides.filter((other) => other.id !== current.id))}
              disabled={slides.length === 1}
              aria-label="Remove this mockup"
              title="Remove"
              className={`${tool} hover:text-danger`}
            >
              <Trash2 size={18} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => setFull(true)} aria-label="Full view" title="Full view" className={tool}>
              <Maximize2 size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="relative">
          <Stage slide={current} look={look} mates={mates} onMove={(which, at) => patch(current.id, which === "title" ? { titleAt: at } : { subAt: at })} />
          {!done(current) && (
            <button
              type="button"
              onClick={() => browse(index)}
              className="absolute top-[56%] left-1/2 flex h-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-[13px] font-semibold whitespace-nowrap text-black shadow-lg transition-transform hover:scale-[1.03]"
            >
              <Plus size={16} aria-hidden="true" />
              Add your screen
            </button>
          )}
        </div>
        <div className="mt-3 flex min-h-5 items-center justify-between gap-2">
          <span className="text-muted text-[13px] leading-5">Drag the text to move it</span>
          {moved && (
            <button
              type="button"
              onClick={() => patch(current.id, { titleAt: null, subAt: null })}
              className="text-ink-2 hover:text-ink flex shrink-0 cursor-pointer items-center gap-1.5 text-[13px] leading-5 font-medium"
            >
              <Undo2 size={14} aria-hidden="true" />
              Put text back
            </button>
          )}
        </div>
      </section>

      <section className="card @container flex min-w-0 flex-col p-5 sm:p-6 md:col-start-2 md:row-start-2 md:min-h-[calc(min(480px,100vh_-_var(--head)_-_145px)_+_122px)]">
        <div className="bg-surface-2 mb-6 inline-flex self-start rounded-xl p-1" role="tablist" aria-label="What to change">
          {tabs.map(([id, text]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`cursor-pointer rounded-lg px-4 py-2.5 text-sm leading-5 font-semibold transition-colors sm:px-6 ${tab === id ? "bg-primary text-white" : "text-ink-2 hover:text-ink"}`}
            >
              {text}
            </button>
          ))}
        </div>

        {tab === "text" && (
          <div className="flex flex-col gap-7">
            <div className="grid gap-6 @2xl:grid-cols-2">
              <div>
                <label htmlFor="shot-title" className={name}>
                  Title
                </label>
                <input id="shot-title" type="text" value={current.title} maxLength={60} onChange={(event) => patch(current.id, { title: event.target.value })} className="field h-11 text-[15px]" />
              </div>
              <div>
                <label htmlFor="shot-sub" className={name}>
                  Subtitle
                </label>
                <input id="shot-sub" type="text" value={current.sub} maxLength={110} onChange={(event) => patch(current.id, { sub: event.target.value })} className="field h-11 text-[15px]" />
              </div>
            </div>
            <div className="grid gap-6 @2xl:grid-cols-2">
              <div>
                <label htmlFor="shot-kind" className={name}>
                  Ready text for
                </label>
                <div className="flex gap-2.5">
                  <select id="shot-kind" value={kind} onChange={(event) => retext(event.target.value, 0)} className="field h-11 cursor-pointer text-[15px]">
                    {Object.entries(copy).map(([id, [text]]) => (
                      <option key={id} value={id}>
                        {text} app
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={() => retext(kind, turn + 1)} className="btn btn-outline h-11 shrink-0">
                    <Shuffle size={16} aria-hidden="true" />
                    Shuffle
                  </button>
                </div>
                <p className="text-muted mt-2 text-[13px]">Both put new text on every mockup.</p>
              </div>
              <div>
                <p className={name}>Text look</p>
                <Pick wide label="Text look" options={looks} value={look.type} onChange={(type) => paint({ type })} />
              </div>
            </div>
            <div>
              <p className={name}>Font</p>
              <div className="flex flex-wrap gap-2.5" role="group" aria-label="Font">
                {fonts.map(([id, text, family]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => paint({ font: id })}
                    aria-pressed={look.font === id}
                    className={`chip h-10 cursor-pointer px-5 text-sm ${look.font === id ? "chip-active" : "hover:bg-surface-2"}`}
                    style={family ? { fontFamily: family } : undefined}
                  >
                    {text}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "style" && (
          <div>
            <div className="grid grid-cols-3 gap-1.5 @min-[270px]:gap-2 @md:grid-cols-4 @md:gap-3.5 @2xl:grid-cols-6">
              {styles.map(([id, text]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => patch(current.id, { style: id })}
                  aria-pressed={current.style === id}
                  className={`cursor-pointer rounded-xl border p-0.5 text-[11px] font-medium tracking-tight transition-colors @min-[270px]:p-1 @min-[330px]:text-xs @md:p-1.5 @md:text-[13px] @md:tracking-normal ${
                    current.style === id ? "border-accent bg-surface-2 text-ink" : "border-line text-ink-2 hover:bg-surface-2"
                  }`}
                >
                  <span className="block aspect-[4/5] overflow-hidden rounded-lg">
                    <StyleTile slide={current} style={id} look={look} mates={mates} />
                  </span>
                  <span className="mt-1.5 mb-0.5 block truncate">{text}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-muted text-[13px]">The style changes for mockup {index + 1} only.</p>
              <div className="flex items-center gap-6">
                <button type="button" onClick={() => restyle(() => current.style)} className={quick}>
                  <CopyCheck size={16} aria-hidden="true" />
                  Use for all
                </button>
                <button type="button" onClick={() => restyle((i) => mix[i % mix.length])} className={quick}>
                  <Layers size={16} aria-hidden="true" />
                  Mix styles
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === "colours" && (
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-ink text-sm font-medium">Background</p>
              <Pick
                label="Background type"
                options={[
                  ["gradient", "Gradient"],
                  ["solid", "Solid"],
                ]}
                value={tone.fill}
                onChange={(fill) => shade({ fill })}
              />
            </div>
            <div className="flex flex-wrap gap-3 p-1">
              {backdrops.map(([a, b]) => {
                const active = tone.c1 === a && (tone.fill === "solid" || tone.c2 === b);
                return (
                  <button
                    key={a + b}
                    type="button"
                    onClick={() => shade({ c1: a, c2: b, ink: inks.slice(0, 2).includes(tone.ink) ? inkOn(a) : tone.ink })}
                    aria-pressed={active}
                    aria-label={`Background ${a} to ${b}`}
                    className={`h-11 w-11 cursor-pointer rounded-full ${active ? picked : ""}`}
                    style={{ background: tone.fill === "solid" ? a : `linear-gradient(135deg, ${a}, ${b})` }}
                  />
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-6">
              <Swatch label={tone.fill === "solid" ? "Own colour" : "Start"} value={tone.c1} open={wheel === "c1"} onClick={() => turnWheel("c1")} />
              {tone.fill !== "solid" && <Swatch label="End" value={tone.c2} open={wheel === "c2"} onClick={() => turnWheel("c2")} />}
            </div>
            {wheel === "c1" && <Wheel label={tone.fill === "solid" ? "Own colour" : "Start colour"} value={tone.c1} onChange={(c1) => shade({ c1 })} />}
            {wheel === "c2" && tone.fill !== "solid" && <Wheel label="End colour" value={tone.c2} onChange={(c2) => shade({ c2 })} />}
            <div className="border-line mt-6 grid gap-6 border-t pt-6 @2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <div>
                <p className={name}>Text colour</p>
                <div className="flex flex-wrap items-center gap-2.5 p-1">
                  {inks.map((ink) => (
                    <button
                      key={ink}
                      type="button"
                      onClick={() => shade({ ink })}
                      aria-pressed={tone.ink === ink}
                      aria-label={`Text colour ${ink}`}
                      className={`border-line h-10 w-10 cursor-pointer rounded-full border ${tone.ink === ink ? picked : ""}`}
                      style={{ background: ink }}
                    />
                  ))}
                  <Swatch label="Own" value={tone.ink} open={wheel === "ink"} onClick={() => turnWheel("ink")} />
                </div>
                {wheel === "ink" && <Wheel label="Text colour" value={tone.ink} onChange={(ink) => shade({ ink })} />}
              </div>
              <div>
                <p className={name}>Phone frame</p>
                <Pick
                  label="Phone colour"
                  options={[
                    ["dark", "Dark"],
                    ["light", "Light"],
                  ]}
                  value={look.frame}
                  onChange={(frame) => paint({ frame })}
                />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-muted text-[13px]">Background and text colour change for mockup {index + 1} only.</p>
              <div className="flex items-center gap-6">
                <button type="button" onClick={() => retint(() => current.tint)} className={quick}>
                  <CopyCheck size={16} aria-hidden="true" />
                  Use for all
                </button>
                <button type="button" onClick={() => retint((i) => tintOf(i))} className={quick}>
                  <Palette size={16} aria-hidden="true" />
                  Mix colours
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-auto pt-6">
          <div className="border-line flex flex-wrap items-center justify-between gap-3 border-t pt-5">
            <p className="text-ink-2 text-sm">
              Editing mockup {index + 1} of {slides.length}
            </p>
            <div className="flex gap-2.5">
              <button type="button" onClick={() => setPickedId(slides[index - 1].id)} disabled={index === 0} className="btn btn-outline px-3.5">
                <ChevronLeft size={16} aria-hidden="true" />
                Previous
              </button>
              <button type="button" onClick={() => setPickedId(slides[index + 1].id)} disabled={index === slides.length - 1} className="btn btn-outline px-3.5">
                Next
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {mini && !full && (
        <button
          type="button"
          onClick={() => stageBox.current.scrollIntoView({ behavior: "smooth", block: "center" })}
          aria-label="Back to the preview"
          title="Back to the preview"
          className="border-line bg-surface fixed right-3 bottom-3 z-40 w-[76px] cursor-pointer rounded-xl border p-1 shadow-xl"
        >
          <Shot slide={current} look={look} mates={mates} width={152} className="block h-auto w-full rounded-lg" />
        </button>
      )}

      {full && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setFull(false)}>
          <button
            type="button"
            onClick={() => setFull(false)}
            aria-label="Close full view"
            className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X size={20} aria-hidden="true" />
          </button>
          <Shot slide={current} look={look} mates={mates} width={860} className="block h-auto max-h-[92vh] w-auto max-w-full rounded-2xl" />
        </div>
      )}
    </div>
  );
}
