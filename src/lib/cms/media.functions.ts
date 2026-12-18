import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
export const getMediaUsage = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.uuid() }))
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const { data: media, error } = await s.db
      .from("cms_media")
      .select("url")
      .eq("id", data.id)
      .single();
    if (error || !media) throw new Error("Media not found.");
    const [drafts, published, settings, services, slides, team, articles, projects] =
      await Promise.all([
        s.db.from("cms_pages").select("path,document").eq("archived", false),
        s.db.from("cms_public_pages").select("path,document"),
        s.db.from("cms_public_settings").select("settings"),
        s.db.from("services").select("title,hero_image,gallery_images"),
        s.db.from("home_slides").select("title,image_url"),
        s.db.from("team_members").select("name,photo"),
        s.db.from("articles").select("title,image_url"),
        s.db.from("portfolio_projects").select("title,image_url,video_url"),
      ]);
    if (
      [drafts, published, settings, services, slides, team, articles, projects].some((r) => r.error)
    )
      throw new Error("Media usage could not be checked.");
    const contains = (v: unknown) => JSON.stringify(v).includes(media.url);
    return [
      ...(drafts.data ?? []).filter(contains).map((p) => "Draft: " + p.path),
      ...(published.data ?? []).filter(contains).map((p) => "Published: " + p.path),
      ...(settings.data ?? []).filter(contains).map(() => "Global settings"),
      ...(services.data ?? []).filter(contains).map((p) => "Service: " + p.title),
      ...(slides.data ?? []).filter(contains).map((p) => "Homepage: " + p.title),
      ...(team.data ?? []).filter(contains).map((p) => "Team: " + p.name),
      ...(articles.data ?? []).filter(contains).map((p) => "Insight: " + p.title),
      ...(projects.data ?? []).filter(contains).map((p) => "Project: " + p.title),
    ];
  });
export const replaceMedia = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.uuid(),
      path: z.string().regex(/^[a-f0-9-]{36}\/[a-zA-Z0-9._-]+$/),
      mime: z.enum([
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "video/mp4",
        "video/webm",
      ]),
    }),
  )
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const { data: old, error } = await s.db
      .from("cms_media")
      .select("url")
      .eq("id", data.id)
      .single();
    if (error || !old) throw new Error("Media not found.");
    const url = `/api/public/media/${data.id}`;
    const { error: updateError } = await s.db
      .from("cms_media")
      .update({ storage_path: data.path, mime_type: data.mime, url })
      .eq("id", data.id);
    if (updateError) throw new Error("The replacement could not be saved.");
    // Imported asset references are migrated once; subsequent replacements keep their stable CMS address.
    if (old.url !== url) {
      const replace = (value: unknown): unknown =>
        typeof value === "string"
          ? value.replaceAll(old.url, url)
          : Array.isArray(value)
            ? value.map(replace)
            : typeof value === "object" && value !== null
              ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, replace(v)]))
              : value;
      const tables = [
        "cms_pages",
        "cms_public_pages",
        "cms_settings",
        "cms_public_settings",
        "services",
        "home_slides",
        "team_members",
        "articles",
        "portfolio_projects",
      ] as const;
      for (const table of tables) {
        const { data: rows, error: readError } = await s.db.from(table).select("*");
        if (readError)
          throw new Error("Media was replaced but linked content could not be updated.");
        for (const row of rows ?? []) {
          if (!JSON.stringify(row).includes(old.url)) continue;
          const updated = replace(row) as typeof row;
          const { error: writeError } = await s.db.from(table).upsert(updated as never);
          if (writeError)
            throw new Error("Media was replaced but a linked entry could not be updated.");
        }
      }
    }
    await s.log("Replaced media", data.id);
    return { ok: true };
  });
