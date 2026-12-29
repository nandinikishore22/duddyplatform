"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Crop, FlipHorizontal2, ImagePlus, RotateCcw, RotateCw, Sparkles, Trash2, Upload } from "lucide-react";
import { photoEdge, photoReach } from "@/lib/appicon";
import { cropOf, drawEdited, drawWhole, filters, flipSides, pixelsAcross, startEdit, turnRight, wholeView, withCrop } from "@/lib/photoedit";

// grey squares behind the clear parts of a picture
const checks = "repeating-conic-gradient(rgba(128, 128, 128, 0.2) 0% 25%, transparent 0% 50%) 50% / 20px 20px";
const tool =
  "border-line text-ink-2 hover:bg-surface-2 hover:text-ink flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[13px] font-medium";
const link = "text-ink-2 hover:text-ink flex cursor-pointer items-center gap-1.5 text-[13px] font-medium";
const main = "bg-primary flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold text-white hover:opacity-90";

function DropArea({ onFile }) {
  const [over, setOver] = useState(false);
  return (
    <label
      htmlFor="icon-file"
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        onFile(event.dataTransfer.files[0]);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-10 text-center transition-colors ${
        over ? "border-accent bg-surface-2" : "border-line hover:border-accent hover:bg-surface-2"
      }`}
    >
      <span className="bg-surface-2 text-accent flex h-12 w-12 items-center justify-center rounded-full">
        <ImagePlus size={22} aria-hidden="true" />
      </span>
      <span className="text-ink text-sm font-semibold">Drop your logo here</span>
      <span className="text-ink-2 text-[13px]">
        or <span className="text-accent font-semibold">browse files</span>
      </span>
      <span className="text-muted mt-1 text-[12.5px]">PNG or JPG, at least 512 px on the shorter side. You can crop it after adding.</span>
    </label>
  );
}

function Thumb({ photo, edit }) {
  const ref = useRef(null);
  useEffect(() => {
    const ctx = ref.current.getContext("2d");
    ctx.clearRect(0, 0, 88, 88);
    ctx.drawImage(drawEdited(photo, edit, 88), 0, 0);
  }, [photo, edit]);
  return <canvas ref={ref} width={88} height={88} className="block aspect-square w-full rounded-lg" style={{ background: checks }} />;
}

function Slide({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center justify-between text-[13px]">
        <span className="text-ink-2 font-medium">{label}</span>
        <span className="text-muted tabular-nums">{value > 0 ? `+${value}` : value}</span>
      </span>
      <input
        type="range"
        min={-50}
        max={50}
        step={1}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="accent-primary block h-1.5 w-full cursor-pointer"
      />
    </label>
  );
}

const tools = [
  ["crop", "Crop"],
  ["filters", "Filters"],
  ["adjust", "Adjust"],
  ["back", "Background"],
];

// the box shows the logo as it will be. crop image puts a frame over the whole picture, its corners are dragged
// the tools beside it: crop, filters, adjust and the colour behind the picture
const SIZE = 560;
const PAD = 30;
const corners = ["nw", "ne", "sw", "se"];
const hold = (value, low, high) => Math.min(high, Math.max(low, value));

function drawFrame(ctx, photo, edit) {
  const v = wholeView(photo, edit, SIZE, PAD);
  const box = cropOf(photo, edit);
  const x = v.left + box.x * v.k;
  const y = v.top + box.y * v.k;
  const w = box.w * v.k;
  const h = box.h * v.k;
  ctx.drawImage(drawWhole(photo, edit, SIZE, PAD), 0, 0);
  // everything outside the frame goes dark
  ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
  ctx.beginPath();
  ctx.rect(0, 0, SIZE, SIZE);
  ctx.rect(x, y, w, h);
  ctx.fill("evenodd");
  ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const part of [1 / 3, 2 / 3]) {
    ctx.moveTo(x + w * part, y);
    ctx.lineTo(x + w * part, y + h);
    ctx.moveTo(x, y + h * part);
    ctx.lineTo(x + w, y + h * part);
  }
  ctx.stroke();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
  ctx.lineWidth = 1.5;
  for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
    ctx.fillRect(cx - 12, cy - 12, 24, 24);
    ctx.strokeRect(cx - 12, cy - 12, 24, 24);
  }
}

function CropBox({ wide, photo, edit, onEdit, onRemove, background }) {
  const frame = useRef(null);
  const grab = useRef(null);
  const [mode, setMode] = useState("crop");
  const [framing, setFraming] = useState(false);
  const [shape, setShape] = useState("square");
  const [before, setBefore] = useState(null);
  const across = pixelsAcross(photo, edit);
  const size = edit.size ?? 1;

  useEffect(() => {
    const ctx = frame.current.getContext("2d");
    ctx.clearRect(0, 0, SIZE, SIZE);
    if (framing) drawFrame(ctx, photo, edit);
    else ctx.drawImage(drawEdited(photo, edit, SIZE), 0, 0);
  }, [photo, edit, framing]);

  useEffect(() => {
    frame.current.style.cursor = framing ? "crosshair" : "";
  }, [framing]);

  // where the pointer is, in pixels of the turned picture
  function spot(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const v = wholeView(photo, edit, SIZE, PAD);
    return [(((event.clientX - rect.left) * SIZE) / rect.width - v.left) / v.k, (((event.clientY - rect.top) * SIZE) / rect.height - v.top) / v.k, v];
  }

  // what is under the pointer: a corner of the frame, the inside of it, or nothing
  function under(px, py, v) {
    const box = cropOf(photo, edit);
    const reach = 46 / v.k;
    const at = { nw: [box.x, box.y], ne: [box.x + box.w, box.y], sw: [box.x, box.y + box.h], se: [box.x + box.w, box.y + box.h] };
    const corner = corners.find((name) => Math.abs(px - at[name][0]) < reach && Math.abs(py - at[name][1]) < reach);
    if (corner) return corner;
    return px > box.x && px < box.x + box.w && py > box.y && py < box.y + box.h ? "move" : null;
  }

  function down(event) {
    if (!framing) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const [px, py, v] = spot(event);
    const kind = under(px, py, v);
    grab.current = kind ? { kind, px, py, box: cropOf(photo, edit) } : null;
    if (kind === "move") event.currentTarget.style.cursor = "grabbing";
  }

  function move(event) {
    if (!framing) return;
    const g = grab.current;
    const [px, py, v] = spot(event);
    if (!g || !event.buttons) {
      // crop cursor over the picture, slanted arrows on the corners, a hand inside the frame
      const kind = under(px, py, v);
      event.currentTarget.style.cursor = !kind ? "crosshair" : kind === "move" ? "grab" : kind === "nw" || kind === "se" ? "nwse-resize" : "nesw-resize";
      return;
    }
    const { box } = g;
    if (g.kind === "move") {
      onEdit(withCrop(photo, edit, { ...box, x: hold(box.x + px - g.px, 0, v.w - box.w), y: hold(box.y + py - g.py, 0, v.h - box.h) }));
      return;
    }
    // the corner across from the one held stays where it is
    const right = g.kind.includes("e");
    const bottom = g.kind.includes("s");
    const ax = right ? box.x : box.x + box.w;
    const ay = bottom ? box.y : box.y + box.h;
    const least = Math.min(v.w, v.h) * 0.1;
    let w = Math.max(least, (hold(px, 0, v.w) - ax) * (right ? 1 : -1));
    let h = Math.max(least, (hold(py, 0, v.h) - ay) * (bottom ? 1 : -1));
    if (shape === "square") w = h = Math.min(Math.max(w, h), right ? v.w - ax : ax, bottom ? v.h - ay : ay);
    onEdit(withCrop(photo, edit, { x: right ? ax : ax - w, y: bottom ? ay : ay - h, w, h }));
  }

  function startCrop() {
    setBefore(edit.crop ?? null);
    setFraming(true);
  }

  function pickShape(next) {
    setShape(next);
    if (next !== "square") return;
    const box = cropOf(photo, edit);
    const side = Math.min(box.w, box.h);
    onEdit(withCrop(photo, edit, { x: box.x + (box.w - side) / 2, y: box.y + (box.h - side) / 2, w: side, h: side }));
  }

  function pickTool(next) {
    setMode(next);
    setFraming(false);
  }

  return (
    <div className={wide ? "grid gap-6 md:grid-cols-2 md:gap-7" : "flex flex-col gap-5"}>
      <div className="min-w-0">
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <p className="eyebrow">Crop and edit</p>
          <div className="flex items-center gap-4">
            <label htmlFor="icon-file" className={link}>
              <Upload size={14} aria-hidden="true" />
              Replace
            </label>
            <button type="button" onClick={onRemove} className={`${link} hover:text-danger`}>
              <Trash2 size={14} aria-hidden="true" />
              Remove
            </button>
          </div>
        </div>

        <canvas
          ref={frame}
          width={SIZE}
          height={SIZE}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={(event) => {
            if (grab.current?.kind === "move") event.currentTarget.style.cursor = "grab";
            grab.current = null;
          }}
          aria-label={framing ? "Crop frame. Drag its corners to choose the part to keep." : "Your logo as it will look in the icon."}
          className="border-line mx-auto block aspect-square w-full max-w-[250px] touch-none rounded-2xl border"
          style={{ background: checks }}
        />

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-muted text-[12.5px]">{framing ? "Drag the corners to crop" : "This is how your logo will look"}</span>
          <button
            type="button"
            onClick={() => {
              setFraming(false);
              onEdit(startEdit);
            }}
            className={link}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset all
          </button>
        </div>
        {across < 1024 && (
          <p className="text-gold mt-2.5 text-[13px]">
            This part of the image is only {across} px wide, so the icon may look a little blurry. Use an image of 1024 px or more for a sharp icon.
          </p>
        )}
      </div>

      <div className={wide ? "md:border-line min-w-0 md:border-l md:pl-7" : "min-w-0"}>
        <div role="group" aria-label="Edit tools" className="bg-surface-2 flex gap-1 rounded-lg p-1">
          {tools.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => pickTool(value)}
              aria-pressed={mode === value}
              className={`flex-auto cursor-pointer rounded-md px-1.5 py-1.5 text-[12px] font-semibold whitespace-nowrap min-[380px]:px-2 min-[380px]:text-[12.5px] ${
                mode === value ? "bg-primary text-white" : "text-ink-2 hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-5">
          {mode === "crop" && framing && (
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-ink-2 text-[13px] font-medium">Crop shape</p>
                <div className="bg-surface-2 inline-flex rounded-lg p-1" role="group" aria-label="Crop shape">
                  {[["square", "Square"], ["free", "Free"]].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => pickShape(value)}
                      aria-pressed={shape === value}
                      className={`cursor-pointer rounded-md px-3 py-1 text-[12.5px] font-semibold ${shape === value ? "bg-primary text-white" : "text-ink-2 hover:text-ink"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-muted mt-3.5 text-[13px]">
                Drag the corners of the frame to choose the part to keep. Drag inside the frame to move it. The dark part is cut off.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => setFraming(false)} className={main}>
                  <Check size={15} aria-hidden="true" />
                  Apply crop
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFraming(false);
                    onEdit({ ...edit, crop: before });
                  }}
                  className={tool}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {mode === "crop" && !framing && (
            <div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={startCrop} className={main}>
                  <Crop size={15} aria-hidden="true" />
                  Crop image
                </button>
                <button type="button" onClick={() => onEdit(turnRight(edit))} className={tool}>
                  <RotateCw size={15} aria-hidden="true" />
                  Rotate
                </button>
                <button type="button" onClick={() => onEdit(flipSides(edit))} className={tool}>
                  <FlipHorizontal2 size={15} aria-hidden="true" />
                  Flip
                </button>
              </div>
              <label className="mt-5 block">
                <span className="mb-2 flex items-center justify-between text-[13px]">
                  <span className="text-ink-2 font-medium">Size inside the icon</span>
                  <span className="text-muted tabular-nums">{Math.round(size * 100)}%</span>
                </span>
                <input
                  type="range"
                  min={0.4}
                  max={1}
                  step={0.01}
                  value={size}
                  onChange={(event) => onEdit({ ...edit, size: Number(event.target.value) })}
                  className="accent-primary block h-1.5 w-full cursor-pointer"
                />
              </label>
              <p className="text-muted mt-4 text-[13px]">Crop image lets you keep only the part you want. A smaller size leaves space around the logo.</p>
            </div>
          )}

          {mode === "filters" && (
            <div className="grid grid-cols-4 gap-2.5">
              {filters.map(([id, label]) => {
                const active = (edit.filter ?? "none") === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onEdit({ ...edit, filter: id })}
                    aria-pressed={active}
                    className={`cursor-pointer rounded-xl border p-1 text-[11.5px] font-medium ${
                      active ? "border-accent bg-surface-2 text-ink" : "text-ink-2 hover:bg-surface-2 border-transparent"
                    }`}
                  >
                    <Thumb photo={photo} edit={{ ...edit, filter: id }} />
                    <span className="mt-1 block truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {mode === "adjust" && (
            <div className="flex flex-col gap-5">
              <Slide label="Brightness" value={edit.bright ?? 0} onChange={(bright) => onEdit({ ...edit, bright })} />
              <Slide label="Contrast" value={edit.contrast ?? 0} onChange={(contrast) => onEdit({ ...edit, contrast })} />
              <Slide label="Saturation" value={edit.sat ?? 0} onChange={(sat) => onEdit({ ...edit, sat })} />
            </div>
          )}

          {mode === "back" && background}
        </div>
      </div>
    </div>
  );
}

function AiLogo() {
  return (
    <div className="border-line rounded-2xl border p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-ink flex items-center gap-2 text-sm font-semibold">
          <Sparkles size={16} aria-hidden="true" className="text-accent" />
          Make a logo with AI
        </p>
        <span className="bg-surface-2 text-accent rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold">Coming soon</span>
      </div>
      <p className="text-muted mt-1.5 text-[13px]">Describe the logo you want and it will be made for you. This is not open yet.</p>
      <textarea
        disabled
        rows={3}
        placeholder="A tiffin box with steam, orange and white, flat style"
        aria-label="Describe your logo"
        className="field mt-3.5 resize-none disabled:cursor-not-allowed disabled:opacity-60"
      />
      <div className="mt-3 flex justify-end">
        <button type="button" disabled className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-50">
          <Sparkles size={15} aria-hidden="true" />
          Generate logo
        </button>
      </div>
    </div>
  );
}

const options = [
  ["upload", "Personalize your logo", ImagePlus],
  ["edit", "Crop and edit", Crop],
  ["ai", "AI logo", Sparkles],
];

// own image part of the icon maker, three options: add a picture, crop it, or make one with ai (not open yet)
// onImage gets the edited picture each time it changes, background is the colour picker shown as one of the edit tools
export function PhotoWorkspace({ wide, onImage, onRemove, background }) {
  const [tab, setTab] = useState("upload");
  const [photo, setPhoto] = useState(null);
  const [edit, setEdit] = useState(startEdit);
  const [note, setNote] = useState(null);
  const timer = useRef(null);

  // a small copy goes to the preview right away, the full size one is made when the pack is downloaded
  function send(img, next) {
    const small = drawEdited(img, next, 256);
    onImage({ url: small.toDataURL("image/png"), reach: photoReach(small), edge: photoEdge(small), photo: { img, edit: next } });
  }

  function change(next) {
    setEdit(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => send(photo, next), 50);
  }

  function addFile(file) {
    if (!file) return;
    const fail = (text) => setNote({ tone: "text-danger", text });
    if (!/^image\/(png|jpeg)$/.test(file.type)) return fail("Only PNG or JPG images work.");
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      if (Math.min(w, h) < 512) return fail(`The image is too small (${w} x ${h}). The shorter side should be at least 512 px.`);
      clearTimeout(timer.current);
      setPhoto(img);
      setEdit(startEdit);
      setNote(null);
      setTab("edit");
      send(img, startEdit);
    };
    img.onerror = () => fail("This file could not be opened as an image.");
    img.src = URL.createObjectURL(file);
  }

  function remove() {
    clearTimeout(timer.current);
    setPhoto(null);
    setEdit(startEdit);
    setNote(null);
    setTab("upload");
    onRemove();
  }

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <div role="tablist" aria-label="Advanced options" className="grid grid-cols-3 gap-2 sm:gap-2.5">
        {options.map(([value, label, Icon]) => {
          const active = tab === value;
          const locked = value === "edit" && !photo;
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={active}
              disabled={locked}
              title={locked ? "Add an image first" : undefined}
              onClick={() => setTab(value)}
              className={`relative flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl border px-1 py-3 text-center text-[11px] font-medium min-[360px]:px-1.5 min-[360px]:text-[12px] sm:flex-row sm:gap-2 sm:text-[13px] ${
                active ? "border-accent bg-surface-2 text-ink" : "border-line text-ink-2"
              } ${locked ? "cursor-not-allowed opacity-50" : "hover:bg-surface-2 cursor-pointer"}`}
            >
              <Icon size={17} aria-hidden="true" className={active ? "text-accent shrink-0" : "shrink-0"} />
              <span className="leading-tight">{label}</span>
              {value === "ai" && (
                <span className="bg-primary rounded-full px-1.5 py-px text-[10px] font-semibold text-white sm:ml-0.5">Soon</span>
              )}
            </button>
          );
        })}
      </div>

      <input
        id="icon-file"
        type="file"
        accept="image/png,image/jpeg"
        onChange={(event) => {
          addFile(event.target.files[0]);
          event.target.value = "";
        }}
        className="sr-only"
      />

      {tab === "upload" && (
        <div>
          <DropArea onFile={addFile} />
          {!note && (
            <p className="text-muted mt-2.5 text-[13px]">
              {photo
                ? "Your image is added. Drop another one to replace it."
                : "A simple logo on a plain background works best. The Android themed icon is made from its shape."}
            </p>
          )}
        </div>
      )}

      {tab === "edit" && photo && (
        <CropBox wide={wide} photo={photo} edit={edit} onEdit={change} onRemove={remove} background={background} />
      )}

      {tab === "ai" && <AiLogo />}

      {note && tab !== "ai" && <p className={`-mt-2 text-[13px] ${note.tone}`}>{note.text}</p>}
    </div>
  );
}
