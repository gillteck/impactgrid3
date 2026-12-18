import type { PageDocument, ElementOverride } from "./model";
import { elementStyle, mergedStyle, type ViewportMode } from "./styles";
export type CanvasElement = {
  id: string;
  tag: string;
  label: string;
  text: string;
  src: string;
  alt: string;
  href: string;
  section: boolean;
  parent: string;
  block: boolean;
};
const originals = new WeakMap<
  HTMLElement,
  {
    style: string;
    hidden: boolean;
    texts: string[];
    src: string | null;
    href: string | null;
    alt: string | null;
  }
>();
const originalPositions = new WeakMap<HTMLElement, { parent: Element; index: number }>();
const patchedElements = new WeakSet<HTMLElement>();
export function annotate(root: HTMLElement, prefix = "page"): CanvasElement[] {
  const items: CanvasElement[] = [];
  const walk = (e: Element, key: string, parent: string) => {
    if (!(e instanceof HTMLElement) || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(e.tagName)) return;
    const id = e.getAttribute("data-cms-id") ?? key;
    if (!originalPositions.has(e) && e.parentElement)
      originalPositions.set(e, {
        parent: e.parentElement,
        index: Array.from(e.parentElement.children).indexOf(e),
      });
    e.setAttribute("data-cms-id", id);
    const texts = Array.from(e.childNodes)
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent ?? "");
    if (!originals.has(e))
      originals.set(e, {
        style: e.getAttribute("style") ?? "",
        hidden: e.hidden === true,
        texts,
        src: e.getAttribute("src"),
        href: e.getAttribute("href"),
        alt: e.getAttribute("alt"),
      });
    const text = texts.join(" ").trim();
    items.push({
      id,
      tag: e.tagName.toLowerCase(),
      label: (text || e.getAttribute("alt") || e.className || e.tagName).slice(0, 65),
      text,
      src: e.getAttribute("src") ?? "",
      alt: e.getAttribute("alt") ?? "",
      href: e.getAttribute("href") ?? "",
      section: e.parentElement === root,
      parent,
      block: e.hasAttribute("data-cms-block"),
    });
    Array.from(e.children).forEach((c, i) => walk(c, `${key}-${i}`, id));
  };
  Array.from(root.children).forEach((e, i) => walk(e, `${prefix}-${i}`, prefix));
  return items;
}
export function applyOverrides(
  root: HTMLElement,
  patches: Record<string, ElementOverride>,
  mode: ViewportMode,
) {
  root.querySelectorAll<HTMLElement>("[data-cms-id]").forEach((e) => {
    if (e.hasAttribute("data-cms-block")) return;
    const id = e.getAttribute("data-cms-id") ?? "";
    const p = patches[id];
    if (!p && !patchedElements.has(e)) return;
    const old = originals.get(e);
    if (!old) return;
    const textNodes = Array.from(e.childNodes).filter((n) => n.nodeType === Node.TEXT_NODE);
    const values =
      p?.text !== undefined ? textNodes.map((_, i) => (i === 0 ? (p.text ?? "") : "")) : old.texts;
    textNodes.forEach((n, i) => {
      if (n.textContent !== values[i] && values[i] !== undefined) n.textContent = values[i] ?? "";
    });
    for (const [attr, v] of [
      ["src", p?.src ?? old.src],
      ["href", p?.href ?? old.href],
      ["alt", p?.alt ?? old.alt],
    ] as const) {
      if (v !== null && e.getAttribute(attr) !== v) e.setAttribute(attr, v);
    }
    e.hidden = p?.hidden ?? old.hidden;
    if (e.getAttribute("style") !== old.style) e.setAttribute("style", old.style);
    Object.assign(e.style, elementStyle(mergedStyle(p?.styles, mode)));
    if (p) patchedElements.add(e);
    else patchedElements.delete(e);
  });
}
export function applyOrder(root: HTMLElement, doc: PageDocument) {
  const elements = Array.from(root.querySelectorAll<HTMLElement>("[data-cms-id]"));
  for (const el of elements) {
    const id = el.getAttribute("data-cms-id") ?? "";
    const placement = doc.placements[id];
    if (!placement) {
      const original = originalPositions.get(el);
      if (original && el.parentElement !== original.parent && !el.hasAttribute("data-cms-block"))
        original.parent.insertBefore(el, original.parent.children[original.index] ?? null);
      continue;
    }
    const parent =
      placement.parent === "page"
        ? root
        : elements.find((e) => e.getAttribute("data-cms-id") === placement.parent);
    if (!parent || parent === el || el.contains(parent)) continue;
    const before = elements.find((e) => e.getAttribute("data-cms-id") === placement.before);
    if (
      el.parentElement !== parent ||
      (before && before.parentElement === parent && el.nextElementSibling !== before)
    )
      parent.insertBefore(el, before?.parentElement === parent ? before : null);
  }
  const children = Array.from(root.children);
  const order = doc.order;
  const sorted = [...children].sort((a, b) => {
    const ai = order.indexOf(a.getAttribute("data-cms-id") ?? ""),
      bi = order.indexOf(b.getAttribute("data-cms-id") ?? "");
    return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
  });
  if (sorted.some((e, i) => e !== children[i])) sorted.forEach((e) => root.appendChild(e));
}
