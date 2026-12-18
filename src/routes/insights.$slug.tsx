import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowUpRight, Share2, Check } from "lucide-react";
import { articlesQuery } from "@/lib/content-queries";
import { pageHead } from "@/lib/brand";
import { Button } from "@/components/ui/button";
import { useCmsPageReady } from '@/lib/cms/use-page-ready';
import { managedHead } from '@/lib/cms/head';
export const Route = createFileRoute("/insights/$slug")({
  loader: async ({ context, params }) => {
    const articles = await context.queryClient.ensureQueryData(articlesQuery);
    const article = articles.find((a) => a.slug === params.slug);
    if (!article) throw notFound();
    return { article, related: articles.filter((a) => a.id !== article.id).slice(0, 2) };
  },
  head: ({ loaderData, matches, params }) =>
    managedHead(matches, `/insights/${params.slug}`,
      loaderData?.article.title ?? "Story unavailable",
      loaderData?.article.excerpt ?? "This story is not available.",
      loaderData?.article.image_url,
    ),
  component: Article,
});
function Article() {
  useCmsPageReady();
  const { article, related } = Route.useLoaderData();
  const [shared, setShared] = useState(false);
  const [shareError, setShareError] = useState("");
  return (
    <>
      <section className="page-top container-wide">
        <Link className="text-link mb-8" to="/insights">
          <ArrowLeft /> BACK TO INSIGHTS
        </Link>
        <div className="eyebrow">{article.category}</div>
        <h1>{article.title}</h1>
        <p>{article.excerpt}</p>
        <div className="flex flex-wrap gap-6 items-center mt-6">
          <span className="text-xs text-muted-foreground">
            {article.author} ·{" "}
            {article.published_at
              ? new Date(article.published_at).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : ""}{" "}
            · {article.reading_minutes} min read
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              try {
                if (navigator.share)
                  await navigator.share({ title: article.title, url: window.location.href });
                else await navigator.clipboard.writeText(window.location.href);
                setShared(true);
              } catch {
                setShareError("Sharing is unavailable. Copy the page address to share this story.");
              }
            }}
          >
            {shared ? <Check /> : <Share2 />}
            {shared ? "Link ready" : "Share story"}
          </Button>
        </div>
        {shareError && <p role="status">{shareError}</p>}
      </section>
      <div className="container-wide">
        <img src={article.image_url} alt={article.title} className="page-cover" />
        <div className="article-body">
          {article.body.split(/\n\n|\\n\\n/).map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
        <section className="section-space border-t border-border">
          <div className="eyebrow">Keep exploring</div>
          <h2 className="section-title mb-10">More insights from Impact Grid.</h2>
          <div className="article-grid">
            {related.map((a) => (
              <Link
                className="article-card"
                key={a.id}
                to="/insights/$slug"
                params={{ slug: a.slug }}
              >
                <img src={a.image_url} alt={a.title} loading="lazy" />
                <h2>{a.title}</h2>
                <span className="text-link">
                  READ THE STORY <ArrowUpRight />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
