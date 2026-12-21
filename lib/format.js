export function compact(value) {
  if (value >= 1000) {
    const thousands = value / 1000;
    return `${thousands >= 10 ? Math.round(thousands) : Math.round(thousands * 10) / 10}K`;
  }
  return String(value);
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Formats an ISO date without Date/locale, so server and client render the same text.
export function shortDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${months[month - 1]} ${year}`;
}

export function initials(name) {
  return name
    .split(/\s+/)
    .filter((word) => /[A-Za-zÀ-ÿ]/.test(word[0] ?? ""))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

// Only same-site paths are accepted as a post-login destination.
export function safeNext(value) {
  if (typeof value !== "string") return "/";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/";
  return value;
}
