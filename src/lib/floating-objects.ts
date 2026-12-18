/** Stable decorative recipes. All movement stays inside a reserved safe envelope. */
export type FloatingKind = "sphere" | "ring" | "cube" | "plus" | "arrow" | "card" | "number" | "curve" | "grid";
export type FloatingRole = "hero" | "process" | "cta" | "editorial";
export const floatingMotion = { maxPointer: 24, amplitude: 8, clearance: 42, stiffness: 105, damping: 19 } as const;
export const floatingRecipes: Record<FloatingRole, readonly FloatingKind[]> = {
  hero: ["sphere", "ring", "card", "arrow", "curve", "plus"],
  process: ["number", "number", "number", "number"],
  cta: ["ring", "sphere", "plus", "card", "arrow", "cube"],
  editorial: ["grid", "ring", "plus"],
};
export function floatingPolicy(width: number, reduced: boolean, finePointer: boolean) {
  return { limit: width <= 640 ? 2 : width <= 1024 ? 3 : 6, continuous: !reduced, interactive: !reduced && finePointer && width > 1024 };
}
export function pointerOffset(dx: number, dy: number, attract: boolean) {
  const distance = Math.hypot(dx, dy);
  if (distance >= 180 || distance < 1) return { x: 0, y: 0 };
  const force = (1 - distance / 180) * floatingMotion.maxPointer * (attract ? -1 : 1);
  return { x: dx / distance * force, y: dy / distance * force };
}
export type FloatingRect = { left: number; right: number; top: number; bottom: number };
export function clearOfContent(x: number, y: number, radius: number, obstacles: readonly FloatingRect[]) {
  return !obstacles.some(r => x + radius > r.left && x - radius < r.right && y + radius > r.top && y - radius < r.bottom);
}