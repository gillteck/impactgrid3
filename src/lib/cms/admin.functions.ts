import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  documentSchema,
  pagePathSchema,
  parseDocument,
  settingsSchema,
  safeUrl,
  emptyDocument,
} from "./model";
import type { Json } from "@/integrations/supabase/types";
const codeSchema = z.object({ code: z.string().min(1).max(256) });
export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator(codeSchema)
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    return s.login(data.code);
  });
export const adminStatus = createServerFn({ method: "GET" }).handler(async () => {
  const s = await import("./security.server");
  try {
    await s.requireAdmin();
    return { signedIn: true };
  } catch {
    return { signedIn: false };
  }
});
export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const s = await import("./security.server");
  const session = await s.requireAdmin();
  if (session.data.token)
    await s.db.from("cms_admin_sessions").delete().eq("id", session.data.token);
  await session.clear();
  return { ok: true };
});
export const changeAdminCode = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      currentCode: z.string().min(1).max(256),
      newCode: z.string().min(12, "Use at least 12 characters.").max(256),
    }),
  )
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const result = await s.login(data.currentCode);
    if (!result.ok) throw new Error(result.error);
    const session = await s.requireAdmin();
    const { error } = await s.db
      .from("cms_admin_security")
      .upsert({ id: "credential", value: await s.hashCode(data.newCode) });
    if (error) throw new Error("The access code could not be changed.");
    if (session.data.token)
      await s.db.from("cms_admin_sessions").delete().neq("id", session.data.token);
    await s.log("Changed access code", "Administrator");
    return { ok: true };
  });
export const getAdminData = createServerFn({ method: "GET" }).handler(async () => {
  const s = await import("./security.server");
  await s.requireAdmin();
  const [
    pages,
    published,
    media,
    activity,
    settings,
    components,
    services,
    slides,
    team,
    articles,
    portfolio,
    enquiries,
  ] = await Promise.all([
    s.db.from("cms_pages").select("*").eq("archived", false).order("path"),
    s.db.from("cms_public_pages").select("path"),
    s.db.from("cms_media").select("*").order("created_at", { ascending: false }),
    s.db.from("cms_activity").select("*").order("created_at", { ascending: false }).limit(100),
    s.db.from("cms_settings").select("draft").eq("id", "site").single(),
    s.db.from("cms_components").select("*").order("name"),
    s.db.from("services").select("*").order("display_order"),
    s.db.from("home_slides").select("*").order("display_order"),
    s.db.from("team_members").select("*").order("display_order"),
    s.db.from("articles").select("*").order("published_at", { ascending: false }),
    s.db.from("portfolio_projects").select("*").order("sort_order"),
    s.db
      .from("professional_inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
  ]);
  if (
    [
      pages,
      published,
      media,
      activity,
      settings,
      components,
      services,
      slides,
      team,
      articles,
      portfolio,
      enquiries,
    ].some((r) => r.error)
  )
    throw new Error("Website management could not be loaded.");
  const storedPages = (pages.data ?? []).map((p) => ({
    ...p,
    document: parseDocument(p.document),
    published: (published.data ?? []).some((x) => x.path === p.path),
  }));
  const contentPages = [
    ...(services.data ?? [])
      .filter((p) => p.is_published)
      .map((p) => ({
        id: p.id,
        path: `/services/${p.slug}`,
        title: p.title,
        description: p.seo_description || p.short_description,
      })),
    ...(articles.data ?? [])
      .filter((p) => p.published)
      .map((p) => ({
        id: p.id,
        path: `/insights/${p.slug}`,
        title: p.title,
        description: p.excerpt,
      })),
  ]
    .filter((p) => !storedPages.some((s) => s.path === p.path))
    .map((p) => ({
      ...p,
      native: true,
      document: emptyDocument(),
      archived: false,
      updated_at: new Date().toISOString(),
      published: false,
    }));
  return {
    pages: [...storedPages, ...contentPages],
    media: media.data ?? [],
    activity: activity.data ?? [],
    settings: settingsSchema.parse(settings.data?.draft ?? {}),
    components: components.data ?? [],
    services: services.data ?? [],
    slides: slides.data ?? [],
    team: team.data ?? [],
    articles: articles.data ?? [],
    portfolio: portfolio.data ?? [],
    enquiries: enquiries.data ?? [],
  };
});
const saveSchema = z.object({
  id: z.uuid().optional(),
  path: pagePathSchema,
  title: z.string().min(1).max(200),
  description: z.string().max(1000),
  native: z.boolean(),
  document: documentSchema,
  publish: z.boolean().default(false),
});
export const saveCmsPage = createServerFn({ method: "POST" })
  .inputValidator(saveSchema)
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const { publish, ...p } = data;
    // Existing routes cannot be claimed as custom pages.
    const nativePath =
      /^\/(?:$|about$|services(?:\/|$)|insights(?:\/|$)|contact$|who-we-serve$|portfolio$)/.test(
        p.path,
      );
    if (nativePath && !p.native)
      throw new Error("An existing website page already uses this address.");
    const { data: old, error: readError } = await s.db
      .from("cms_pages")
      .select("id,path,native")
      .eq("path", p.path)
      .maybeSingle();
    if (readError) throw new Error("The page could not be checked.");
    if (old && p.id && old.id !== p.id) throw new Error("Another page uses this address.");
    if (old?.native && !p.native) throw new Error("Existing website pages cannot be replaced.");
    if (p.id) {
      const { data: byId } = await s.db
        .from("cms_pages")
        .select("path,native")
        .eq("id", p.id)
        .maybeSingle();
      if (byId?.native && byId.path !== p.path)
        throw new Error("Existing website addresses cannot be renamed.");
    }
    const row = {
      ...p,
      id: p.id ?? old?.id ?? crypto.randomUUID(),
      document: p.document as unknown as NonNullable<Json>,
      updated_at: new Date().toISOString(),
    };
    const { data: saved, error } = await s.db
      .from("cms_pages")
      .upsert(row, { onConflict: "id" })
      .select("id,path,title")
      .single();
    if (error) throw new Error("The page could not be saved. Check its address.");
    const { error: versionError } = await s.db.from("cms_versions").insert({
      page_id: saved.id,
      title: p.title,
      description: p.description,
      document: row.document,
      action: publish ? "Published" : "Draft saved",
    });
    if (versionError)
      throw new Error("The draft was saved, but its version could not be recorded.");
    if (publish) {
      const { error: pubError } = await s.db.from("cms_public_pages").upsert({
        path: p.path,
        title: p.title,
        description: p.description,
        native: p.native,
        document: row.document,
        published_at: new Date().toISOString(),
      });
      if (pubError) throw new Error("The draft was saved but publishing failed.");
      await s.db.from("cms_scheduled_pages").delete().eq("path", p.path);
    }
    await s.log(publish ? "Published page" : "Saved draft", p.path);
    return saved;
  });
