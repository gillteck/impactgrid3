import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { documentSchema, parseDocument, cloneBlock } from "./model";
import type { Json } from "@/integrations/supabase/types";
export const schedulePage = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.uuid(), date: z.iso.datetime() }))
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    if (Date.parse(data.date) <= Date.now()) throw new Error("Choose a future publication time.");
    const { data: page, error } = await s.db
      .from("cms_pages")
      .select("*")
      .eq("id", data.id)
      .eq("archived", false)
      .single();
    if (error || !page) throw new Error("Page not found.");
    documentSchema.parse(page.document);
    const { error: scheduleError } = await s.db.from("cms_scheduled_pages").upsert({
      path: page.path,
      title: page.title,
      description: page.description,
      native: page.native,
      document: page.document,
      visible_at: data.date,
    });
    if (scheduleError) throw new Error("Publication could not be scheduled.");
    await s.log("Scheduled page", page.path);
    return { ok: true };
  });
export const updateReusable = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.uuid(), document: documentSchema, all: z.boolean() }))
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const { error } = await s.db
      .from("cms_components")
      .update({ document: data.document as unknown as NonNullable<Json>, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error("The reusable component could not be saved.");
    if (data.all) {
      const replacement = data.document.blocks[0];
      if (!replacement) throw new Error("Select a component first.");
      const { data: pages, error: readError } = await s.db.from("cms_pages").select("id,document");
      if (readError) throw new Error("Linked pages could not be read.");
      for (const p of pages ?? []) {
        const doc = parseDocument(p.document);
        let changed = false;
        const walk = (blocks: typeof doc.blocks): typeof doc.blocks =>
          blocks.map((b) => {
            if (b.componentId === data.id) {
              changed = true;
              return { ...cloneBlock(replacement), id: b.id, componentId: data.id };
            }
            return { ...b, children: walk(b.children) };
          });
        doc.blocks = walk(doc.blocks);
        if (changed) {
          const { error: writeError } = await s.db
            .from("cms_pages")
            .update({ document: doc as unknown as NonNullable<Json>, updated_at: new Date().toISOString() })
            .eq("id", p.id);
          if (writeError) throw new Error("A linked draft could not be updated.");
        }
      }
    }
    await s.log("Updated reusable component", data.id);
    return { ok: true };
  });
export const deleteMedia = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.uuid() }))
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const { data: media, error } = await s.db
      .from("cms_media")
      .select("url,storage_path")
      .eq("id", data.id)
      .single();
    if (error || !media) throw new Error("Media not found.");
    const tables = [
      "cms_pages",
      "cms_public_pages",
      "cms_scheduled_pages",
      "cms_settings",
      "cms_public_settings",
      "cms_components",
      "cms_content_drafts",
      "services",
      "home_slides",
      "team_members",
      "articles",
      "portfolio_projects",
    ] as const;
    for (const table of tables) {
      const { data: rows, error: readError } = await s.db.from(table).select("*");
      if (readError) throw new Error("Media usage could not be checked.");
      if (JSON.stringify(rows).includes(media.url))
        throw new Error(
          "This file is still in use. Replace or remove its references before deleting it.",
        );
    }
    if (media.storage_path) {
      const { error: storageError } = await s.db.storage
        .from("cms-media")
        .remove([media.storage_path]);
      if (storageError) throw new Error("The file could not be removed.");
    }
    const { error: deleteError } = await s.db.from("cms_media").delete().eq("id", data.id);
    if (deleteError) throw new Error("The media entry could not be deleted.");
    await s.log("Deleted unused media", data.id);
    return { ok: true };
  });
export const exportCmsBackup = createServerFn({ method: "GET" }).handler(async () => {
  const s = await import("./security.server");
  await s.requireAdmin();
  const tables = [
    "cms_pages",
    "cms_versions",
    "cms_settings",
    "cms_components",
    "cms_media",
    "cms_content_drafts",
    "services",
    "home_slides",
    "team_members",
    "articles",
    "portfolio_projects",
  ] as const;
  const result: Record<string, Json> = {};
  for (const table of tables) {
    const { data, error } = await s.db.from(table).select("*");
    if (error) throw new Error("The backup could not be prepared.");
    result[table] = data as unknown as NonNullable<Json>;
  }
  await s.log("Exported content backup", "Website");
  return result;
});
