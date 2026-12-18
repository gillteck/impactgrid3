import { useState } from "react";
import { Button } from "@/components/ui/button";
import { submitInquiry } from "@/lib/content.functions";
import { useServerFn } from "@tanstack/react-start";
import type { Block } from "@/lib/cms/model";
import { elementStyle, mergedStyle, type ViewportMode } from "@/lib/cms/styles";
import { InteractiveBlocks, NewsletterForm, WebsiteSearch } from "./cms-interactive";
import { videoEmbed } from "@/lib/cms/video";
import ReactMarkdown from "react-markdown";
export function CmsBlock({ block, mode = "desktop" }: { block: Block; mode?: ViewportMode }) {
  const b = block;
  if (b.hidden) return null;
  const style = elementStyle(mergedStyle(b.styles, mode));
  const props = {
    "data-cms-block": b.id,
    "data-cms-id": b.id,
    style,
    ...(b.className ? { className: b.className } : {}),
  };
  const children = b.children.map((child) => <CmsBlock key={child.id} block={child} mode={mode} />);
  switch (b.type) {
    case "heading":
      return <h2 {...props}>{b.text}</h2>;
    case "paragraph":
      return <p {...props}>{b.text}</p>;
    case "richtext":
      return (
        <div {...props}>
          <ReactMarkdown>{b.text}</ReactMarkdown>
        </div>
      );
    case "quote":
      return <blockquote {...props}>{b.text}</blockquote>;
    case "image":
    case "logo":
      return b.src ? (
        <img {...props} src={b.src} alt={b.alt} loading="lazy" />
      ) : (
        <div {...props} className="cms-image-empty">
          Image
        </div>
      );
    case "video":
      if (videoEmbed(b.src))
        return (
          <iframe
            {...props}
            src={videoEmbed(b.src) ?? ""}
            title={b.alt || b.text || "Video"}
            className="cms-video-embed"
            allow="fullscreen; picture-in-picture"
            loading="lazy"
          />
        );
      return b.src ? (
        <video {...props} src={b.src} controls playsInline />
      ) : (
        <div {...props} className="cms-image-empty">
          Video
        </div>
      );
    case "button":
      return (
        <Button {...props} variant="brand" asChild>
          <a href={b.href || "/contact"}>{b.text}</a>
        </Button>
      );
    case "divider":
      return <hr {...props} />;
    case "spacer":
      return <div {...props} aria-hidden="true" />;
    case "list":
      return (
        <ul {...props}>
          {b.text.split("\n").map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      );
    case "accordion":
      return (
        <details {...props}>
          <summary>{b.text.split("\n")[0]}</summary>
          <p>{b.text.split("\n").slice(1).join("\n")}</p>
          {children}
        </details>
      );
    case "form":
      return (
        <div {...props}>
          <BuilderContactForm />
        </div>
      );
    case "gallery":
      return (
        <div {...props} className="cms-gallery">
          {children}
        </div>
      );
    case "tabs":
    case "carousel":
      return (
        <div {...props}>
          <InteractiveBlocks block={b} mode={mode} />
        </div>
      );
    case "newsletter":
      return (
        <div {...props}>
          <NewsletterForm />
        </div>
      );
    case "search":
      return (
        <div {...props}>
          <WebsiteSearch />
        </div>
      );
    case "breadcrumbs":
      return (
        <nav {...props} aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span> / </span>
          <span>{b.text}</span>
        </nav>
      );
    case "statistic":
      return (
        <div {...props} className="cms-statistic">
          <strong>{b.text.split("\n")[0]}</strong>
          <p>{b.text.split("\n").slice(1).join("\n")}</p>
        </div>
      );
    case "columns":
      return (
        <div {...props} className="cms-columns">
          {children}
        </div>
      );
    case "card":
    case "service":
    case "team":
    case "project":
    case "article":
    case "testimonial":
      return (
        <article {...props} className="cms-card">
          <h3>{b.text}</h3>
          {children}
        </article>
      );
    default:
      return (
        <section {...props} className={b.className || "cms-section"}>
          {b.text && <h2>{b.text}</h2>}
          {children}
        </section>
      );
  }
}
function BuilderContactForm() {
  const send = useServerFn(submitInquiry);
  const [state, setState] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="cms-contact-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const f = new FormData(e.currentTarget);
        try {
          await send({
            data: {
              full_name: String(f.get("full_name")),
              organisation: String(f.get("organisation") ?? ""),
              email: String(f.get("email")),
              telephone: String(f.get("telephone")),
              subject: String(f.get("subject")),
              service_required: String(f.get("service_required")),
              details: String(f.get("details")),
            },
          });
          setState("Your enquiry has been received.");
        } catch {
          setState("Check the details and try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      {["full_name", "organisation", "email", "telephone", "subject", "service_required"].map(
        (n) => (
          <label key={n}>
            {n.replaceAll("_", " ")}
            <input
              name={n}
              required={n !== "organisation"}
              type={n === "email" ? "email" : "text"}
            />
          </label>
        ),
      )}
      <label>
        Project details
        <textarea name="details" required minLength={10} />
      </label>
      <Button variant="brand" disabled={busy}>
        {busy ? "Sending" : "Send enquiry"}
      </Button>
      {state && <p role="status">{state}</p>}
    </form>
  );
}
