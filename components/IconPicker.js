"use client";

import { useRef, useState } from "react";
import { Check, ChevronDown, Download, SlidersHorizontal } from "lucide-react";
import { choices, iconByName, iconGroups } from "./iconChoices";
import {
  artRatio, fillLine, fromHsv, gradients, iconStyles, iconWeights, inkFor, isPackageName, lookOf, mix, palette, partnerColor, photoEdge, photoReach,
  photoScale,
  styleBackground, styleInk, toHex, toHsv, toRgb, weightOf,
} from "@/lib/appicon";
import { downloadIconPack, packContents } from "@/lib/iconpack";

const shapes = { round: "50%", squircle: "30%", ios: "22.5%" };
const clamp = (value) => Math.min(1, Math.max(0, value));
const swatchShadow = "inset 0 0 0 1px rgba(255,255,255,0.16), 0 2px 6px rgba(0,0,0,0.28)";
const ring = (color) => `0 0 0 3px var(--surface), 0 0 0 5px ${color}`;
// the size follows the room the colour column has at each width
const dot =
  "h-8 w-8 cursor-pointer rounded-full transition-transform duration-150 min-[360px]:h-9 min-[360px]:w-9 min-[420px]:h-10 min-[420px]:w-10 sm:h-11 sm:w-11 md:h-10 md:w-10 lg:h-11 lg:w-11 xl:h-[42px] xl:w-[42px]";
const isPreset = (icon) => gradients.some(([a, b]) => a === icon.color && b === icon.color2);

export function ProjectIcon({ icon, name, size = 48, shape = "ios" }) {
  const Icon = icon.type === "preset" ? iconByName[icon.name] : null;
  const isImage = icon.type === "image";
  const look = lookOf(isImage ? { ...icon, style: "plain" } : icon);
  const art = artRatio(look.style);
  const flat = !look.gradient && look.style === "plain";
  const depth = flat ? "none" : `0 ${size * 0.02}px ${size * 0.05}px rgba(0, 0, 0, 0.25)`;
  const back = styleBackground(look);
  // an uploaded picture sits on top of the background
  const picture =
    isImage && icon.url
      ? {
          backgroundImage: [`url(${icon.url})`, back.backgroundImage].filter(Boolean).join(", "),
          backgroundSize: `${shape === "ios" ? "cover" : photoScale(icon.reach) * 150 + "%"}, cover`,
        }
      : null;
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden font-bold"
      style={{
        width: size,
        height: size,
        borderRadius: shapes[shape],
        backgroundColor: look.colors[0],
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        ...back,
        ...picture,
        color: styleInk(look),
        fontSize: size * 0.5 * art,
        textShadow: depth,
      }}
      aria-hidden="true"
    >
      {isImage ? null : Icon ? (
        <Icon size={size * 0.56 * art} weight={weightOf(icon)} style={{ filter: flat ? "none" : `drop-shadow(${depth})` }} />
      ) : (
        (name.trim()[0] || "A").toUpperCase()
      )}
    </span>
  );
}

function Swatch({ label, active, background, ringColor, ink, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={`${dot} flex items-center justify-center hover:scale-110 ${active ? "scale-110" : ""}`}
      style={{ background, boxShadow: active ? ring(ringColor) : swatchShadow }}
    >
      {active && <Check size={18} strokeWidth={3} color={ink} aria-hidden="true" />}
    </button>
  );
}

