/** Shared presentation timing. No motion changes content or navigation timing. */
export const motion = {
  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  spring: "cubic-bezier(0.2, 0.8, 0.25, 1)",
  micro: 200,
  button: 320,
  card: 450,
  page: 420,
  reveal: 900,
  hero: 1100,
  stagger: 110,
  distance: 24,
  mouseDistance: 8,
} as const;

export function motionPolicy(reduced: boolean, finePointer: boolean) {
  return {
    reveal: !reduced,
    parallax: !reduced && finePointer,
    magnetic: !reduced && finePointer,
    spotlight: !reduced && finePointer,
  };
}

export function scrollFraction(position: number, height: number, viewport: number) {
  const range = height - viewport;
  return range > 0 ? Math.max(0, Math.min(1, position / range)) : 0;
}