import { describe, expect, it } from "vitest";
import { floatingPolicy, floatingRecipes, pointerOffset, clearOfContent } from "@/lib/floating-objects";

describe("floating object boundaries", () => {
  it("disables continuous and pointer motion when reduced motion is requested", () => {
    expect(floatingPolicy(1440, true, true)).toEqual({ limit: 6, continuous: false, interactive: false });
  });
  it("limits mobile to two objects per section with no mouse interaction", () => {
    expect(floatingPolicy(390, false, false)).toEqual({ limit: 2, continuous: true, interactive: false });
  });
  it("reduces tablet objects and disables magnetic interaction", () => {
    expect(floatingPolicy(820, false, true)).toEqual({ limit: 3, continuous: true, interactive: false });
  });
  it("never enables pointer interaction for touch devices", () => {
    expect(floatingPolicy(1440, false, false).interactive).toBe(false);
  });
  it("provides six hero objects and four sequential process numbers", () => {
    expect(floatingRecipes.hero).toHaveLength(6);
    expect(floatingRecipes.process).toEqual(["number", "number", "number", "number"]);
  });
  it("keeps cursor attraction and repulsion within 24px", () => {
    expect(pointerOffset(90, 0, false)).toEqual({ x: 12, y: 0 });
    expect(pointerOffset(90, 0, true).x).toBe(-12);
    expect(pointerOffset(200, 0, false)).toEqual({ x: 0, y: 0 });
    expect(pointerOffset(0, 0, false)).toEqual({ x: 0, y: 0 });
  });
  it("rejects objects whose full movement envelope overlaps important content", () => {
    const content = [{ left: 100, right: 300, top: 100, bottom: 200 }];
    expect(clearOfContent(80, 150, 42, content)).toBe(false);
    expect(clearOfContent(40, 150, 42, content)).toBe(true);
  });
});