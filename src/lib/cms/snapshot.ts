import { makeBlock, type Block, safeUrl } from "./model";
// Convert a selected native group into the same safe block tree used by custom pages.
export function captureElement(element: Element): Block | null {
  if (
    !(element instanceof HTMLElement) ||
    ["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "INPUT", "SELECT", "TEXTAREA"].includes(element.tagName)
  )
    return null;
  const tag = element.tagName.toLowerCase();
  const type = /^h[1-6]$/.test(tag)
    ? "heading"
    : tag === "p" || tag === "span" || tag === "em"
      ? "paragraph"
      : tag === "img"
        ? "image"
        : tag === "video"
          ? "video"
          : tag === "a" || tag === "button"
            ? "button"
            : tag === "blockquote"
              ? "quote"
              : tag === "hr"
                ? "divider"
                : "section";
  const block = makeBlock(type);
  block.text = Array.from(element.childNodes)
    .filter((n) => n.nodeType === Node.TEXT_NODE)
    .map((n) => n.textContent ?? "")
    .join("")
    .trim();
  block.className = element.className;
  block.styles = { desktop: { padding: 0 } };
  const src = element.getAttribute("src") ?? "";
  const href = element.getAttribute("href") ?? "";
  block.src = safeUrl.safeParse(src).success ? src : "";
  block.href = safeUrl.safeParse(href).success ? href : "";
  block.alt = element.getAttribute("alt") ?? "";
  block.children = Array.from(element.children)
    .map(captureElement)
    .filter((b): b is Block => b !== null);
  if (["heading", "paragraph", "button", "quote"].includes(type)) {
    block.text = element.textContent ?? "";
    block.children = [];
  }
  if (type === "button" && !block.text) block.text = element.textContent ?? "Link";
  return block;
}
