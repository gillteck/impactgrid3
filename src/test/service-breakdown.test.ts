import { describe, expect, it } from "vitest";
import { serviceBreakdown, offeringParts } from "@/lib/service-breakdown";

describe("numbered smaller services", () => {
  it("orders Multimedia first, Strategic Communication second and Public Relations third", () => {
    const result = serviceBreakdown("strategic-communications", [
      "Strategic communication planning: agree messages.",
      "Public relations and media relations: prepare press materials.",
      "Photography for events: capture moments.",
      "Videography, event films and interviews: film stories.",
    ]);
    expect(result.map((group) => group.title)).toEqual([
      "Multimedia", "Strategic Communication", "Public Relations",
    ]);
    expect(result[0]?.offerings).toEqual([
      "Photography for events: capture moments.",
      "Videography, event films and interviews: film stories.",
    ]);
  });

  it("keeps every offering exactly once, including newly added support", () => {
    const offerings = ["Photography: take photos.", "Stakeholder engagement: consult.", "New support: explain it."];
    const result = serviceBreakdown("strategic-communications", offerings);
    expect(result.flatMap((group) => group.offerings).sort()).toEqual([...offerings].sort());
    expect(result.at(-1)?.title).toBe("Additional Support");
  });

  it("leaves unknown services on the existing flat offering layout", () => {
    expect(serviceBreakdown("future-service", ["New offering"])).toEqual([]);
  });

  it("keeps the offering explanation intact after its first colon", () => {
    expect(offeringParts("Photography: coverage includes: portraits and events.")).toEqual({
      title: "Photography", description: "coverage includes: portraits and events.",
    });
    expect(offeringParts("Photography")).toEqual({ title: "Photography", description: "" });
  });
});