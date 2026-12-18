import { describe, expect, it } from "vitest";
import {
  captionFor,
  manualShareUrl,
  readingMinutes,
  slugify,
  socialPlatforms,
  socialPostSchema,
} from "@/lib/social";

const validPost = {
  title: "A practical communications guide",
  excerpt: "A clear summary of the communications guide for organisations.",
  body: "This article contains enough practical information to explain the subject clearly and give readers useful next steps.",
  category: "Communication",
  author: "Impact Grid",
  image_url: "https://example.com/insight.jpg",
  caption: "Read our practical communications guide.",
  x_caption: "Read our communications guide.",
  platforms: ["instagram", "linkedin", "x"],
};

describe("social publishing rules", () => {
  it("supports the three platforms selected by the company", () => {
    expect(socialPlatforms).toEqual(["instagram", "linkedin", "x"]);
  });

  it("rejects an X caption that leaves no room for the Insight link", () => {
    const result = socialPostSchema.safeParse({ ...validPost, x_caption: "a".repeat(256) });
    expect(result.success).toBe(false);
  });

  it("requires an image and at least one destination", () => {
    expect(socialPostSchema.safeParse({ ...validPost, image_url: "" }).success).toBe(false);
    expect(socialPostSchema.safeParse({ ...validPost, platforms: [] }).success).toBe(false);
  });

  it("uses the shorter X caption only for X", () => {
    expect(captionFor(validPost, "x")).toBe(validPost.x_caption);
    expect(captionFor(validPost, "linkedin")).toBe(validPost.caption);
  });

  it("creates readable article addresses and reading times", () => {
    expect(slugify("Strategy Into Sustainable Impact")).toBe("strategy-into-sustainable-impact");
    expect(readingMinutes(Array.from({ length: 450 }, () => "word").join(" "))).toBe(3);
  });

  it("prepares manual sharing without sending anything", () => {
    expect(manualShareUrl("x", "https://example.com/insights/test", "Hello")).toContain("x.com/intent/post");
    expect(manualShareUrl("linkedin", "https://example.com/insights/test", "Hello")).toContain("share-offsite");
  });
});
