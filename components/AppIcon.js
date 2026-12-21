import { NamedIcon } from "./icons";
import { initials } from "@/lib/format";

export function AppIcon({ app, size = 56, className = "" }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center text-white shadow-sm ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.24,
        background: `linear-gradient(145deg, ${app.colors[0]}, ${app.colors[1]})`,
      }}
    >
      <NamedIcon name={app.icon} size={size * 0.5} strokeWidth={2} />
    </span>
  );
}

export function DevAvatar({ developer, size = 48, className = "" }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white ${
        developer.premium ? "ring-gold ring-offset-surface ring-2 ring-offset-2" : ""
      } ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        background: `linear-gradient(145deg, ${developer.colors[0]}, ${developer.colors[1]})`,
      }}
      aria-hidden="true"
    >
      {initials(developer.name)}
    </span>
  );
}
