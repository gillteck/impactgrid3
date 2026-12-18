import type { CSSProperties } from "react";
import type { ElementStyles, ElementOverride } from "./model";
export type ViewportMode = "desktop" | "tablet" | "mobile";
export function elementStyle(s: ElementStyles): CSSProperties {
  const { color, background, columns, width, borderWidth, ...rest } = s;
  return {
    ...rest,
    ...(color ? { color: `var(--${color})` } : {}),
    ...(background
      ? { background: background === "transparent" ? "transparent" : `var(--${background})` }
      : {}),
    ...(columns
      ? { display: "grid", gridTemplateColumns: `repeat(${columns}, minmax(0,1fr))` }
      : {}),
    ...(width ? { width: `${width}%` } : {}),
    ...(borderWidth ? { borderWidth, borderStyle: "solid", borderColor: "var(--border)" } : {}),
  };
}
export function mergedStyle(styles: ElementOverride["styles"], mode: ViewportMode) {
  return {
    ...styles?.desktop,
    ...(mode === "tablet"
      ? styles?.tablet
      : mode === "mobile"
        ? { ...styles?.tablet, ...styles?.mobile }
        : {}),
  };
}
