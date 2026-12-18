import { describe, expect, it } from "vitest";
import { motionPolicy, scrollFraction } from "@/lib/motion";

describe("motion accessibility", () => {
  it("disables movement and pointer effects for reduced motion", () => {
    expect(motionPolicy(true, true)).toEqual({ reveal: false, parallax: false, magnetic: false, spotlight: false });
  });
  it("keeps reveals but disables desktop effects on touch devices", () => {
    expect(motionPolicy(false, false)).toEqual({ reveal: true, parallax: false, magnetic: false, spotlight: false });
  });
  it("clamps scroll progress and handles pages without a scroll range", () => {
    expect(scrollFraction(500, 2000, 1000)).toBe(0.5);
    expect(scrollFraction(-20, 2000, 1000)).toBe(0);
    expect(scrollFraction(3000, 2000, 1000)).toBe(1);
    expect(scrollFraction(0, 800, 1000)).toBe(0);
  });
});