// solid colour or a gradient of two colours, each swatch shows exactly what it gives
// allowNone is for an uploaded picture, it can go without any colour behind it
function ColorPicker({ title, icon, onChange, allowNone }) {
  const gradient = icon.fill === "gradient";
  const fill = allowNone && icon.fill === "none" ? "none" : gradient ? "gradient" : "solid";
  const kinds = [...(allowNone ? [["none", "None"]] : []), ["solid", "Solid"], ["gradient", "Gradient"]];
  const [stop, setStop] = useState("color");
  const key = gradient ? stop : "color";
  const color = icon[key] || icon.color;
  const [hsv, setHsv] = useState(() => toHsv(...toRgb(color)));
  const [open, setOpen] = useState(false);
  const [hexText, setHexText] = useState(color.toUpperCase());
  const box = useRef(null);
  const rgb = toRgb(color);
  const custom = gradient ? !isPreset(icon) : !palette.includes(icon.color);

  // keeps the wheel and the hex box on the colour being edited
  function show(hex) {
    setHsv(toHsv(...toRgb(hex)));
    setHexText(hex.toUpperCase());
  }

  function apply(hex, next, keepText) {
    const [h, s, v] = toHsv(...toRgb(hex));
    setHsv(next ?? [s > 0 && v > 0 ? h : hsv[0], s, v]);
    if (!keepText) setHexText(hex.toUpperCase());
    onChange({ [key]: hex });
  }

  function pickFill(next) {
    if (next === "none") return onChange({ fill: "none" });
    if (next === "solid") {
      onChange({ fill: "solid" });
      return show(icon.color);
    }
    const color2 = icon.color2 || partnerColor(icon.color);
    onChange({ fill: "gradient", color2 });
    show(stop === "color2" ? color2 : icon.color);
  }

  function pickStop(next) {
    setStop(next);
    show(icon[next]);
  }

  function pickGradient(a, b) {
    onChange({ color: a, color2: b });
    show(stop === "color2" ? b : a);
  }

  function moveKnob(event) {
    const rect = box.current.getBoundingClientRect();
    const s = clamp((event.clientX - rect.left) / rect.width);
    const v = 1 - clamp((event.clientY - rect.top) / rect.height);
    apply(toHex(...fromHsv(hsv[0], s, v)), [hsv[0], s, v]);
  }

  function typeHex(value) {
    setHexText(value);
    let v = value.trim().replace(/^#/, "");
    if (/^[0-9a-f]{3}$/i.test(v)) v = v.replace(/./g, "$&$&");
    if (/^[0-9a-f]{6}$/i.test(v)) apply("#" + v.toLowerCase(), null, true);
  }

  function typeRgb(index, value) {
    const next = [...rgb];
    next[index] = Math.min(255, Math.max(0, parseInt(value, 10) || 0));
    apply(toHex(...next));
  }

  const head = (
    <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
      <p className="eyebrow">{title}</p>
      <div className="bg-surface-2 inline-flex rounded-lg p-1" role="group" aria-label="Colour type">
        {kinds.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => pickFill(value)}
            aria-pressed={fill === value}
            className={`cursor-pointer rounded-md px-3 py-1 text-[12.5px] font-semibold ${fill === value ? "bg-primary text-white" : "text-ink-2 hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );

  if (fill === "none") {
    return (
      <div>
        {head}
        <p className="text-muted text-[13px]">
          No colour is put behind the image. Where Android needs something around it, the colour from the edge of the image is used, or white
          when the edge is clear.
        </p>
      </div>
    );
  }

  return (
    <div>
      {head}

      <div className="grid grid-cols-7 justify-items-center gap-y-3.5 py-1">
        {gradient
          ? gradients.map(([a, b]) => (
              <Swatch
                key={a + b}
                label={`Gradient ${a} to ${b}`}
                active={icon.color === a && icon.color2 === b}
                background={fillLine([a, b])}
                ringColor={a}
                ink={inkFor(mix(a, b))}
                onClick={() => pickGradient(a, b)}
              />
            ))
          : palette.map((item) => (
              <Swatch
                key={item}
                label={`Colour ${item}`}
                active={icon.color === item}
                background={item}
                ringColor={item}
                ink={inkFor(item)}
                onClick={() => apply(item)}
              />
            ))}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="More colours"
          aria-expanded={open}
          title="Custom colour"
          className={`${dot} hover:scale-110`}
          style={{
            background: "conic-gradient(#f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
            boxShadow: custom || open ? ring(color) : swatchShadow,
          }}
        />
      </div>

      {open && (
        <div className="bg-surface-2 mt-3 rounded-xl p-3">
          <div className="flex flex-wrap items-center gap-2">
            {gradient &&
              [["color", "Start"], ["color2", "End"]].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => pickStop(value)}
                  aria-pressed={stop === value}
                  className={`flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-[13px] font-medium ${
                    stop === value ? "border-accent bg-surface text-ink" : "border-line text-ink-2 hover:bg-surface"
                  }`}
                >
                  <span className="h-4 w-4 rounded-full" style={{ background: icon[value], boxShadow: swatchShadow }} />
                  {label}
                </button>
              ))}
            <input
              type="text"
              value={hexText}
              onChange={(event) => typeHex(event.target.value)}
              onBlur={() => setHexText(color.toUpperCase())}
              maxLength={7}
              spellCheck={false}
              aria-label="Hex colour"
              className="field h-9 w-[96px] font-mono text-sm"
            />
            {["R", "G", "B"].map((label, index) => (
              <label key={label} className="text-muted flex items-center gap-1 text-[13px]">
                {label}
                <input
                  type="number"
                  min={0}
                  max={255}
                  value={rgb[index]}
                  onChange={(event) => typeRgb(index, event.target.value)}
                  className="field h-9 w-[58px] px-2 text-sm"
                />
              </label>
            ))}
          </div>
          {gradient && <p className="text-muted mt-2 text-[13px]">Pick Start or End, then change that colour.</p>}
          <div
            ref={box}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              moveKnob(event);
            }}
            onPointerMove={(event) => {
              if (event.buttons) moveKnob(event);
            }}
            className="border-line relative mt-3 h-24 cursor-crosshair touch-none rounded-xl border"
            style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv[0]}, 100%, 50%))` }}
          >
            <span
              className="pointer-events-none absolute -mt-2 -ml-2 h-4 w-4 rounded-full border-2 border-white shadow"
              style={{ left: `${hsv[1] * 100}%`, top: `${(1 - hsv[2]) * 100}%` }}
            />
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
            className="mt-3 h-3 w-full cursor-pointer appearance-none rounded-full [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-black/60 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-black/60 [&::-webkit-slider-thumb]:bg-white"
            style={{ background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" }}
          />
        </div>
      )}
    </div>
  );
}

