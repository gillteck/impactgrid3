import { describe, expect, it } from "vitest";
import { annotate, applyOverrides, applyOrder } from "@/lib/cms/bridge";
import {
  emptyDocument,
  documentSchema,
  pagePathSchema,
  safeUrl,
  makeBlock,
  updateBlock,
  removeBlock,
  settingsSchema,
  LOGIN_ATTEMPT_LIMIT,
  LOGIN_LOCKOUT_MINUTES,
  SESSION_HOURS,
} from "@/lib/cms/model";
import { mergedStyle } from "@/lib/cms/styles";
import { videoEmbed } from "@/lib/cms/video";
import { isEditorSearch } from "@/lib/cms/editor-search";
describe("Website studio rules", () => {
  it("recognises numeric and string editor search values without accepting other values", () => {
    expect(isEditorSearch(1)).toBe(true);
    expect(isEditorSearch("1")).toBe(true);
    expect(isEditorSearch("true")).toBe(false);
    expect(isEditorSearch(0)).toBe(false);
  });
  it("does not overwrite dynamic unedited page text", () => {
    const root = document.createElement("main");
    root.innerHTML = "<h1>First slide</h1>";
    annotate(root);
    const h = root.querySelector("h1");
    if (!h) throw new Error("Missing heading");
    h.textContent = "Next slide";
    applyOverrides(root, {}, "desktop");
    expect(h.textContent).toBe("Next slide");
  });
  it("uses safe YouTube and Vimeo embeds only", () => {
    expect(videoEmbed("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(videoEmbed("https://vimeo.com/12345")).toBe("https://player.vimeo.com/video/12345");
    expect(videoEmbed("https://example.com/video")).toBeNull();
  });
  it("uses five login attempts before a fifteen minute temporary lockout", () => {
    expect(LOGIN_ATTEMPT_LIMIT).toBe(5);
    expect(LOGIN_LOCKOUT_MINUTES).toBe(15);
  });
  it("limits administrator sessions to eight hours", () => {
    expect(SESSION_HOURS).toBe(8);
  });
  it("rejects script links and protocol relative links", () => {
    expect(safeUrl.safeParse("javascript:alert(1)").success).toBe(false);
    expect(safeUrl.safeParse("//external.example").success).toBe(false);
    expect(safeUrl.safeParse("/contact").success).toBe(true);
  });
  it("reserves administrator and API addresses", () => {
    expect(pagePathSchema.safeParse("/admin").success).toBe(false);
    expect(pagePathSchema.safeParse("/api/public").success).toBe(false);
    expect(pagePathSchema.safeParse("/new-initiative").success).toBe(true);
  });
  it("keeps mobile overrides separate from desktop", () => {
    const styles = {
      desktop: { fontSize: 48, padding: 64 },
      mobile: { fontSize: 24, padding: 16 },
    };
    expect(mergedStyle(styles, "desktop")).toEqual({ fontSize: 48, padding: 64 });
    expect(mergedStyle(styles, "mobile")).toEqual({ fontSize: 24, padding: 16 });
  });
  it("creates two editable columns", () => {
    const b = makeBlock("columns");
    expect(b.children.length).toBe(2);
    expect(b.styles.desktop?.columns).toBe(2);
  });
  it("edits and removes nested elements without touching siblings", () => {
    const b = makeBlock("columns");
    const child = b.children[0];
    if (!child) throw new Error("Missing column");
    const updated = updateBlock([b], child.id, { text: "Updated column" });
    expect(updated[0]?.children[0]?.text).toBe("Updated column");
    expect(removeBlock(updated, child.id)[0]?.children.length).toBe(1);
  });
  it("loads earlier page documents without losing their text overrides", () => {
    const old = { overrides: { heading: { text: "Company statement" } }, order: [], blocks: [] };
    expect(documentSchema.parse(old).overrides["heading"]?.text).toBe("Company statement");
    expect(documentSchema.parse(old).placements).toEqual({});
  });
  it("preserves existing settings defaults until an administrator changes them", () => {
    expect(settingsSchema.parse({}).headingFont).toBe("Manrope");
    expect(settingsSchema.parse({}).sectionSpacing).toBe(100);
  });
  it("applies saved section order to the actual page", () => {
    const root = document.createElement("main");
    root.innerHTML = "<section><h1>Original</h1></section><section>Second</section>";
    annotate(root);
    const doc = emptyDocument();
    doc.order = ["page-1", "page-0"];
    applyOrder(root, doc);
    expect(root.children[0]?.textContent).toBe("Second");
  });
  it("changes heading text without deleting nested highlighted text", () => {
    const root = document.createElement("main");
    root.innerHTML = "<section><h1>Original <em>Highlight</em></h1></section>";
    annotate(root);
    applyOverrides(root, { "page-0-0": { text: "Updated " } }, "desktop");
    expect(root.querySelector("h1")?.textContent).toBe("Updated Highlight");
    expect(root.querySelector("em")?.textContent).toBe("Highlight");
  });
  it("moves a saved element between sections", () => {
    const root = document.createElement("main");
    root.innerHTML = "<section><p>Move me</p></section><section><p>Keep me</p></section>";
    annotate(root);
    const doc = emptyDocument();
    doc.placements = { "page-0-0": { parent: "page-1", before: "" } };
    applyOrder(root, doc);
    expect(root.children[1]?.textContent).toBe("Keep meMove me");
  });
});
