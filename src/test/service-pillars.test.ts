import { describe, expect, it } from "vitest";
import { servicePillarRedirect } from "@/lib/service-redirects";

describe("official service pillar redirects", () => {
  it("sends the retired digital transformation page to Digital Media Marketing", () => {
    expect(servicePillarRedirect("digital-transformation")).toBe("digital-media-marketing");
  });

  it("sends organisational development to Management and Organizational Consultancy", () => {
    expect(servicePillarRedirect("organisational-development")).toBe(
      "management-business-advisory",
    );
  });

  it("sends photography to the communication and multimedia pillar", () => {
    expect(servicePillarRedirect("event-photography")).toBe("strategic-communications");
  });

  it("sends videography to the communication and multimedia pillar", () => {
    expect(servicePillarRedirect("videography")).toBe("strategic-communications");
  });

  it("leaves unknown service addresses unavailable", () => {
    expect(servicePillarRedirect("not-a-service")).toBeUndefined();
  });
});
