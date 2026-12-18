import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Plus,
  ArrowUpRight,
  MousePointer2,
  Files,
  Image as ImageIcon,
  Layers,
  Clock,
  Save,
  Upload,
  Copy,
  EyeOff,
  Archive,
  Search,
  Check,
  Video,
  Shield,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase-config";
import { images } from "@/lib/brand";
import { useAdmin } from "./context";
import {
  addExternalMedia,
  changeAdminCode,
  createMediaUpload,
  registerMedia,
  saveCmsPage,
  saveMediaDetails,
  saveSiteSettings,
  unpublishCmsPage,
  importWebsiteMedia,
} from "@/lib/cms/admin.functions";
import { getContentDrafts, saveContentRecord } from "@/lib/cms/content-admin.functions";
import { contentDefaults, contentSchemas, type ContentKind } from "@/lib/cms/content-model";
import { emptyDocument, type CmsPage, type SiteSettings } from "@/lib/cms/model";
import { MediaTools } from "./media-tools";
import { exportCmsBackup } from "@/lib/cms/extras.functions";

export function Dashboard() {
  const { data } = useAdmin();
  const published = data.pages.filter((p) => p.published || p.native).length;
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <div className="admin-eyebrow">IMPACT GRID WEBSITE STUDIO</div>
          <h1>Your website, at a glance.</h1>
          <p>Content, design and publishing.</p>
        </div>
        <Button asChild variant="brand">
          <Link to="/admin/$panel" params={{ panel: "builder" }}>
            <MousePointer2 />
            Open visual builder
          </Link>
        </Button>
      </div>
      <div className="admin-stats">
        {[
          [Files, "Website pages", data.pages.length],
          [Check, "Published pages", published],
          [Clock, "Draft pages", data.pages.length - published],
          [ImageIcon, "Media files", data.media.length],
        ].map(([Icon, label, value]) => {
          const I = Icon as typeof Files;
          return (
            <div className="admin-stat" key={String(label)}>
              <I />
              <span>{String(label)}</span>
              <strong>{String(value)}</strong>
            </div>
          );
        })}
      </div>
      <div className="admin-dashboard-grid">
        <section>
          <div className="admin-section-heading">
            <h2>Your pages</h2>
            <Button variant="ghost" asChild>
              <Link to="/admin/$panel" params={{ panel: "pages" }}>
                Manage pages <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <div className="admin-page-list">
            {data.pages.map((p) => (
              <Link
                to="/admin/$panel"
                params={{ panel: "builder" }}
                search={{ path: p.path }}
                key={p.id}
                className="admin-page-list-row"
              >
                <div className="admin-page-icon">
                  <Files />
                </div>
                <div>
                  <strong>{p.title}</strong>
                  <p>{p.path}</p>
                </div>
                <span className={`admin-pill ${p.published ? "published" : ""}`}>
                  {p.published || p.native ? "Published" : "Draft"}
                </span>
                <ArrowUpRight size={16} />
              </Link>
            ))}
          </div>
        </section>
        <section>
          <div className="admin-section-heading">
            <h2>Recent activity</h2>
          </div>
          <div className="admin-activity-list">
            {data.activity.slice(0, 8).map((a) => (
              <div key={a.id}>
                <span className="admin-activity-dot" />
                <div>
                  <strong>{a.action}</strong>
                  <p>{a.target}</p>
                  <time>{new Date(a.created_at).toLocaleString()}</time>
                </div>
              </div>
            ))}
            {!data.activity.length && <p>No changes recorded yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
export function PagesManager({ seo = false }: { seo?: boolean }) {
  const { data, refresh } = useAdmin();
  const [editing, setEditing] = useState<CmsPage | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const save = useServerFn(saveCmsPage);
  const unpublish = useServerFn(unpublishCmsPage);
  function create(from?: CmsPage) {
    setEditing({
      id: crypto.randomUUID(),
      path: "/new-page",
      title: from ? `${from.title} copy` : "New page",
      description: from?.description ?? "",
      native: false,
      document: from?.document ?? emptyDocument(),
      updated_at: new Date().toISOString(),
      published: false,
      archived: false,
    });
  }
  async function persist() {
    if (!editing) return;
    setBusy(true);
    try {
      await save({
        data: {
          id: editing.id,
          path: editing.path,
          title: editing.title,
          description: editing.description,
          native: editing.native,
          document: editing.document,
          publish: false,
        },
      });
      setEditing(null);
      setStatus("Page draft saved");
      await refresh();
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "The page could not be saved.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>{seo ? "SEO Manager" : "Pages Manager"}</h1>
          <p>{data.pages.length} website pages</p>
        </div>
        {!seo && (
          <Button variant="brand" onClick={() => create()}>
            <Plus />
            New page
          </Button>
        )}
      </div>
      {status && (
        <p className="admin-notice" role="status">
          {status}
        </p>
      )}
      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Page</th>
              <th>Address</th>
              <th>Status</th>
              <th>Last saved</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.pages.map((p) => (
              <tr key={p.id}>
                <td>
                  <strong>{p.title}</strong>
                  {seo && <p>{p.description || "Default website description"}</p>}
                </td>
                <td>{p.path}</td>
                <td>
                  <span className={`admin-pill ${p.published ? "published" : ""}`}>
                    {p.published ? "Published" : p.native ? "Original" : "Draft"}
                  </span>
                </td>
                <td>{new Date(p.updated_at).toLocaleDateString()}</td>
                <td>
                  <div className="admin-row-actions">
                    <Button variant="outline" size="sm" onClick={() => setEditing(p)}>
                      {seo ? "Edit SEO" : "Settings"}
                    </Button>
                    <Button asChild variant="ghost" size="icon" title="Open visual editor">
                      <Link
                        to="/admin/$panel"
                        params={{ panel: "builder" }}
                        search={{ path: p.path }}
                      >
                        <MousePointer2 />
                      </Link>
                    </Button>
                    {!seo && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Duplicate page"
                          onClick={() => create(p)}
                        >
                          <Copy />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Unpublish changes"
                          disabled={!p.published}
                          onClick={async () => {
                            if (
                              !window.confirm(
                                "Unpublish these changes? Existing original pages remain available.",
                              )
                            )
                              return;
                            try {
                              await unpublish({ data: { id: p.id, archive: false } });
                              await refresh();
                            } catch {
                              setStatus("The page could not be unpublished.");
                            }
                          }}
                        >
                          <EyeOff />
                        </Button>
                        {!p.native && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Archive page"
                            onClick={async () => {
                              if (
                                !window.confirm(
                                  "Archive this page? Saved versions will be preserved.",
                                )
                              )
                                return;
                              try {
                                await unpublish({ data: { id: p.id, archive: true } });
                                await refresh();
                              } catch {
                                setStatus("The page could not be archived.");
                              }
                            }}
                          >
                            <Archive />
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div className="admin-modal-heading">
              <h2>{seo ? "Page metadata" : "Page settings"}</h2>
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Close
              </Button>
            </div>
            <label className="admin-field">
              Page title
              <input
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              />
            </label>
            <label className="admin-field">
              Website address
              <input
                value={editing.path}
                disabled={editing.native}
                onChange={(e) => setEditing({ ...editing, path: e.target.value })}
              />
            </label>
            <label className="admin-field">
              Description
              <textarea
                rows={4}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </label>
            <Button variant="brand" disabled={busy} onClick={persist}>
              <Save />
              Save draft
            </Button>
            {status && <p role="status">{status}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export function ContentManager({ kind, title }: { kind: ContentKind; title: string }) {
  const { data, refresh } = useAdmin();
  const [drafts, setDrafts] = useState<Awaited<ReturnType<typeof getContentDrafts>>>([]);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const readDrafts = useServerFn(getContentDrafts);
  const save = useServerFn(saveContentRecord);
  useEffect(() => {
    readDrafts()
      .then(setDrafts)
      .catch(() => setStatus("Content drafts could not be loaded."));
  }, [data]);
  const records = (kind === "services"
    ? data.services
    : kind === "home_slides"
      ? data.slides
      : kind === "team_members"
        ? data.team
        : kind === "articles"
          ? data.articles
          : data.portfolio) as unknown as Record<string, unknown>[];
  const relevant = drafts.filter((d) => d.kind === kind);
  const rows = [
    ...records,
    ...relevant
      .filter((d) => !records.some((r) => r["id"] === d.record_id))
      .map((d) => d.document as Record<string, unknown>),
  ];
  function open(row: Record<string, unknown>) {
    const draft = relevant.find((d) => d.record_id === row["id"]);
    setEditing({
      ...contentDefaults[kind],
      ...row,
      ...(draft ? (draft.document as Record<string, unknown>) : {}),
    });
    setStatus("");
  }
  async function persist(publish: boolean) {
    if (!editing) return;
    const checked = contentSchemas[kind].safeParse(editing);
    if (!checked.success) {
      setStatus(checked.error.issues.map((i) => `${i.path.join(" ")}: ${i.message}`).join(". "));
      return;
    }
    setBusy(true);
    try {
      await save({ data: { kind, record: checked.data, publish } });
      setStatus(publish ? "Content published" : "Content draft saved");
      setEditing(null);
      await refresh();
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Content could not be saved.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>{title}</h1>
          <p>{rows.length} entries</p>
        </div>
        <Button
          variant="brand"
          onClick={() => setEditing({ ...contentDefaults[kind], id: crypto.randomUUID() })}
        >
          <Plus />
          Add{" "}
          {kind === "team_members"
            ? "team member"
            : kind === "articles"
              ? "article"
              : kind === "home_slides"
                ? "slide"
                : kind === "services"
                  ? "service"
                  : "project"}
        </Button>
      </div>
      {status && (
        <p className="admin-notice" role="status">
          {status}
        </p>
      )}
      <div className="admin-content-grid">
        {rows.map((row) => {
          const id = String(row["id"]);
          const image = String(row["hero_image"] ?? row["image_url"] ?? row["photo"] ?? "");
          const published = row["is_published"] ?? row["published"];
          return (
            <article key={id} className="admin-content-card">
              {image ? (
                <img src={image} alt={String(row["title"] ?? row["name"] ?? "")} />
              ) : (
                <div className="admin-content-image-empty">
                  <ImageIcon />
                </div>
              )}
              <div>
                <span className={`admin-pill ${published ? "published" : ""}`}>
                  {relevant.some((d) => d.record_id === id)
                    ? "Draft changes"
                    : published
                      ? "Published"
                      : "Hidden"}
                </span>
                <h2>{String(row["title"] ?? row["name"] ?? "")}</h2>
                <p>
                  {String(
                    row["short_description"] ??
                      row["specialty"] ??
                      row["excerpt"] ??
                      row["description"] ??
                      "",
                  ).slice(0, 120)}
                </p>
                <Button variant="outline" size="sm" onClick={() => open(row)}>
                  Edit entry <ArrowUpRight />
                </Button>
              </div>
            </article>
          );
        })}
      </div>
      {editing && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal admin-modal-wide">
            <div className="admin-modal-heading">
              <h2>{String(editing["title"] ?? editing["name"] ?? "Edit content")}</h2>
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Close
              </Button>
            </div>
            <div className="admin-content-form">
              {Object.keys(contentDefaults[kind]).map((key) => {
                const value = editing[key];
                const label = key.replaceAll("_", " ");
                if (typeof value === "boolean")
                  return (
                    <label key={key} className="admin-checkbox">
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) => setEditing({ ...editing, [key]: e.target.checked })}
                      />
                      {label}
                    </label>
                  );
                if (typeof value === "number")
                  return (
                    <label className="admin-field" key={key}>
                      {label}
                      <input
                        type="number"
                        value={value}
                        onChange={(e) => setEditing({ ...editing, [key]: Number(e.target.value) })}
                      />
                    </label>
                  );
                if (Array.isArray(value))
                  return (
                    <JsonListField
                      key={key}
                      label={label}
                      value={value}
                      onChange={(v) => setEditing({ ...editing, [key]: v })}
                    />
                  );
                return (
                  <label
                    className={`admin-field ${["body", "full_description", "description", "bio", "excerpt"].includes(key) ? "admin-field-full" : ""}`}
                    key={key}
                  >
                    {label}
                    {[
                      "body",
                      "full_description",
                      "description",
                      "bio",
                      "excerpt",
                      "short_description",
                    ].includes(key) ? (
                      <textarea
                        rows={key === "body" ? 10 : 3}
                        value={String(value ?? "")}
                        onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                      />
                    ) : (
                      <input
                        value={String(value ?? "")}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            [key]:
                              key === "published_at" && !e.target.value ? null : e.target.value,
                          })
                        }
                      />
                    )}
                  </label>
                );
              })}
            </div>
            {status && (
              <p className="admin-error" role="alert">
                {status}
              </p>
            )}
            <div className="admin-modal-actions">
              <Button variant="outline" disabled={busy} onClick={() => persist(false)}>
                <Save />
                Save draft
              </Button>
              <Button variant="brand" disabled={busy} onClick={() => persist(true)}>
                <Upload />
                Publish entry
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
function JsonListField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: unknown[];
  onChange: (v: unknown[]) => void;
}) {
  const objectList = label === "approach" || label === "faqs";
  const keys = label === "faqs" ? ["q", "a"] : ["title", "text"];
  if (objectList)
    return (
      <div className="admin-field admin-field-full">
        <span>{label}</span>
        {value.map((row, i) => (
          <div key={i} className="admin-list-entry">
            {keys.map((key) => (
              <label className="admin-field" key={key}>
                {key === "q" ? "Question" : key === "a" ? "Answer" : key}
                <textarea
                  rows={2}
                  value={
                    typeof row === "object" && row !== null
                      ? String((row as Record<string, unknown>)[key] ?? "")
                      : ""
                  }
                  onChange={(e) =>
                    onChange(
                      value.map((v, j) =>
                        j === i
                          ? {
                              ...(typeof v === "object" && v !== null ? v : {}),
                              [key]: e.target.value,
                            }
                          : v,
                      ),
                    )
                  }
                />
              </label>
            ))}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
            >
              Remove
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...value, Object.fromEntries(keys.map((k) => [k, ""]))])}
        >
          <Plus />
          Add item
        </Button>
      </div>
    );
  return (
    <label className="admin-field admin-field-full">
      {label}
      <textarea
        rows={4}
        value={value.join("\n")}
        onChange={(e) => {
          onChange(e.target.value.split("\n"));
        }}
      />
    </label>
  );
}

export function MediaLibrary() {
  const { data, refresh } = useAdmin();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<(typeof data.media)[number] | null>(null);
  const prepare = useServerFn(createMediaUpload);
  const register = useServerFn(registerMedia);
  const saveDetails = useServerFn(saveMediaDetails);
  const external = useServerFn(addExternalMedia);
  const importMedia = useServerFn(importWebsiteMedia);
  async function upload(files: FileList | File[]) {
    setBusy(true);
    try {
      for (const f of Array.from(files)) {
        const r = await prepare({
          data: { name: f.name, mime: f.type as "image/jpeg", size: f.size },
        });
        const { error } = await supabase.storage
          .from("cms-media")
          .uploadToSignedUrl(r.path, r.token, f, { contentType: f.type });
        if (error) throw new Error("The file could not be uploaded.");
        await register({ data: { name: f.name, path: r.path, mime: f.type } });
      }
      await refresh();
      setStatus("Files uploaded");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "The upload failed.");
    } finally {
      setBusy(false);
    }
  }
  const assets = [...data.media];
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Media Library</h1>
          <p>{data.media.length} files</p>
        </div>
        <div className="admin-row-actions">
          <Button
            variant="outline"
            onClick={async () => {
              try {
                const r = await importMedia();
                await refresh();
                setStatus(`${r.count} existing website images added`);
              } catch {
                setStatus("Existing images could not be imported.");
              }
            }}
          >
            <ImageIcon />
            Import website images
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              const url = window.prompt("HTTPS media address");
              if (!url) return;
              const name = window.prompt("Media name", "Website image");
              if (!name) return;
              try {
                await external({ data: { name, url, mime: "image/jpeg" } });
                await refresh();
              } catch {
                setStatus("Use a valid HTTPS media address.");
              }
            }}
          >
            <ExternalLink />
            Add address
          </Button>
        </div>
      </div>
      <label
        className="admin-upload-zone"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          upload(e.dataTransfer.files);
        }}
      >
        <Upload />
        <strong>{busy ? "Uploading files" : "Upload images and videos"}</strong>
        <span>JPEG, PNG, WebP, GIF, MP4 and WebM. Up to 50 MB.</span>
        <input
          aria-label="Upload media"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
          disabled={busy}
          onChange={(e) => {
            if (e.target.files) upload(e.target.files);
          }}
        />
      </label>
      {status && (
        <p className="admin-notice" role="status">
          {status}
        </p>
      )}
      <div className="admin-search">
        <Search />
        <input
          aria-label="Search media"
          placeholder="Search names, folders or alternative text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="admin-content-grid admin-media-grid">
        {assets
          .filter((m) =>
            `${m.name} ${m.folder} ${m.alt}`.toLowerCase().includes(search.toLowerCase()),
          )
          .map((m) => (
            <article className="admin-content-card" key={m.id}>
              {m.mime_type.startsWith("video/") ? (
                <video src={m.url} controls />
              ) : (
                <img src={m.url} alt={m.alt || m.name} />
              )}
              <div>
                <span className="admin-eyebrow">{m.folder}</span>
                <h2>{m.name}</h2>
                <Button variant="outline" size="sm" onClick={() => setSelected(m)}>
                  Edit details
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Copy media address"
                  onClick={async () => {
                    await navigator.clipboard.writeText(m.url);
                    setStatus("Media address copied");
                  }}
                >
                  <Copy />
                </Button>
              </div>
            </article>
          ))}
      </div>
      {!assets.length && (
        <div className="admin-empty">
          <ImageIcon />
          <h2>Your media library is ready.</h2>
        </div>
      )}
      {selected && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div className="admin-modal-heading">
              <h2>Media details</h2>
              <Button variant="ghost" onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>
            {(["name", "alt", "folder"] as const).map((k) => (
              <label className="admin-field" key={k}>
                {k === "alt" ? "Alternative text" : k}
                <input
                  value={selected[k]}
                  onChange={(e) => setSelected({ ...selected, [k]: e.target.value })}
                />
              </label>
            ))}
            <Button
              variant="brand"
              onClick={async () => {
                try {
                  await saveDetails({
                    data: {
                      id: selected.id,
                      name: selected.name,
                      alt: selected.alt,
                      folder: selected.folder,
                    },
                  });
                  await refresh();
                  setSelected(null);
                } catch {
                  setStatus("Media details could not be saved.");
                }
              }}
            >
              <Save />
              Save details
            </Button>
            <MediaTools
              key={selected.id}
              id={selected.id}
              url={selected.url}
              mime={selected.mime_type}
              refresh={refresh}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function SettingsManager({ panel }: { panel: string }) {
  const { data, refresh } = useAdmin();
  const [settings, setSettings] = useState<SiteSettings>(data.settings);
  const [status, setStatus] = useState("");
  const save = useServerFn(saveSiteSettings);
  async function persist(publish: boolean) {
    try {
      await save({ data: { settings, publish } });
      await refresh();
      setStatus(publish ? "Website settings published" : "Settings draft saved");
    } catch {
      setStatus("Website settings could not be saved.");
    }
  }
  const defaultNav = [
    ["Home", "/"],
    ["About Us", "/about"],
    ["Services", "/services"],
    ["Who We Serve", "/who-we-serve"],
    ["Insights", "/insights"],
    ["Contact", "/contact"],
  ];
  function initialiseNav() {
    const main = defaultNav.map(([label, href]) => ({
      id: crypto.randomUUID(),
      label: label ?? "",
      href: href ?? "",
      parent: "",
    }));
    const servicesParent = main.find((n) => n.href === "/services")?.id;
    setSettings({
      ...settings,
      navigation: [
        ...main,
        ...(servicesParent
          ? data.services
              .filter((s) => s.is_published)
              .map((s) => ({
                id: crypto.randomUUID(),
                label: s.title,
                href: `/services/${s.slug}`,
                parent: servicesParent,
              }))
          : []),
      ],
    });
  }
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>
            {panel === "navigation"
              ? "Navigation Manager"
              : panel === "footer"
                ? "Footer Manager"
                : "Theme and Design"}
          </h1>
        </div>
        <div className="admin-row-actions">
          <Button variant="outline" onClick={() => persist(false)}>
            <Save />
            Save draft
          </Button>
          <Button variant="brand" onClick={() => persist(true)}>
            <Upload />
            Publish settings
          </Button>
        </div>
      </div>
      {status && (
        <p className="admin-notice" role="status">
          {status}
        </p>
      )}
      {panel === "navigation" ? (
        <>
          <div className="admin-section-heading">
            <h2>Menu items</h2>
            <Button
              variant="outline"
              onClick={() =>
                setSettings({
                  ...settings,
                  navigation: [
                    ...settings.navigation,
                    { id: crypto.randomUUID(), label: "New link", href: "/", parent: "" },
                  ],
                })
              }
            >
              <Plus />
              Add link
            </Button>
          </div>
          {!settings.navigation.length && (
            <Button variant="outline" onClick={initialiseNav}>
              Customise existing navigation
            </Button>
          )}
          {settings.navigation.map((item, i) => (
            <div key={item.id} className="admin-navigation-row">
              <span>{i + 1}</span>
              <label className="admin-field">
                Label
                <input
                  value={item.label}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      navigation: settings.navigation.map((n) =>
                        n.id === item.id ? { ...n, label: e.target.value } : n,
                      ),
                    })
                  }
                />
              </label>
              <label className="admin-field">
                Destination
                <input
                  value={item.href}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      navigation: settings.navigation.map((n) =>
                        n.id === item.id ? { ...n, href: e.target.value } : n,
                      ),
                    })
                  }
                />
              </label>
              <label className="admin-field">
                Parent menu
                <select
                  value={item.parent}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      navigation: settings.navigation.map((n) =>
                        n.id === item.id ? { ...n, parent: e.target.value } : n,
                      ),
                    })
                  }
                >
                  <option value="">Main navigation</option>
                  {settings.navigation
                    .filter((n) => n.id !== item.id && !n.parent)
                    .map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label}
                      </option>
                    ))}
                </select>
              </label>
              <Button
                variant="ghost"
                size="icon"
                title="Move up"
                disabled={i === 0}
                onClick={() => {
                  const nav = [...settings.navigation];
                  const prev = nav[i - 1];
                  if (prev) {
                    nav[i - 1] = item;
                    nav[i] = prev;
                    setSettings({ ...settings, navigation: nav });
                  }
                }}
              >
                <ArrowUpRight />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Remove link"
                onClick={() => {
                  if (window.confirm("Remove this menu link?"))
                    setSettings({
                      ...settings,
                      navigation: settings.navigation.filter(
                        (n) => n.id !== item.id && n.parent !== item.id,
                      ),
                    });
                }}
              >
                <Archive />
              </Button>
            </div>
          ))}
        </>
      ) : (
        <div className="admin-settings-grid">
          {panel === "theme" ? (
            <>
              <section>
                <h2>Typography</h2>
                {(["headingFont", "bodyFont"] as const).map((k) => (
                  <label className="admin-field" key={k}>
                    {k === "headingFont" ? "Heading font" : "Body font"}
                    <select
                      value={settings[k]}
                      aria-label={k === "headingFont" ? "Heading font" : "Body font"}
                      onChange={(e) => setSettings({ ...settings, [k]: e.target.value })}
                    >
                      {["Manrope", "Inter", "Georgia", "Arial"].map((f) => (
                        <option key={f}>{f}</option>
                      ))}
                    </select>
                  </label>
                ))}
                <h2>Brand colours</h2>
                <div className="admin-brand-swatches">
                  <span className="brand-swatch-blue" />
                  <span className="brand-swatch-gold" />
                  <span className="brand-swatch-navy" />
                  <span className="brand-swatch-white" />
                </div>
              </section>
              <section>
                <h2>Layout and header</h2>
                {(["contentWidth", "sectionSpacing", "logoWidth"] as const).map((k) => (
                  <label className="admin-field" key={k}>
                    {k.replace(/([A-Z])/g, " $1")}
                    <input
                      type="number"
                      value={settings[k]}
                      onChange={(e) => setSettings({ ...settings, [k]: Number(e.target.value) })}
                    />
                  </label>
                ))}
                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={settings.stickyHeader}
                    onChange={(e) => setSettings({ ...settings, stickyHeader: e.target.checked })}
                  />
                  Sticky header
                </label>
              </section>
            </>
          ) : (
            <>
              <section>
                <h2>Contact information</h2>
                {(["email", "phone", "whatsapp", "instagram", "linkedin", "x"] as const).map((k) => (
                  <label className="admin-field" key={k}>
                    {k === "x" ? "X profile address" : `${k} ${["instagram", "linkedin"].includes(k) ? "profile address" : ""}`}
                    <input
                      value={settings[k]}
                      onChange={(e) => setSettings({ ...settings, [k]: e.target.value })}
                      placeholder={["instagram", "linkedin", "x"].includes(k) ? `https://${k === "x" ? "x.com" : `${k}.com`}/your-company` : ""}
                    />
                  </label>
                ))}
              </section>
              <section>
                <h2>Footer content</h2>
                <label className="admin-field">
                  Company introduction
                  <textarea
                    value={settings.footerText}
                    onChange={(e) => setSettings({ ...settings, footerText: e.target.value })}
                  />
                </label>
                <label className="admin-field">
                  Copyright text
                  <input
                    value={settings.copyright}
                    onChange={(e) => setSettings({ ...settings, copyright: e.target.value })}
                  />
                </label>
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
}
export function Enquiries() {
  const { data } = useAdmin();
  const [selected, setSelected] = useState<(typeof data.enquiries)[number] | null>(null);
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Forms and Enquiries</h1>
          <p>{data.enquiries.length} recent enquiries</p>
        </div>
      </div>
      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Subject</th>
              <th>Service</th>
              <th>Received</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.enquiries.map((e) => (
              <tr key={e.id}>
                <td>
                  <strong>{e.full_name}</strong>
                  <p>{e.organisation}</p>
                </td>
                <td>{e.subject}</td>
                <td>{e.service_required}</td>
                <td>{new Date(e.created_at).toLocaleDateString()}</td>
                <td>
                  <Button variant="outline" size="sm" onClick={() => setSelected(e)}>
                    Read enquiry
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div className="admin-modal-heading">
              <h2>{selected.subject}</h2>
              <Button variant="ghost" onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>
            <h3>{selected.full_name}</h3>
            <p>{selected.organisation}</p>
            <p>
              <a href={`mailto:${selected.email}`}>{selected.email}</a>
            </p>
            <p>{selected.telephone}</p>
            <p>{selected.service_required}</p>
            <p className="admin-enquiry-details">{selected.details}</p>
          </div>
        </div>
      )}
    </div>
  );
}
export function Activity() {
  const { data } = useAdmin();
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <h1>Activity Logs</h1>
      </div>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Action</th>
            <th>Target</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {data.activity.map((a) => (
            <tr key={a.id}>
              <td>{a.action}</td>
              <td>{a.target}</td>
              <td>{new Date(a.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function AccessSettings() {
  const backup = useServerFn(exportCmsBackup);
  const change = useServerFn(changeAdminCode);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Access Settings</h1>
          <p>Shared administrator access</p>
        </div>
        <Button
          variant="outline"
          onClick={async () => {
            try {
              const content = await backup();
              const url = URL.createObjectURL(
                new Blob([JSON.stringify(content, null, 2)], { type: "application/json" }),
              );
              const a = document.createElement("a");
              a.href = url;
              a.download = `impact-grid-content-backup-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(url);
              setStatus("Content backup downloaded. Media files remain in cloud storage.");
            } catch {
              setStatus("The backup could not be downloaded.");
            }
          }}
        >
          <Save />
          Download content backup
        </Button>
      </div>
      <form
        className="admin-access-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const f = new FormData(form);
          if (f.get("newCode") !== f.get("confirm")) {
            setStatus("The new codes do not match.");
            return;
          }
          setBusy(true);
          try {
            await change({
              data: {
                currentCode: String(f.get("currentCode")),
                newCode: String(f.get("newCode")),
              },
            });
            form.reset();
            setStatus("Access code changed. Other administrator sessions have been signed out.");
          } catch (e) {
            setStatus(e instanceof Error ? e.message : "The access code could not be changed.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <Shield />
        {[
          ["currentCode", "Current access code"],
          ["newCode", "New access code"],
          ["confirm", "Confirm new access code"],
        ].map(([name, label]) => (
          <label className="admin-field" key={name}>
            {label}
            <input
              type="password"
              name={name}
              required
              minLength={name === "currentCode" ? 1 : 12}
              autoComplete={name === "currentCode" ? "current-password" : "new-password"}
            />
          </label>
        ))}
        <Button variant="brand" disabled={busy}>
          Change access code
        </Button>
        {status && <p role="status">{status}</p>}
      </form>
    </div>
  );
}
