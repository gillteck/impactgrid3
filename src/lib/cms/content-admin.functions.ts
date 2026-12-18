import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { contentSchemas, contentKindSchema } from "./content-model";
import type { Json } from "@/integrations/supabase/types";
export const getContentDrafts = createServerFn({ method: "GET" }).handler(async () => {
  const s = await import("./security.server");
  await s.requireAdmin();
  const { data, error } = await s.db.from("cms_content_drafts").select("*");
  if (error) throw new Error("Content drafts could not be loaded.");
  return data ?? [];
});
export const saveContentRecord = createServerFn({ method: "POST" })
  .inputValidator(z.object({ kind: contentKindSchema, record: z.unknown(), publish: z.boolean() }))
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const parsed = contentSchemas[data.kind].parse(data.record);
    const key = `${data.kind}:${parsed.id}`;
    const { error } = await s.db.from("cms_content_drafts").upsert({
      key,
      kind: data.kind,
      record_id: parsed.id,
      document: parsed as unknown as NonNullable<Json>,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("The content draft could not be saved.");
    if (data.publish) {
      let error: unknown;
      switch (data.kind) {
        case "services":
          ({ error } = await s.db
            .from("services")
            .upsert(contentSchemas.services.parse(data.record)));
          break;
        case "home_slides":
          ({ error } = await s.db
            .from("home_slides")
            .upsert(contentSchemas.home_slides.parse(data.record)));
          break;
        case "team_members":
          ({ error } = await s.db
            .from("team_members")
            .upsert(contentSchemas.team_members.parse(data.record)));
          break;
        case "articles":
          ({ error } = await s.db
            .from("articles")
            .upsert(contentSchemas.articles.parse(data.record)));
          break;
        case "portfolio_projects":
          ({ error } = await s.db
            .from("portfolio_projects")
            .upsert(contentSchemas.portfolio_projects.parse(data.record)));
          break;
      }
      if (error)
        throw new Error(
          "The draft was saved but publishing failed. Check required fields and unique addresses.",
        );
      await s.db.from("cms_content_drafts").delete().eq("key", key);
    }
    await s.log(
      data.publish ? "Published content" : "Saved content draft",
      `${data.kind}: ${"title" in parsed ? parsed.title : parsed.name}`,
    );
    return { ok: true };
  });
