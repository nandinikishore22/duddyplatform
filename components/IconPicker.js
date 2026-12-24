"use client";

import { useRef, useState } from "react";
import {
  Bell, BookOpen, Calendar, Camera, Check, CircleCheck, Clock, Coffee, Crown, Download, Dumbbell, Flame, Gamepad2, Gift, Globe,
  GraduationCap, Heart, House, Leaf, MapPin, MessageCircle, Music, PawPrint, Plane, Play, Rocket, Scissors, ShoppingBag, ShoppingCart,
  Sparkles, Star, Truck, User, Utensils, Wallet, Zap,
} from "lucide-react";
import {
  artRatio, fillsCorners, fromHsv, iconStyles, inkFor, isPackageName, palette, photoScale, styleBackground, styleInk, toHex, toHsv,
  toRgb,
} from "@/lib/appicon";
import { downloadIconPack, packContents } from "@/lib/iconpack";

const choices = [
  ["shopping-cart", "Cart", ShoppingCart], ["shopping-bag", "Bag", ShoppingBag], ["heart", "Heart", Heart], ["star", "Star", Star],
  ["house", "Home", House], ["message-circle", "Chat", MessageCircle], ["calendar", "Calendar", Calendar], ["camera", "Camera", Camera],
  ["music", "Music", Music], ["book-open", "Book", BookOpen], ["map-pin", "Location", MapPin], ["zap", "Bolt", Zap],
  ["user", "Profile", User], ["circle-check", "Check", CircleCheck], ["clock", "Clock", Clock], ["wallet", "Wallet", Wallet],
  ["dumbbell", "Fitness", Dumbbell], ["utensils", "Food", Utensils], ["graduation-cap", "Learning", GraduationCap], ["truck", "Delivery", Truck],
  ["globe", "Globe", Globe], ["bell", "Bell", Bell], ["scissors", "Salon", Scissors], ["play", "Play", Play],
  ["rocket", "Rocket", Rocket], ["sparkles", "Sparkle", Sparkles], ["flame", "Flame", Flame], ["leaf", "Leaf", Leaf],
  ["crown", "Crown", Crown], ["gift", "Gift", Gift], ["gamepad-2", "Games", Gamepad2], ["coffee", "Cafe", Coffee],
  ["plane", "Travel", Plane], ["paw-print", "Pets", PawPrint],
];
const iconByName = Object.fromEntries(choices.map(([name, , Icon]) => [name, Icon]));

const shapes = { round: "50%", squircle: "30%", ios: "22.5%" };
const clamp = (value) => Math.min(1, Math.max(0, value));
const swatchShine = "linear-gradient(145deg, rgba(255,255,255,0.3), rgba(255,255,255,0) 55%)";
const swatchShadow = "inset 0 0 0 1px rgba(255,255,255,0.16), 0 2px 6px rgba(0,0,0,0.28)";

export function ProjectIcon({ icon, name, size = 48, shape = "ios" }) {
  const Icon = icon.type === "preset" ? iconByName[icon.name] : null;
  const isImage = icon.type === "image";
  const style = isImage ? "flat" : (icon.style ?? "flat");
  const art = artRatio(style);
  const depth = style === "flat" ? "none" : `0 ${size * 0.02}px ${size * 0.05}px rgba(0, 0, 0, 0.25)`;
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden font-bold"
      style={{
        width: size,
        height: size,
        borderRadius: shapes[shape],
        backgroundColor: icon.color,
        backgroundImage: isImage && icon.url ? `url(${icon.url})` : "none",
        ...styleBackground(icon.color, style),
        backgroundSize: isImage && shape !== "ios" ? `${photoScale(icon.solid) * 150}%` : "cover",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        color: styleInk(icon.color, style),
        fontSize: size * 0.5 * art,
        textShadow: depth,
      }}
      aria-hidden="true"
    >
      {isImage ? null : Icon ? (
        <Icon size={size * 0.54 * art} strokeWidth={2} style={{ filter: style === "flat" ? "none" : `drop-shadow(${depth})` }} />
      ) : (
        (name.trim()[0] || "A").toUpperCase()
      )}
    </span>
  );
}

