export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function safeHref(url) {
  const value = String(url ?? "").trim();
  if (value.startsWith("/") && !value.startsWith("//")) return esc(value);
  if (/^https:\/\//i.test(value)) return esc(value);
  if (/^(mailto:|tel:)/i.test(value)) return esc(value);
  return "#";
}

export function cad(amount) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export function campaignMath(campaign) {
  const property = Number(campaign.propertyValue) || 0;
  const paid = Number(campaign.paid) || 0;
  const remaining = Math.max(0, property - paid);
  const progress = property > 0 ? Math.min(100, (paid / property) * 100) : 0;
  return { property, paid, remaining, progress };
}

export function toast(message) {
  const node = document.getElementById("toast");
  if (!node) return;
  node.textContent = message;
  node.classList.add("is-on");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => node.classList.remove("is-on"), 4200);
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function trapFocus(container) {
  function onKey(event) {
    if (event.key !== "Tab") return;
    const items = [...container.querySelectorAll("a, button, input, select, textarea, [tabindex]")]
      .filter((el) => !el.disabled && el.tabIndex !== -1 && el.getAttribute("aria-hidden") !== "true");
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  container.addEventListener("keydown", onKey);
  return () => container.removeEventListener("keydown", onKey);
}
