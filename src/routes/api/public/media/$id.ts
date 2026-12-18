import { createFileRoute } from "@tanstack/react-router";
import { createPublicClient } from "@/lib/supabase-config";
export const Route = createFileRoute("/api/public/media/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!/^[a-f0-9-]{36}$/.test(params.id)) return new Response("Not found", { status: 404 });
        const s = await import("@/lib/cms/security.server");
        let allowed = false;
        try {
          await s.requireAdmin();
          allowed = true;
        } catch {
          /* Anonymous readers must reference published content. */
        }
        if (!allowed) {
          const client = createPublicClient();
          const mediaUrl = `/api/public/media/${params.id}`;
          const results = await Promise.all([
            client.from("cms_public_pages").select("document"),
            client.from("cms_scheduled_pages").select("document"),
            client.from("cms_public_settings").select("settings"),
            client.from("services").select("hero_image,gallery_images").eq("is_published", true),
            client.from("home_slides").select("image_url").eq("is_published", true),
            client.from("team_members").select("photo").eq("is_published", true),
            client.from("articles").select("image_url").eq("published", true),
            client.from("portfolio_projects").select("image_url,video_url").eq("published", true),
          ]);
          allowed = results.some((r) => !r.error && JSON.stringify(r.data).includes(mediaUrl));
        }
        if (!allowed)
          return new Response("Not found", {
            status: 404,
            headers: { "Cache-Control": "no-store" },
          });
        const { data: media, error } = await s.db
          .from("cms_media")
          .select("storage_path,mime_type")
          .eq("id", params.id)
          .maybeSingle();
        if (error || !media?.storage_path) return new Response("Not found", { status: 404 });
        const { data: file, error: fileError } = await s.db.storage
          .from("cms-media")
          .download(media.storage_path);
        if (fileError || !file) return new Response("Not found", { status: 404 });
        return new Response(file.stream(), {
          headers: {
            "Content-Type": media.mime_type,
            "Cache-Control": "private, no-cache",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
