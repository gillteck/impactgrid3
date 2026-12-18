import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search, ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
import { PageIntro, CallToAction } from "@/components/site-shell";
import { pageHead } from "@/lib/brand";
import { articlesQuery } from "@/lib/content-queries";
import { Button } from "@/components/ui/button";
import { useCmsPageReady } from '@/lib/cms/use-page-ready';
import { managedHead } from '@/lib/cms/head';

export const Route = createFileRoute("/insights/")({
  head: ({ matches }) => managedHead(matches, '/insights', "Insights and Knowledge", "Professional perspectives on strategy, digital media, research, data and institutional development from Impact Grid."),
  loader: ({ context }) => context.queryClient.ensureQueryData(articlesQuery),
  component: Insights,
});

function Insights() {
  useCmsPageReady();
  const { data: articles } = useSuspenseQuery(articlesQuery);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All insights");
  const [page, setPage] = useState(1);
  const categories = ["All insights", ...new Set(articles.map((article) => article.category))];
  const filtered = articles.filter((article) => (category === "All insights" || article.category === category) && `${article.title} ${article.excerpt}`.toLowerCase().includes(search.toLowerCase()));
  const pages = Math.ceil(filtered.length / 6);
  return (
    <>
      <PageIntro label="Insights and knowledge" title="Ideas for stronger organisations." description="Professional perspectives, research and practical thinking on strategy, digital media, evidence and institutional development." />
      <section className="container-wide pb-24">
        <div className="insights-toolbar"><div className="search-box"><input aria-label="Search articles" placeholder="Search insights and publications" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /><Search /></div><span>{filtered.length} {filtered.length === 1 ? "PUBLICATION" : "PUBLICATIONS"}</span></div>
        <div className="filters" aria-label="Insight categories">{categories.map((item) => <Button key={item} variant="ghost" className="filter-button" data-active={category === item} onClick={() => { setCategory(item); setPage(1); }}>{item}</Button>)}</div>
        <div className="article-grid corporate-article-grid">
          {filtered.slice((page - 1) * 6, page * 6).map((article, i) => <article className="article-card" key={article.id}><Link to="/insights/$slug" params={{ slug: article.slug }}><img src={article.image_url} alt={article.title} loading="lazy" /><div className="article-meta">{i === 0 && category === "All insights" && !search ? "FEATURED · " : ""}{article.category}</div><h2>{article.title}</h2><p>{article.excerpt}</p><p>{article.author} · {article.reading_minutes} min read</p><span className="text-link">READ INSIGHT <ArrowUpRight /></span></Link></article>)}
        </div>
        {filtered.length === 0 && <div className="empty-state">No publications found. Try another search or category.</div>}
        {pages > 1 && <div className="pagination"><Button variant="cinematic" size="icon" disabled={page === 1} aria-label="Previous page" onClick={() => setPage((value) => value - 1)}><ArrowLeft /></Button><span>{page} / {pages}</span><Button variant="cinematic" size="icon" disabled={page === pages} aria-label="Next page" onClick={() => setPage((value) => value + 1)}><ArrowRight /></Button></div>}
      </section>
      <CallToAction />
    </>
  );
}
