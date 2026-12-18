import { createServerFn } from "@tanstack/react-start";
import { parseDocument, settingsSchema } from "./model";
import { createPublicClient } from "../supabase-config";
import { z } from "zod";
function publicConnection() {
  return createPublicClient();
}
export const getPublishedCms = createServerFn({ method: "GET" }).handler(async () => {
  const client = publicConnection();
  const [pages, settings, scheduled] = await Promise.all([
    client.from("cms_public_pages").select("path,title,description,native,document,published_at"),
    client.from("cms_public_settings").select("settings").eq("id", "site").maybeSingle(),
    client.from("cms_scheduled_pages").select("*"),
  ]);
  if (pages.error || settings.error || scheduled.error)
    throw new Error("Website settings could not be loaded.");
  const combined = [...pages.data];
  for (const p of scheduled.data) {
    const index = combined.findIndex((row) => row.path === p.path);
    const existing = combined[index];
    const entry = { ...p, published_at: p.visible_at };
    if (!existing) combined.push(entry);
    else if (Date.parse(p.visible_at) > Date.parse(existing.published_at)) combined[index] = entry;
  }
  return {
    pages: combined.map((p) => ({ ...p, document: parseDocument(p.document) })),
    settings: settingsSchema.parse(settings.data?.settings ?? {}),
  };
});
export const subscribeNewsletter = createServerFn({ method: "POST" })
  .inputValidator(z.object({ email: z.email().max(255) }))
  .handler(async ({ data }) => {
    const { error } = await publicConnection().from("newsletter_requests").insert(data);
    if (error && error.code !== "23505") throw new Error("Your subscription could not be saved.");
    return { ok: true };
  });