export function DownloadPack({ name, icon, pkg }) {
  const holder = useRef(null);
  const [status, setStatus] = useState({ state: "idle" });
  const Icon = icon.type === "preset" ? iconByName[icon.name] : null;

  async function download() {
    setStatus({ state: "working" });
    try {
      const count = await downloadIconPack({
        appName: name,
        packageName: pkg,
        icon,
        glyph: holder.current?.querySelector("svg")?.innerHTML ?? "",
        imageUrl: icon.url,
      });
      setStatus({ state: "done", count });
    } catch {
      setStatus({ state: "error" });
    }
  }

  const rows = packContents();

  return (
    <div className="w-full text-left">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span ref={holder} hidden>
        {Icon && <Icon weight={weightOf(icon)} />}
      </span>
      <button type="button" onClick={download} disabled={status.state === "working"} className="btn btn-outline disabled:opacity-60">
        <Download size={16} aria-hidden="true" />
        {status.state === "working" ? "Making the pack" : "Download icon pack (.zip)"}
      </button>
      <span className={`text-[13px] ${status.state === "error" ? "text-danger" : "text-muted"}`}>
        {status.state === "done"
          ? `Downloaded, ${status.count} icons`
          : status.state === "error"
            ? "Could not make the pack. Please try again."
            : `${rows.length} icons for iOS, Android and web`}
      </span>
      </div>
      <details className="mt-2.5">
        <summary className="text-accent cursor-pointer text-[13px] font-semibold">See what is in the zip</summary>
        <div className="border-line mt-2 rounded-xl border px-3.5 py-1">
          {["iOS", "Android", "Web"].map((group) => (
            <div key={group} className="border-line border-b py-2.5 last:border-b-0">
              <p className="text-ink text-[13px] font-semibold">{group} folder</p>
              <ul className="mt-1.5 flex flex-col gap-2">
                {rows
                  .filter((row) => row[0] === group)
                  .map(([, path, size, use]) => (
                    <li key={path} className="text-[12.5px] leading-snug">
                      <span className="text-ink-2 font-mono">{path.split("/").pop()}</span>
                      <span className="text-ink ml-2 font-semibold">{size}</span>
                      <span className="text-muted block">{use}</span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
          <p className="text-muted py-2.5 text-[12.5px]">The zip also has a README.txt with this list.</p>
        </div>
      </details>
    </div>
  );
}

const chip = "cursor-pointer rounded-full border px-3 py-1 text-[12.5px] font-medium whitespace-nowrap";
const tile = "flex cursor-pointer items-center justify-center rounded-xl border transition-transform duration-150 hover:scale-105";

function IconGrid({ name, icon, setIcon, wide }) {
  const [group, setGroup] = useState("All");
  const letter = (name.trim()[0] || "A").toUpperCase();
  const weight = weightOf(icon);
  const tall = wide ? "h-12 lg:h-14" : "h-12";
  const list = group === "All" ? choices : iconGroups.find(([label]) => label === group)[1];
  // the picked tile is shown in the colour of the icon
  const look = lookOf({ ...icon, style: "plain" });
  const picked = { ...styleBackground(look), backgroundColor: look.colors[0], color: styleInk(look), borderColor: "transparent" };
  // the other tiles carry a light tint of the same colour
  const tint = {
    backgroundColor: `color-mix(in srgb, ${look.colors[0]} 14%, transparent)`,
    color: `color-mix(in srgb, ${look.colors[0]} 60%, currentColor)`,
    borderColor: "transparent",
  };

  return (
    <div>
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <p className="eyebrow">Icon</p>
        <div className="bg-surface-2 inline-flex rounded-lg p-1" role="group" aria-label="Icon look">
          {iconWeights.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setIcon({ ...icon, weight: value })}
              aria-pressed={weight === value}
              className={`cursor-pointer rounded-md px-3 py-1 text-[12.5px] font-semibold ${weight === value ? "bg-primary text-white" : "text-ink-2 hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-3.5 flex flex-wrap gap-2">
        {["All", ...iconGroups.map(([label]) => label)].map((label) => (
          <button
            key={label}
            type="button"
            onClick={() => setGroup(label)}
            aria-pressed={group === label}
            className={`${chip} ${group === label ? "border-accent bg-surface-2 text-ink" : "border-line text-ink-2 hover:bg-surface-2"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        className={`grid max-h-[244px] grid-cols-5 gap-2 overflow-y-auto p-1 sm:grid-cols-7 ${wide ? "md:grid-cols-5 lg:max-h-[262px] lg:grid-cols-6 lg:gap-2.5 xl:grid-cols-5" : ""}`}
      >
        <button
          type="button"
          onClick={() => setIcon({ ...icon, type: "letter", name: "" })}
          aria-pressed={icon.type === "letter"}
          title="First letter"
          className={`${tile} ${tall} text-lg font-bold`}
          style={icon.type === "letter" ? picked : tint}
        >
          {letter}
        </button>
        {list.map(([value, label, Icon]) => {
          const active = icon.type === "preset" && icon.name === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setIcon({ ...icon, type: "preset", name: value })}
              aria-pressed={active}
              aria-label={label}
              title={label}
              className={`${tile} ${tall}`}
              style={active ? picked : tint}
            >
              <Icon size={28} weight={weight} aria-hidden="true" className={wide ? "lg:h-8 lg:w-8" : ""} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// wide puts the colour and the icon list side by side, head is shown beside the advanced button
export function IconOptions({ name, icon, setIcon, pkg, setPkg, wide, head }) {
  const [fileNote, setFileNote] = useState(null);
  const [open, setOpen] = useState(false);

  function pickFile(event) {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    const fail = (text) => {
      setFileNote({ tone: "text-danger", text });
      input.value = "";
    };
    if (!/^image\/(png|jpeg)$/.test(file.type)) return fail("Only PNG or JPG images work.");
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      if (Math.abs(w - h) > Math.max(w, h) * 0.01) return fail(`The image should be square. This one is ${w} x ${h}.`);
      if (w < 512) return fail(`The image is too small (${w} x ${h}). Minimum is 512 x 512.`);
      setIcon({ ...icon, type: "image", url, reach: photoReach(img), edge: photoEdge(img), fill: "none" });
      setFileNote(
        w < 1024
          ? { tone: "text-gold", text: `Works, but ${w} x ${h} may look soft on big screens. 1024 x 1024 is best.` }
          : { tone: "text-success", text: "Image added with no colour behind it. Pick Solid or Gradient under Background if you want one." }
      );
    };
    img.onerror = () => fail("This file could not be opened as an image.");
    img.src = url;
  }

  const pkgOk = isPackageName(pkg);

  return (
    <div className="flex flex-col gap-6 md:gap-7">
      <div className={head ? "grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end" : ""}>
        {head}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="icon-advanced"
          className={`flex h-[42px] w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border px-3 text-left text-sm ${
            open ? "border-accent bg-surface-2" : "border-line hover:bg-surface-2"
          }`}
        >
          <SlidersHorizontal size={16} aria-hidden="true" className="text-accent shrink-0" />
          <span className="text-ink font-semibold whitespace-nowrap">Advanced options</span>
          <span className="text-muted min-w-0 flex-1 truncate text-[13px]">
            {icon.type === "image" ? "Your image is in use" : "Own image, package name"}
          </span>
          <ChevronDown size={16} aria-hidden="true" className={`text-ink-2 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      <div id="icon-advanced" hidden={!open} className={`bg-surface-2 grid gap-4 rounded-xl p-4 ${wide ? "md:grid-cols-2" : ""}`}>
        <div className="min-w-0">
          <label htmlFor="icon-file" className="text-ink-2 text-sm">
            Use your own image
          </label>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <input id="icon-file" type="file" accept="image/png,image/jpeg" onChange={pickFile} className="text-ink-2 max-w-full text-sm" />
            {icon.type === "image" && (
              <button
                type="button"
                onClick={() => {
                  // the colour comes back when the picture is taken off
                  const fill = icon.fill === "none" ? (icon.color2 ? "gradient" : "solid") : icon.fill;
                  setIcon({ ...icon, type: icon.name ? "preset" : "letter", url: "", fill });
                  setFileNote(null);
                }}
                className="text-accent cursor-pointer text-sm font-semibold hover:underline"
              >
                Remove image
              </button>
            )}
          </div>
          <p className="text-muted mt-1.5 text-[13px]">
            Square PNG or JPG. 1024 x 1024 is best, 512 x 512 is the minimum. The Android themed icon is made from the shape in the image, so a
            simple logo on a plain background works best.
          </p>
          {fileNote && <p className={`mt-1.5 text-[13px] ${fileNote.tone}`}>{fileNote.text}</p>}
        </div>
        <div className="min-w-0">
          <label htmlFor="icon-pkg" className="text-ink-2 text-sm">
            Package name
          </label>
          <input
            id="icon-pkg"
            type="text"
            value={pkg}
            onChange={(event) => setPkg(event.target.value.trim())}
            spellCheck={false}
            className="field mt-1.5 font-mono text-sm"
          />
          <p className={`mt-1.5 text-[13px] ${pkgOk ? "text-muted" : "text-danger"}`}>
            {pkgOk ? "This cannot be changed after the app is on the stores." : "Use small letters, numbers and dots, like com.company.appname"}
          </p>
        </div>
      </div>

      <div className={wide ? "grid gap-6 md:grid-cols-2 md:gap-7" : "flex flex-col gap-6"}>
        <div className="flex min-w-0 flex-col gap-6 md:gap-7">
          {icon.type !== "image" && (
            <div>
              <p className="eyebrow mb-3">Style</p>
              <div className="grid grid-cols-3 gap-2.5">
                {iconStyles.map(([value, label]) => {
                  const active = lookOf(icon).style === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setIcon({ ...icon, style: value })}
                      aria-pressed={active}
                      className={`text-ink-2 flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-1.5 py-2 text-[12px] font-medium ${
                        wide ? "md:flex-col md:gap-2 md:py-3 md:text-[13px]" : ""
                      } ${active ? "border-accent bg-surface-2 text-ink" : "border-line hover:bg-surface-2"}`}
                    >
                      <span className={wide ? "flex md:hidden" : "flex"}>
                        <ProjectIcon icon={{ ...icon, style: value }} name={name} size={26} />
                      </span>
                      {wide && (
                        <span className="hidden md:flex">
                          <ProjectIcon icon={{ ...icon, style: value }} name={name} size={40} />
                        </span>
                      )}
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <ColorPicker
            title={icon.type === "image" ? "Background" : "Colour"}
            icon={icon}
            onChange={(patch) => setIcon({ ...icon, ...patch })}
            allowNone={icon.type === "image"}
          />
        </div>

        <div className={wide ? "md:border-line min-w-0 md:border-l md:pl-7" : "min-w-0"}>
          <IconGrid name={name} icon={icon} setIcon={setIcon} wide={wide} />
        </div>
      </div>
    </div>
  );
}

export function IconPreview({ name, icon, pkg }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="bg-surface-2 flex items-center justify-around gap-3 rounded-xl px-3 py-4">
        {[["round", "Android round"], ["squircle", "Android squircle"], ["ios", "iOS"]].map(([shape, label]) => (
          <span key={shape} className="text-muted flex flex-col items-center gap-2 text-[12px]">
            <ProjectIcon icon={icon} name={name} size={64} shape={shape} />
            {label}
          </span>
        ))}
      </div>

      <DownloadPack name={name} icon={icon} pkg={pkg} />
    </div>
  );
}
