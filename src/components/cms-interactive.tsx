import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import type { Block } from "@/lib/cms/model";
import { getPublishedCms, subscribeNewsletter } from "@/lib/cms/public.functions";
import { getArticles, getServices } from "@/lib/content.functions";
import { CmsBlock } from "./cms-renderer";
import type { ViewportMode } from "@/lib/cms/styles";
export function InteractiveBlocks({ block, mode }: { block: Block; mode: ViewportMode }) {
  const [index, setIndex] = useState(0);
  const selected = block.children[index] ?? block.children[0];
  return (
    <div className={`cms-${block.type}`}>
      {block.type === "tabs" ? (
        <div className="cms-tabs-list" role="tablist">
          {block.children.map((b, i) => (
            <Button
              key={b.id}
              variant={i === index ? "brand" : "ghost"}
              role="tab"
              aria-selected={i === index}
              onClick={() => setIndex(i)}
            >
              {b.text || `Tab ${i + 1}`}
            </Button>
          ))}
        </div>
      ) : (
        <div className="cms-carousel-controls">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous item"
            disabled={!block.children.length}
            onClick={() => setIndex((i) => (i - 1 + block.children.length) % block.children.length)}
          >
            <ArrowLeft />
          </Button>
          <span>
            {block.children.length ? index + 1 : 0} / {block.children.length}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next item"
            disabled={!block.children.length}
            onClick={() => setIndex((i) => (i + 1) % block.children.length)}
          >
            <ArrowRight />
          </Button>
        </div>
      )}
      {selected && <CmsBlock block={selected} mode={mode} />}
    </div>
  );
}
export function NewsletterForm() {
  const subscribe = useServerFn(subscribeNewsletter);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="cms-newsletter"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          await subscribe({ data: { email: String(new FormData(e.currentTarget).get("email")) } });
          setStatus("Your subscription request has been received.");
        } catch {
          setStatus("Your request could not be saved. Try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        Email address
        <input type="email" name="email" required maxLength={255} />
      </label>
      <Button variant="brand" disabled={busy}>
        Subscribe
      </Button>
      {status && <p role="status">{status}</p>}
    </form>
  );
}
export function WebsiteSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ title: string; path: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const pages = useServerFn(getPublishedCms);
  const services = useServerFn(getServices);
  const articles = useServerFn(getArticles);
  return (
    <div className="cms-search">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            const [p, s, a] = await Promise.all([pages(), services(), articles()]);
            const q = query.toLowerCase();
            setResults(
              [
                ...p.pages.map((r) => ({ title: r.title, path: r.path })),
                ...s.map((r) => ({ title: r.title, path: `/services/${r.slug}` })),
                ...a.map((r) => ({ title: r.title, path: `/insights/${r.slug}` })),
              ].filter((r) => r.title.toLowerCase().includes(q)),
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <input
          aria-label="Search website"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          required
        />
        <Button variant="brand" type="submit" disabled={busy}>
          <Search />
          Search
        </Button>
      </form>
      <ul>
        {results.map((r) => (
          <li key={r.path}>
            <a href={r.path}>{r.title}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
