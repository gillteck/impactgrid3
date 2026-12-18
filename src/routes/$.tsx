import { createFileRoute, notFound } from "@tanstack/react-router";
import { getPublishedCms } from "@/lib/cms/public.functions";
import { adminStatus, getDraftPreview } from "@/lib/cms/admin.functions";
import { pageHead } from "@/lib/brand";
import { useCmsPageReady } from "@/lib/cms/use-page-ready";
import { isEditorSearch } from "@/lib/cms/editor-search";
export const Route = createFileRoute("/$")({
  validateSearch: (s: Record<string, unknown>) => ({
    "cms-editor": isEditorSearch(s["cms-editor"]) ? 1 : 0,
  }),
  loaderDeps: ({ search }) => ({ editor: search["cms-editor"] === 1 }),
  loader: async ({ params, deps }) => {
    const path = "/" + (params._splat ?? "");
    const published = await getPublishedCms();
    const page = published.pages.find((p) => p.path === path && !p.native);
    if (page) return page;
    if (deps.editor && (await adminStatus()).signedIn) return getDraftPreview({ data: { path } });
    throw notFound();
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.title ?? "Page unavailable",
      loaderData?.description ?? "This page is not available.",
    ),
  component: () => {
    useCmsPageReady();
    return null;
  },
});
