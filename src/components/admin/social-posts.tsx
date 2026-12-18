import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, ExternalLink, Instagram, Linkedin, Newspaper, Send, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSocialPosts, publishSocialPost } from "@/lib/social.functions";
import {
  captionFor,
  manualShareUrl,
  socialPlatformLabels,
  socialPlatforms,
  socialPostSchema,
  type SocialPlatform,
} from "@/lib/social";
import { useAdmin } from "./context";

type FormState = {
  title: string;
  excerpt: string;
  body: string;
  category: string;
  author: string;
  image_url: string;
  caption: string;
  x_caption: string;
  platforms: SocialPlatform[];
};

const initialForm: FormState = {
  title: "",
  excerpt: "",
  body: "",
  category: "Insights",
  author: "Impact Grid",
  image_url: "",
  caption: "",
  x_caption: "",
  platforms: [...socialPlatforms],
};

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.654l-5.214-6.817-5.966 6.817H1.68l7.73-8.835L1.244 2.25h6.826l4.713 6.231 5.461-6.231Z" />
    </svg>
  );
}

function PlatformIcon({ platform }: { platform: SocialPlatform }) {
  if (platform === "instagram") return <Instagram />;
  if (platform === "linkedin") return <Linkedin />;
  return <XIcon />;
}

export function SocialPostComposer() {
  const { data, refresh } = useAdmin();
  const [form, setForm] = useState<FormState>(initialForm);
  const [history, setHistory] = useState<Awaited<ReturnType<typeof getSocialPosts>>>([]);
  const [result, setResult] = useState<Awaited<ReturnType<typeof publishSocialPost>> | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState("");
  const readHistory = useServerFn(getSocialPosts);
  const publish = useServerFn(publishSocialPost);

  useEffect(() => {
    readHistory().then(setHistory).catch(() => setStatus("Social publishing history could not be loaded."));
  }, [readHistory]);

  const categories = ["Insights", ...new Set(data.articles.map((article) => article.category))];
  const update = (key: keyof Omit<FormState, "platforms">, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const checked = socialPostSchema.safeParse(form);
    if (!checked.success) {
      setStatus(checked.error.issues.map((issue) => `${issue.path.join(" ")}: ${issue.message}`).join(". "));
      return;
    }
    setBusy(true);
    setStatus("");
    setResult(null);
    try {
      const published = await publish({ data: checked.data });
      setResult(published);
      setHistory(await readHistory());
      await refresh();
      setStatus("Insight published. Review each social delivery result below.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "The post could not be published.");
    } finally {
      setBusy(false);
    }
  }

  async function copyCaption(platform: SocialPlatform) {
    const caption = result ? captionFor({ caption: form.caption, x_caption: form.x_caption }, platform) : form.caption;
    await navigator.clipboard.writeText(caption);
    setCopied(platform);
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <div className="admin-eyebrow">INSIGHTS AND SOCIAL MEDIA</div>
          <h1>Create one post for every channel.</h1>
          <p>Publish an Insight, then send it to Instagram, LinkedIn and X.</p>
        </div>
        <Button asChild variant="outline">
          <Link to="/admin/$panel" params={{ panel: "insights" }}>
            <Newspaper /> Manage all Insights
          </Link>
        </Button>
      </div>

      <p className="admin-notice">
        Automatic delivery needs connected company accounts. If a network is not connected, the Insight still publishes and a manual sharing option is provided.
      </p>

      <form className="admin-post-form" onSubmit={submit}>
        <div className="admin-post-grid">
          <section className="admin-post-section">
            <div className="admin-section-heading"><h2>Insight article</h2></div>
            <label className="admin-field">Title
              <input value={form.title} onChange={(event) => update("title", event.target.value)} required maxLength={200} />
            </label>
            <div className="admin-post-two-columns">
              <label className="admin-field">Category
                <input aria-label="Category" list="social-post-categories" value={form.category} onChange={(event) => update("category", event.target.value)} required />
                <datalist id="social-post-categories">{categories.map((category) => <option key={category}>{category}</option>)}</datalist>
              </label>
              <label className="admin-field">Author
                <input value={form.author} onChange={(event) => update("author", event.target.value)} required />
              </label>
            </div>
            <label className="admin-field">Short summary
              <textarea rows={3} value={form.excerpt} onChange={(event) => update("excerpt", event.target.value)} required minLength={20} />
            </label>
            <label className="admin-field">Full article
              <textarea rows={12} value={form.body} onChange={(event) => update("body", event.target.value)} required minLength={50} placeholder="Write the full Insight here. Separate paragraphs with a blank line." />
            </label>
            <label className="admin-field">Choose an image from the Media Library
              <select value="" onChange={(event) => update("image_url", event.target.value)}>
                <option value="">Select an image</option>
                {data.media.filter((media) => media.mime_type.startsWith("image/")).map((media) => (
                  <option key={media.id} value={media.url}>{media.name}</option>
                ))}
              </select>
            </label>
            <label className="admin-field">Image address
              <input value={form.image_url} onChange={(event) => update("image_url", event.target.value)} required placeholder="Choose above or paste an HTTPS image address" />
            </label>
            {form.image_url && <img className="admin-post-preview" src={form.image_url} alt="Selected Insight cover" />}
          </section>

          <section className="admin-post-section">
            <div className="admin-section-heading"><h2>Social post</h2></div>
            <fieldset className="admin-platforms">
              <legend>Publish to</legend>
              {socialPlatforms.map((platform) => (
                <label className="admin-platform-choice" key={platform}>
                  <input
                    type="checkbox"
                    checked={form.platforms.includes(platform)}
                    onChange={() => setForm((current) => ({
                      ...current,
                      platforms: current.platforms.includes(platform)
                        ? current.platforms.filter((item) => item !== platform)
                        : [...current.platforms, platform],
                    }))}
                  />
                  <PlatformIcon platform={platform} />
                  {socialPlatformLabels[platform]}
                </label>
              ))}
            </fieldset>
            <label className="admin-field">Instagram and LinkedIn caption
              <textarea aria-label="Instagram and LinkedIn caption" rows={7} value={form.caption} onChange={(event) => update("caption", event.target.value)} required maxLength={2200} />
              <span>{form.caption.length} / 2200</span>
            </label>
            {form.platforms.includes("x") && (
              <label className="admin-field">X caption
                <textarea aria-label="X caption" rows={5} value={form.x_caption} onChange={(event) => update("x_caption", event.target.value)} maxLength={255} placeholder={form.caption || "Write a shorter caption for X"} />
                <span>{(form.x_caption || form.caption).length} / 255, plus the Insight link</span>
              </label>
            )}
            <p className="admin-post-help">The published Insight link is added to each social post. Instagram needs a public image and a connected professional account.</p>
            <Button type="submit" variant="brand" size="lg" disabled={busy || !form.platforms.length}>
              <Send /> {busy ? "Publishing post" : "Publish Insight and social posts"}
            </Button>
          </section>
        </div>
      </form>

      {status && <p className="admin-notice" role="status">{status}</p>}

      {result && (
        <section className="admin-post-results" aria-label="Publishing results">
          <div className="admin-section-heading">
            <h2>Publishing results</h2>
            <Button asChild variant="outline" size="sm">
              <Link to="/insights/$slug" params={{ slug: result.article.slug }} target="_blank">
                View Insight <ExternalLink />
              </Link>
            </Button>
          </div>
          <div className="admin-delivery-grid">
            {result.deliveries.map((delivery) => (
              <article className="admin-delivery-card" key={delivery.platform}>
                <div className="admin-delivery-title">
                  <PlatformIcon platform={delivery.platform} />
                  <h3>{socialPlatformLabels[delivery.platform]}</h3>
                  <span className={`admin-pill ${delivery.status === "published" ? "published" : ""}`}>
                    {delivery.status === "published" ? "Published" : "Needs attention"}
                  </span>
                </div>
                {delivery.error && <p>{delivery.error}</p>}
                {delivery.status === "failed" && (
                  <div className="admin-row-actions">
                    <Button variant="outline" size="sm" onClick={() => copyCaption(delivery.platform)}>
                      {copied === delivery.platform ? <Check /> : <Copy />}
                      {copied === delivery.platform ? "Copied" : "Copy caption"}
                    </Button>
                    <Button asChild variant="ghost" size="sm">
                      <a href={manualShareUrl(delivery.platform, result.article.url, captionFor(form, delivery.platform))} target="_blank" rel="noopener noreferrer">
                        <Share2 /> Share manually
                      </a>
                    </Button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="admin-post-history">
        <div className="admin-section-heading"><h2>Recent social posts</h2><span>{history.length} records</span></div>
        {history.map((post) => (
          <article className="admin-history-row" key={post.id}>
            <div><strong>{post.title}</strong><p>{new Date(post.created_at).toLocaleString()}</p></div>
            <div className="admin-history-networks">
              {post.social_post_deliveries.map((delivery) => (
                <span key={delivery.id} title={delivery.error || socialPlatformLabels[delivery.platform]}>
                  <PlatformIcon platform={delivery.platform} />
                  {delivery.status === "published" ? <Check size={13} /> : <span>Needs attention</span>}
                </span>
              ))}
            </div>
            <Button asChild variant="ghost" size="sm"><a href={post.article_url} target="_blank" rel="noopener noreferrer">Open <ExternalLink /></a></Button>
          </article>
        ))}
        {!history.length && <div className="admin-empty"><Share2 /><h2>Your published social posts will appear here.</h2></div>}
      </section>
    </div>
  );
}