export const unpublishCmsPage = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.uuid(), archive: z.boolean().default(false) }))
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const { data: p } = await s.db
      .from("cms_pages")
      .select("path,native")
      .eq("id", data.id)
      .single();
    if (!p) throw new Error("Page not found.");
    if (p.native && data.archive)
      throw new Error("Existing pages are preserved. Hide their sections in the editor instead.");
    const { error } = await s.db.from("cms_public_pages").delete().eq("path", p.path);
    if (error) throw new Error("The page could not be unpublished.");
    const { error: scheduledError } = await s.db
      .from("cms_scheduled_pages")
      .delete()
      .eq("path", p.path);
    if (scheduledError) throw new Error("Scheduled publication could not be cancelled.");
    if (data.archive) await s.db.from("cms_pages").update({ archived: true }).eq("id", data.id);
    await s.log(data.archive ? "Archived page" : "Unpublished page changes", p.path);
    return { ok: true };
  });
export const getPageVersions = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.uuid() }))
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const { data: rows, error } = await s.db
      .from("cms_versions")
      .select("*")
      .eq("page_id", data.id)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error("Versions could not be loaded.");
    return (rows ?? []).map((v) => ({ ...v, document: parseDocument(v.document) }));
  });
export const saveSiteSettings = createServerFn({ method: "POST" })
  .inputValidator(z.object({ settings: settingsSchema, publish: z.boolean() }))
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const value = data.settings as unknown as NonNullable<Json>;
    const { error } = await s.db
      .from("cms_settings")
      .upsert({ id: "site", draft: value, updated_at: new Date().toISOString() });
    if (error) throw new Error("Settings could not be saved.");
    if (data.publish) {
      const { error: pubError } = await s.db
        .from("cms_public_settings")
        .upsert({ id: "site", settings: value });
      if (pubError) throw new Error("Settings could not be published.");
    }
    await s.log(data.publish ? "Published site settings" : "Saved settings draft", "Website");
    return { ok: true };
  });