function ColorPicker({ color, onChange }) {
  const [hsv, setHsv] = useState(() => toHsv(...toRgb(color)));
  const [open, setOpen] = useState(false);
  const [hexText, setHexText] = useState(color.toUpperCase());
  const box = useRef(null);
  const rgb = toRgb(color);

  function apply(hex, next, keepText) {
    const [h, s, v] = toHsv(...toRgb(hex));
    setHsv(next ?? [s > 0 && v > 0 ? h : hsv[0], s, v]);
    if (!keepText) setHexText(hex.toUpperCase());
    onChange(hex);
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

  return (
    <div>
      <div className="grid grid-cols-6 justify-items-center gap-y-3.5 py-1">
        {palette.map((item) => {
          const active = color === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => apply(item)}
              aria-label={`Colour ${item}`}
              aria-pressed={active}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-110 ${active ? "scale-110" : ""}`}
              style={{
                backgroundColor: item,
                backgroundImage: swatchShine,
                boxShadow: active ? `0 0 0 3px var(--surface), 0 0 0 5px ${item}` : swatchShadow,
              }}
            >
              {active && <Check size={18} strokeWidth={3} color={inkFor(item)} aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="More colours"
          aria-expanded={open}
          title="More colours"
          className="h-10 w-10 cursor-pointer rounded-full transition-transform duration-150 hover:scale-110"
          style={{
            background: "conic-gradient(#f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
            boxShadow: palette.includes(color) ? swatchShadow : `0 0 0 3px var(--surface), 0 0 0 5px ${color}`,
          }}
        />
        <input
          type="text"
          value={hexText}
          onChange={(event) => typeHex(event.target.value)}
          onBlur={() => setHexText(color.toUpperCase())}
          maxLength={7}
          spellCheck={false}
          aria-label="Hex colour"
          className="field h-9 w-[104px] font-mono text-sm"
        />
        {["R", "G", "B"].map((label, index) => (
          <label key={label} className="text-muted flex items-center gap-1.5 text-[13px]">
            {label}
            <input
              type="number"
              min={0}
              max={255}
              value={rgb[index]}
              onChange={(event) => typeRgb(index, event.target.value)}
              className="field h-9 w-[62px] px-2 text-sm"
            />
          </label>
        ))}
      </div>

      {open && (
        <div className="mt-3">
          <div
            ref={box}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              moveKnob(event);
            }}
            onPointerMove={(event) => {
              if (event.buttons) moveKnob(event);
            }}
            className="border-line relative h-32 cursor-crosshair touch-none rounded-xl border"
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

  const rows = packContents(icon.type === "image");

  return (
    <div className="w-full text-left">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span ref={holder} hidden>
        {Icon && <Icon />}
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

export function IconOptions({ name, icon, setIcon, pkg, setPkg }) {
  const [fileNote, setFileNote] = useState(null);
  const letter = (name.trim()[0] || "A").toUpperCase();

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
      setIcon({ ...icon, type: "image", url, solid: fillsCorners(img) });
      setFileNote(
        w < 1024
          ? { tone: "text-gold", text: `Works, but ${w} x ${h} may look soft on big screens. 1024 x 1024 is best.` }
          : { tone: "text-success", text: "Image added. Clear parts are filled with the background colour." }
      );
    };
    img.onerror = () => fail("This file could not be opened as an image.");
    img.src = url;
  }

  const pkgOk = isPackageName(pkg);

  return (
    <div className="flex flex-col gap-5">
      {icon.type !== "image" && (
        <div>
          <p className="eyebrow mb-2">Style</p>
          <div className="grid grid-cols-4 gap-2">
            {iconStyles.map(([value, label]) => {
              const active = (icon.style ?? "flat") === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setIcon({ ...icon, style: value })}
                  aria-pressed={active}
                  className={`text-ink-2 flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 text-[12px] font-medium ${
                    active ? "border-accent bg-surface-2 text-ink" : "border-line hover:bg-surface-2"
                  }`}
                >
                  <ProjectIcon icon={{ ...icon, style: value }} name={name} size={40} />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <p className="eyebrow mb-2">Colour</p>
        <ColorPicker color={icon.color} onChange={(color) => setIcon({ ...icon, color })} />
      </div>

      <div>
        <p className="eyebrow mb-2">Icon</p>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
          <button
            type="button"
            onClick={() => setIcon({ ...icon, type: "letter", name: "" })}
            aria-pressed={icon.type === "letter"}
            title="First letter"
            className={`flex h-11 cursor-pointer items-center justify-center rounded-lg border text-lg font-bold ${
              icon.type === "letter" ? "border-accent bg-primary text-white" : "border-line text-ink-2 hover:bg-surface-2"
            }`}
          >
            {letter}
          </button>
          {choices.map(([value, label, Icon]) => {
            const active = icon.type === "preset" && icon.name === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setIcon({ ...icon, type: "preset", name: value })}
                aria-pressed={active}
                aria-label={label}
                title={label}
                className={`flex h-11 cursor-pointer items-center justify-center rounded-lg border ${
                  active ? "border-accent bg-primary text-white" : "border-line text-ink-2 hover:bg-surface-2"
                }`}
              >
                <Icon size={20} aria-hidden="true" />
              </button>
            );
          })}
        </div>
        <p className="text-muted mt-2 text-[13px]">If you do not pick one, the first letter of the app name is used.</p>
      </div>

      <details className="border-line border-t pt-4">
        <summary className="text-ink cursor-pointer text-sm font-semibold">Advanced options</summary>
        <div className="mt-4 flex flex-col gap-4">
          <div>
            <label htmlFor="icon-file" className="text-ink-2 text-sm">
              Use your own image
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <input id="icon-file" type="file" accept="image/png,image/jpeg" onChange={pickFile} className="text-ink-2 max-w-full text-sm" />
              {icon.type === "image" && (
                <button
                  type="button"
                  onClick={() => {
                    setIcon({ ...icon, type: icon.name ? "preset" : "letter", url: "" });
                    setFileNote(null);
                  }}
                  className="text-accent cursor-pointer text-sm font-semibold hover:underline"
                >
                  Remove image
                </button>
              )}
            </div>
            <p className="text-muted mt-1.5 text-[13px]">Square PNG or JPG. 1024 x 1024 is best, 512 x 512 is the minimum.</p>
            {fileNote && <p className={`mt-1.5 text-[13px] ${fileNote.tone}`}>{fileNote.text}</p>}
          </div>
          <div>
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
      </details>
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
