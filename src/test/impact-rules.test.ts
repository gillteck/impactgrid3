import { describe, it, expect } from "vitest";
import { CAROUSEL_INTERVAL, isPublished, onlyPublished, inquirySchema } from "@/lib/inquiry";
describe("Impact Grid rules", () => {
  it("advances the carousel every five seconds", () => {
    expect(CAROUSEL_INTERVAL).toBe(5000);
  });
  it("only exposes published articles", () => {
    expect([{ published: false }, { published: true }].filter(isPublished)).toEqual([
      { published: true },
    ]);
  });
  it("only shows published team members on the site", () => {
    expect(onlyPublished([{ is_published: false }, { is_published: true }])).toEqual([
      { is_published: true },
    ]);
  });
  it("accepts an inquiry without an organisation", () => {
    const valid = {
      full_name: "Test Visitor",
      email: "test@example.com",
      telephone: "0700000000",
      subject: "Digital transformation support",
      service_required: "Digital Transformation",
      details: "We would like to improve our internal reporting processes.",
    };
    expect(inquirySchema.safeParse(valid).success).toBe(true);
  });
  it("rejects malformed contact email addresses", () => {
    expect(
      inquirySchema.safeParse({
        full_name: "Test Visitor",
        email: "not-an-email",
        telephone: "0700000000",
        event_type: "Birthday",
        event_date: "2026-12-12",
        event_location: "Kampala",
        service_required: "Event photography",
        details: "A small birthday event for family.",
      }).success,
    ).toBe(false);
  });
});
