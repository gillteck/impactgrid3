import { describe, expect, it } from "vitest";
import { teamMotion, teamMotionPolicy, teamTilt, toggleTeamCard } from "@/lib/team-motion";

describe("team profile interaction rules", () => {
  it("keeps lift at 16px, scale at 1.05 and tilt within four degrees", () => {
    expect(teamMotion.lift).toBe(16);
    expect(teamMotion.scale).toBe(1.05);
    expect(teamTilt(20, -20)).toEqual({ x: 4, y: 4 });
    expect(teamTilt(-1, 1)).toEqual({ x: -4, y: -4 });
  });
  it("removes depth, tilt and decorations for reduced motion", () => {
    expect(teamMotionPolicy(true, true, false)).toEqual({ enabled: true, tilt: false, depth: false, decorations: false });
  });
  it("disables cursor tilt on touch while retaining tap emphasis", () => {
    expect(teamMotionPolicy(false, false, false)).toEqual({ enabled: true, tilt: false, depth: true, decorations: true });
  });
  it("disables all interactions inside the website editor", () => {
    expect(teamMotionPolicy(false, true, true)).toEqual({ enabled: false, tilt: false, depth: false, decorations: false });
  });
  it("opens on first tap, closes on second tap and closes outside", () => {
    const first = document.createElement("article");
    const second = document.createElement("article");
    expect(toggleTeamCard(null, first)).toBe(first);
    expect(toggleTeamCard(first, first)).toBeNull();
    expect(toggleTeamCard(first, second)).toBe(second);
    expect(toggleTeamCard(first, null)).toBeNull();
  });
});