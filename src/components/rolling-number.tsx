/** Stable-sized visual roll with a single accessible final value. */
export function RollingNumber({ value }: { value: number }) {
  return (
    <span className="motion-number" aria-label={String(value).padStart(2, "0")}
      data-number-from={String(Math.max(0, value - 1)).padStart(2, "0")}
      data-number-to={String(value).padStart(2, "0")}>
      {String(value).padStart(2, "0")}
    </span>
  );
}