export const saveReusable = createServerFn({ method: "POST" })
  .inputValidator(z.object({ name: z.string().min(1).max(100), document: documentSchema }))
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const { error } = await s.db
      .from("cms_components")
      .insert({ name: data.name, document: data.document as unknown as NonNullable<Json> });
    if (error) throw new Error("The component could not be saved.");
    await s.log("Saved reusable component", data.name);
    return { ok: true };
  });
export const createMediaUpload = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      name: z.string().min(1).max(200),
      mime: z.enum([
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "video/mp4",
        "video/webm",
      ]),
      size: z
        .number()
        .min(1)
        .max(50 * 1024 * 1024),
    }),
  )
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const path = `${crypto.randomUUID()}/${data.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { data: upload, error } = await s.db.storage
      .from("cms-media")
      .createSignedUploadUrl(path);
    if (error) throw new Error("Upload could not be prepared.");
    return { path, token: upload.token };
  });
export const registerMedia = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      name: z.string().max(200),
      path: z
        .string()
        .max(500)
        .regex(/^[a-f0-9-]{36}\/[a-zA-Z0-9._-]+$/),
      mime: z.string().max(100),
    }),
  )
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const id = crypto.randomUUID();
    const url = `/api/public/media/${id}`;
    const { error } = await s.db
      .from("cms_media")
      .insert({ id, name: data.name, url, storage_path: data.path, mime_type: data.mime });
    if (error) throw new Error("Media details could not be saved.");
    await s.log("Uploaded media", data.name);
    return { ok: true };
  });
export const saveMediaDetails = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.uuid(),
      alt: z.string().max(500),
      folder: z.string().min(1).max(100),
      name: z.string().min(1).max(200),
    }),
  )
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const { id, ...row } = data;
    const { error } = await s.db.from("cms_media").update(row).eq("id", id);
    if (error) throw new Error("Media details could not be saved.");
    return { ok: true };
  });
export const addExternalMedia = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      name: z.string().min(1).max(200),
      url: safeUrl,
      mime: z.string().max(100).default("image/jpeg"),
    }),
  )
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const { error } = await s.db
      .from("cms_media")
      .insert({ name: data.name, url: data.url, mime_type: data.mime });
    if (error) throw new Error("Media could not be saved.");
    return { ok: true };
  });
export const getDraftPreview = createServerFn({ method: "POST" })
  .inputValidator(z.object({ path: pagePathSchema }))
  .handler(async ({ data }) => {
    const s = await import("./security.server");
    await s.requireAdmin();
    const { data: p, error } = await s.db
      .from("cms_pages")
      .select("*")
      .eq("path", data.path)
      .eq("archived", false)
      .single();
    if (error) throw new Error("Draft not found.");
    return { ...p, document: parseDocument(p.document) };
  });

export const importWebsiteMedia = createServerFn({ method: "POST" }).handler(async () => {
  const s = await import("./security.server");
  await s.requireAdmin();
  const [services, slides, team, articles, existing] = await Promise.all([
    s.db.from("services").select("title,hero_image,gallery_images"),
    s.db.from("home_slides").select("title,image_url"),
    s.db.from("team_members").select("name,photo"),
    s.db.from("articles").select("title,image_url"),
    s.db.from("cms_media").select("url"),
  ]);
  if ([services, slides, team, articles, existing].some((r) => r.error))
    throw new Error("Existing website media could not be read.");
  const seen = new Set((existing.data ?? []).map((m) => m.url));
  const candidates = [
    ...(services.data ?? []).flatMap((p) => [
      { name: p.title, url: p.hero_image },
      ...p.gallery_images.map((url) => ({ name: p.title, url })),
    ]),
    ...(slides.data ?? []).map((p) => ({ name: p.title, url: p.image_url })),
    ...(team.data ?? []).map((p) => ({ name: p.name, url: p.photo })),
    ...(articles.data ?? []).map((p) => ({ name: p.title, url: p.image_url })),
  ];
  const rows = candidates
    .filter((p) => {
      if (!p.url || seen.has(p.url)) return false;
      seen.add(p.url);
      return true;
    })
    .map((p) => ({ ...p, folder: "Existing website", alt: p.name }));
  if (rows.length) {
    const { error } = await s.db.from("cms_media").insert(rows);
    if (error) throw new Error("Website media could not be imported.");
  }
  await s.log("Imported existing website media", "Media library");
  return { count: rows.length };
});
