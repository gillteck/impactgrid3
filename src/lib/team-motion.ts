export const teamMotion = { maxTilt: 4, lift: 16, scale: 1.05, stiffness: 120, damping: 22 } as const;
export function teamMotionPolicy(reduced: boolean, finePointer: boolean, editing: boolean) {
  return { enabled: !editing, tilt: !editing && !reduced && finePointer, depth: !editing && !reduced, decorations: !editing && !reduced };
}
export function teamTilt(x: number, y: number) {
  return { x: -Math.max(-1, Math.min(1, y)) * teamMotion.maxTilt, y: Math.max(-1, Math.min(1, x)) * teamMotion.maxTilt };
}
export function toggleTeamCard(current: HTMLElement | null, selected: HTMLElement | null) {
  return current === selected ? null : selected;
}