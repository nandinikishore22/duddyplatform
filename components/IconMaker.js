"use client";

import { useState } from "react";
import { IconOptions, IconPreview } from "./IconPicker";
import { defaultPackage, gradients } from "@/lib/appicon";

export function IconMaker() {
  const [name, setName] = useState("My App");
  const [icon, setIcon] = useState({ type: "letter", name: "", color: gradients[0][0], color2: gradients[0][1], fill: "gradient", style: "plain", weight: "duotone", url: "" });
  // package name follows the app name until it is typed by hand
  const [typedPkg, setTypedPkg] = useState(null);
  const appName = name.trim() || "My App";
  const pkg = typedPkg ?? defaultPackage(appName);

  return (
    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
      <div className="card flex min-w-0 flex-col gap-5 p-5 sm:p-6">
        <div>
          <label htmlFor="maker-name" className="eyebrow mb-2 block">
            App name
          </label>
          <input
            id="maker-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={40}
            placeholder="My App"
            className="field"
          />
        </div>
        <IconOptions name={appName} icon={icon} setIcon={setIcon} pkg={pkg} setPkg={setTypedPkg} />
      </div>

      <div className="card order-first min-w-0 p-5 sm:p-6 lg:sticky lg:top-24 lg:order-last">
        <IconPreview name={appName} icon={icon} pkg={pkg} />
      </div>
    </div>
  );
}
