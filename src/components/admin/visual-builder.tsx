import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Monitor,
  Tablet,
  Smartphone,
  Undo2,
  Redo2,
  Save,
  Upload,
  Eye,
  Plus,
  GripVertical,
  ChevronRight,
  MousePointer2,
  Copy,
  Trash2,
  ArrowUp,
  ArrowDown,
  EyeOff,
  Bookmark,
  History,
  Image as ImageIcon,
  Heading,
  Type,
  Columns2,
  Square,
  Link as LinkIcon,
  Minus,
  Video,
  Quote,
  List,
  PanelTop,
  Check,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdmin } from "./context";
import {
  saveCmsPage,
  getPageVersions,
  saveReusable,
  saveSiteSettings,
} from "@/lib/cms/admin.functions";
import {
  cloneBlock,
  emptyDocument,
  findBlock,
  makeBlock,
  moveBlock,
  parseDocument,
  removeBlock,
  updateBlock,
  type Block,
  type BlockType,
  type CmsPage,
  type ElementOverride,
  type PageDocument,
  type ElementStyles,
} from "@/lib/cms/model";
import type { CanvasElement } from "@/lib/cms/bridge";
import type { ViewportMode } from "@/lib/cms/styles";
import { schedulePage, updateReusable } from "@/lib/cms/extras.functions";
import { VersionCompare } from "./version-compare";
const palette: [BlockType, string, typeof Type][] = [
  ["heading", "Heading", Heading],
  ["paragraph", "Paragraph", Type],
  ["image", "Image", ImageIcon],
  ["video", "Video", Video],
  ["button", "Button", LinkIcon],
  ["section", "Section", Square],
  ["columns", "Two columns", Columns2],
  ["divider", "Divider", Minus],
  ["quote", "Quote", Quote],
  ["list", "List", List],
  ["accordion", "Accordion", PanelTop],
  ["gallery", "Gallery", ImageIcon],
  ["card", "Card", Square],
  ["form", "Contact form", PanelTop],
  ["spacer", "Spacer", Minus],
  ["richtext", "Rich text", Type],
  ["tabs", "Tabs", PanelTop],
  ["carousel", "Carousel", ImageIcon],
  ["breadcrumbs", "Breadcrumbs", LinkIcon],
  ["newsletter", "Newsletter", PanelTop],
  ["search", "Search", Type],
  ["statistic", "Statistic", Type],
  ["logo", "Client logo", ImageIcon],
  ["testimonial", "Testimonial", Quote],
  ["service", "Service card", Square],
  ["team", "Team card", Square],
  ["project", "Project card", Square],
  ["article", "Article card", Square],
];
export function VisualBuilder({
  initialPath,
  focus = "page",
}: {
  initialPath?: string;
  focus?: string;
}) {
  const { data, refresh } = useAdmin();
  const pages = data.pages;
  const initial = pages.find((p) => p.path === initialPath) ?? pages[0];
  const [page, setPage] = useState<CmsPage | null>(initial ?? null);
  const [doc, setDoc] = useState<PageDocument>(initial?.document ?? emptyDocument());
  const [undo, setUndo] = useState<PageDocument[]>([]);
  const [redo, setRedo] = useState<PageDocument[]>([]);
  const [selected, setSelected] = useState("");
  const [structure, setStructure] = useState<CanvasElement[]>([]);
  const [mode, setMode] = useState<ViewportMode>("desktop");
  const [tab, setTab] = useState("structure");
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState("");
  const [ready, setReady] = useState(false);
  const [versions, setVersions] = useState<Awaited<ReturnType<typeof getPageVersions>> | null>(
    null,
  );
  const [mediaOpen, setMediaOpen] = useState(false);
  const [preview, setPreview] = useState(false);
  const [compare, setCompare] = useState<PageDocument | null>(null);
  const schedule = useServerFn(schedulePage);
  const updateComponent = useServerFn(updateReusable);
  const iframe = useRef<HTMLIFrameElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 700, height: 800 });
  useEffect(() => {
    const node = canvasRef.current;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry)
        setCanvasSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [mode]);
  const save = useServerFn(saveCmsPage);
  const getVersions = useServerFn(getPageVersions);
  const reusable = useServerFn(saveReusable);
  const saveSettings = useServerFn(saveSiteSettings);
  const current = useRef(doc);
  current.current = doc;
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const send = () =>
    iframe.current?.contentWindow?.postMessage(
      {
        type: "cms:preview",
        document: current.current,
        settings: data.settings,
        previewOnly: preview,
      },
      window.location.origin,
    );
  useEffect(() => {
    const receive = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== iframe.current?.contentWindow) return;
      if (e.data?.type === "cms:ready") {
        setReady(true);
        send();
      }
      if (e.data?.type === "cms:select") setSelected(String(e.data.id));
      if (e.data?.type === "cms:captured" && e.data.block) {
        const blocks = parseDocument({ ...emptyDocument(), blocks: [e.data.block] }).blocks;
        const captured = blocks[0];
        if (captured) {
          change({ ...current.current, blocks: [...current.current.blocks, captured] });
          setSelected(captured.id);
        }
      }
      if (e.data?.type === "cms:move") {
        const id = String(e.data.id);
        const parent = String(e.data.parent);
        if (findBlock(current.current.blocks, id) && findBlock(current.current.blocks, parent))
          change({ ...current.current, blocks: moveBlock(current.current.blocks, id, parent) });
        else if (id.startsWith("page-") && parent.startsWith("page-"))
          change({
            ...current.current,
            placements: { ...current.current.placements, [id]: { parent, before: "" } },
          });
      }
      if (e.data?.type === "cms:structure") setStructure(e.data.items as CanvasElement[]);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [data.settings]);
  useEffect(() => {
    if (ready) send();
  }, [doc, ready, data.settings, preview]);
  useEffect(() => {
    const before = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", before);
    return () => window.removeEventListener("beforeunload", before);
  }, [dirty]);
  function change(next: PageDocument) {
    setUndo((v) => [...v.slice(-49), doc]);
    setRedo([]);
    setDoc(next);
    setDirty(true);
    setStatus("Unsaved changes");
  }
  function choose(p: CmsPage) {
    if (dirty && !window.confirm("Discard unsaved changes?")) return;
    setPage(p);
    setDoc(p.document);
    setUndo([]);
    setRedo([]);
    setSelected("");
    setStructure([]);
    setDirty(false);
    setReady(false);
    setStatus("");
  }
  const block = findBlock(doc.blocks, selected);
  const native = structure.find((e) => e.id === selected);
  const patch = block ?? doc.overrides[selected] ?? {};
  const nativeValue = doc.overrides[selected] ?? {};
  function update(values: ElementOverride) {
    if (block) {
      change({
        ...doc,
        blocks: updateBlock(doc.blocks, selected, {
          ...(values.text !== undefined ? { text: values.text } : {}),
          ...(values.src !== undefined ? { src: values.src } : {}),
          ...(values.href !== undefined ? { href: values.href } : {}),
          ...(values.alt !== undefined ? { alt: values.alt } : {}),
          ...(values.hidden !== undefined ? { hidden: values.hidden } : {}),
          ...(values.styles !== undefined ? { styles: values.styles } : {}),
        }),
      });
    } else
      change({
        ...doc,
        overrides: { ...doc.overrides, [selected]: { ...nativeValue, ...values } },
      });
  }
  function style(values: Partial<ElementStyles>) {
    update({ styles: { ...patch.styles, [mode]: { ...patch.styles?.[mode], ...values } } });
  }
  function add(type: BlockType) {
    const next = makeBlock(type);
    if (block && ["section", "columns", "gallery", "card"].includes(block.type))
      change({
        ...doc,
        blocks: updateBlock(doc.blocks, block.id, { children: [...block.children, next] }),
      });
    else change({ ...doc, blocks: [...doc.blocks, next], order: [...sectionIds, next.id] });
    setSelected(next.id);
  }
  const nativeSections = structure.filter(
    (e) =>
      e.section &&
      !e.block &&
      (focus === "page" ? e.id.startsWith("page-") : e.id.startsWith(focus + "-")),
  );
  const allSections = [
    ...nativeSections.map((e) => ({ id: e.id, label: e.label })),
    ...doc.blocks.map((b) => ({ id: b.id, label: b.text || b.type })),
  ];
  const sectionIds = [...allSections]
    .sort((a, b) => {
      const ai = doc.order.indexOf(a.id),
        bi = doc.order.indexOf(b.id);
      return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
    })
    .map((e) => e.id);
  async function persist(publish: boolean) {
    if (!page) return;
    setBusy(true);
    setStatus("");
    try {
      const result = await save({
        data: {
          id: page.id,
          path: page.path,
          title: page.title,
          description: page.description,
          native: page.native,
          document: doc,
          publish,
        },
      });
      const headerPatches = Object.fromEntries(
        Object.entries(doc.overrides).filter(([k]) => k.startsWith("header-")),
      );
      const footerPatches = Object.fromEntries(
        Object.entries(doc.overrides).filter(([k]) => k.startsWith("footer-")),
      );
      if (Object.keys(headerPatches).length || Object.keys(footerPatches).length)
        await saveSettings({
          data: {
            settings: {
              ...data.settings,
              headerPatches: { ...data.settings.headerPatches, ...headerPatches },
              footerPatches: { ...data.settings.footerPatches, ...footerPatches },
            },
            publish,
          },
        });
      setPage({ ...page, id: result.id, document: doc, published: publish || page.published });
      setDirty(false);
      setStatus(publish ? "Published successfully" : "Draft saved");
      await refresh();
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "The page could not be saved.");
    } finally {
      setBusy(false);
    }
  }
  function move(direction: number) {
    const i = sectionIds.indexOf(selected);
    if (i < 0 || i + direction < 0 || i + direction >= sectionIds.length) return;
    change({ ...doc, order: arrayMove(sectionIds, i, i + direction) });
  }
  function duplicate() {
    if (block) {
      const copy = cloneBlock(block);
      change({ ...doc, blocks: [...doc.blocks, copy], order: [...sectionIds, copy.id] });
      setSelected(copy.id);
    } else if (native) {
      iframe.current?.contentWindow?.postMessage(
        { type: "cms:capture", id: selected },
        window.location.origin,
      );
    }
  }
  if (!page)
    return (
      <div className="admin-page">
        <h1>No pages yet</h1>
      </div>
    );
  return (
    <div className="builder">
      <div className="builder-toolbar">
        <div className="builder-page-picker">
          <MousePointer2 size={16} />
          <select
            aria-label="Page to edit"
            value={page.id}
            onChange={(e) => {
              const p = pages.find((p) => p.id === e.target.value);
              if (p) choose(p);
            }}
          >
            {pages.map((p) => (
              <option value={p.id} key={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <span className="builder-draft-badge">{dirty ? "Unsaved" : "Draft"}</span>
        </div>
        <div className="builder-device-group">
          {(
            [
              ["desktop", Monitor],
              ["tablet", Tablet],
              ["mobile", Smartphone],
            ] as const
          ).map(([m, Icon]) => (
            <Button
              key={m}
              variant="ghost"
              size="icon"
              title={`${m} preview`}
              aria-pressed={mode === m}
              className={mode === m ? "selected" : ""}
              onClick={() => setMode(m)}
            >
              <Icon />
            </Button>
          ))}
        </div>
        <div className="builder-save-group">
          <Button
            variant="ghost"
            size="icon"
            title="Undo"
            disabled={!undo.length}
            onClick={() => {
              const prev = undo.at(-1);
              if (prev) {
                setRedo((r) => [doc, ...r]);
                setUndo((u) => u.slice(0, -1));
                setDoc(prev);
                setDirty(true);
              }
            }}
          >
            <Undo2 />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title="Redo"
            disabled={!redo.length}
            onClick={() => {
              const next = redo[0];
              if (next) {
                setUndo((u) => [...u, doc]);
                setRedo((r) => r.slice(1));
                setDoc(next);
                setDirty(true);
              }
            }}
          >
            <Redo2 />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title="Version history"
            onClick={async () => {
              try {
                setVersions(await getVersions({ data: { id: page.id } }));
              } catch {
                setStatus("Versions could not be loaded.");
              }
            }}
          >
            <History />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setPreview(!preview)}>
            <Eye />
            {preview ? "Edit" : "Preview"}
          </Button>
          <Button variant="outline" size="sm" disabled={busy} onClick={() => persist(false)}>
            <Save />
            Save draft
          </Button>
          <Button variant="brand" size="sm" disabled={busy} onClick={() => persist(true)}>
            <Upload />
            Publish
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title="Schedule publishing"
            disabled={busy}
            onClick={async () => {
              const date = window.prompt("Publication date and time, for example 2026-12-10T09:00");
              if (!date) return;
              const parsed = new Date(date);
              if (!Number.isFinite(parsed.getTime())) {
                setStatus("Enter a valid date and time.");
                return;
              }
              try {
                await persist(false);
                await schedule({ data: { id: page.id, date: parsed.toISOString() } });
                setStatus("Publication scheduled");
              } catch (e) {
                setStatus(e instanceof Error ? e.message : "Publication could not be scheduled.");
              }
            }}
          >
            <History />
          </Button>
        </div>
      </div>
      <div className={`builder-body ${preview ? "builder-preview-only" : ""}`}>
        <aside className="builder-left">
          <div className="builder-panel-tabs">
            <Button
              variant="ghost"
              className={tab === "structure" ? "selected" : ""}
              onClick={() => setTab("structure")}
            >
              Structure
            </Button>
            <Button
              variant="ghost"
              className={tab === "add" ? "selected" : ""}
              onClick={() => setTab("add")}
            >
              <Plus />
              Add
            </Button>
          </div>
          {tab === "add" ? (
            <>
              <h3>ELEMENT LIBRARY</h3>
              <div className="builder-element-grid">
                {palette.map(([type, label, Icon]) => (
                  <Button key={type} variant="outline" onClick={() => add(type)}>
                    <Icon />
                    <span>{label}</span>
                  </Button>
                ))}
              </div>
              {data.components.length > 0 && (
                <>
                  <h3>REUSABLE COMPONENTS</h3>
                  {data.components.map((c) => (
                    <Button
                      className="builder-reusable"
                      key={c.id}
                      variant="ghost"
                      onClick={() => {
                        const blocks = parseDocument(c.document).blocks.map((b) => ({
                          ...cloneBlock(b),
                          componentId: c.id,
                        }));
                        change({ ...doc, blocks: [...doc.blocks, ...blocks] });
                      }}
                    >
                      <Bookmark />
                      {c.name}
                    </Button>
                  ))}
                </>
              )}
            </>
          ) : (
            <>
              <div className="builder-tree-title">
                <span>PAGE STRUCTURE</span>
                <span>{allSections.length}</span>
              </div>
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={({ active, over }) => {
                  if (over && active.id !== over.id)
                    change({
                      ...doc,
                      order: arrayMove(
                        sectionIds,
                        sectionIds.indexOf(String(active.id)),
                        sectionIds.indexOf(String(over.id)),
                      ),
                    });
                }}
              >
                <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
                  {sectionIds.map((id) => (
                    <SortableSection
                      key={id}
                      id={id}
                      selected={selected === id}
                      label={allSections.find((e) => e.id === id)?.label ?? id}
                      onClick={() => setSelected(id)}
                    >
                      <div className="builder-tree-children">
                        {structure
                          .filter((e) => e.parent === id && !e.block)
                          .slice(0, 25)
                          .map((e) => (
                            <Button
                              key={e.id}
                              variant="ghost"
                              className={selected === e.id ? "selected" : ""}
                              onClick={() => setSelected(e.id)}
                            >
                              <ChevronRight size={10} />
                              {e.label}
                            </Button>
                          ))}
                        {renderBlockTree(
                          findBlock(doc.blocks, id)?.children ?? [],
                          selected,
                          setSelected,
                        )}
                      </div>
                    </SortableSection>
                  ))}
                </SortableContext>
              </DndContext>
              <Button
                variant="outline"
                className="builder-add-section"
                onClick={() => add("section")}
              >
                <Plus />
                Add section
              </Button>
            </>
          )}
        </aside>
        <div className="builder-canvas-wrap">
          <div className="builder-canvas-label">
            <span>{page.path}</span>
            <span>{mode === "desktop" ? "Desktop" : mode === "tablet" ? "768 px" : "390 px"}</span>
          </div>
          <div ref={canvasRef} className={`builder-canvas builder-canvas-${mode}`}>
            <iframe
              key={page.path}
              ref={iframe}
              src={`${page.path}?cms-editor=1`}
              title="Live website editing canvas"
              style={
                mode === "desktop"
                  ? {
                      width: 1280,
                      height: canvasSize.height / Math.min(1, canvasSize.width / 1280),
                      transform: `scale(${Math.min(1, canvasSize.width / 1280)})`,
                      transformOrigin: "top left",
                    }
                  : {}
              }
            />
          </div>
        </div>
        <aside className="builder-right">
          <div className="builder-properties-title">
            <h3>Properties</h3>
            {selected && <span>{block?.type ?? native?.tag}</span>}
          </div>
          {!selected ? (
            <div className="builder-empty-selection">
              <MousePointer2 />
              <p>No element selected</p>
            </div>
          ) : (
            <>
              <div className="builder-selected-name">
                {block?.text || native?.label || "Selected element"}
              </div>
              <div className="builder-element-actions">
                {!block && <Button variant="ghost" size="icon" title="Reset element" onClick={() => { const overrides = { ...doc.overrides }; delete overrides[selected]; change({ ...doc, overrides }); }}><RotateCcw /></Button>}
                <Button variant="ghost" size="icon" title="Duplicate" onClick={duplicate}>
                  <Copy />
                </Button>
                <Button variant="ghost" size="icon" title="Move up" onClick={() => move(-1)}>
                  <ArrowUp />
                </Button>
                <Button variant="ghost" size="icon" title="Move down" onClick={() => move(1)}>
                  <ArrowDown />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Hide or show"
                  onClick={() => update({ hidden: !patch.hidden })}
                >
                  {patch.hidden ? <Eye /> : <EyeOff />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Delete"
                  onClick={() => {
                    if (!window.confirm("Delete this element? Saved versions remain available."))
                      return;
                    if (block)
                      change({
                        ...doc,
                        blocks: removeBlock(doc.blocks, selected),
                        order: doc.order.filter((x) => x !== selected),
                      });
                    else update({ hidden: true });
                    setSelected("");
                  }}
                >
                  <Trash2 />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Save reusable component"
                  onClick={async () => {
                    if (!block) {
                      setStatus(
                        "Duplicate this native element first to save it as a reusable component.",
                      );
                      return;
                    }
                    const name = window.prompt("Component name", block.text || block.type);
                    if (!name) return;
                    try {
                      await reusable({
                        data: { name, document: { ...emptyDocument(), blocks: [block] } },
                      });
                      await refresh();
                      setStatus("Reusable component saved");
                    } catch {
                      setStatus("The component could not be saved.");
                    }
                  }}
                >
                  <Bookmark />
                </Button>
              </div>
              {(block || native?.text) && (
                <label className="admin-field">
                  Text
                  <textarea
                    aria-label="Element text"
                    rows={4}
                    value={block?.text ?? nativeValue.text ?? native?.text ?? ""}
                    onChange={(e) => update({ text: e.target.value })}
                  />
                </label>
              )}
              {(block?.type === "image" ||
                block?.type === "video" ||
                native?.tag === "img" ||
                native?.tag === "video") && (
                <>
                  <label className="admin-field">
                    Media address
                    <input
                      aria-label="Media address"
                      value={block?.src ?? nativeValue.src ?? native?.src ?? ""}
                      onChange={(e) => update({ src: e.target.value })}
                    />
                  </label>
                  <Button variant="outline" size="sm" onClick={() => setMediaOpen(true)}>
                    <ImageIcon />
                    Choose from library
                  </Button>
                  <label className="admin-field">
                    Alternative text
                    <input
                      value={block?.alt ?? nativeValue.alt ?? native?.alt ?? ""}
                      onChange={(e) => update({ alt: e.target.value })}
                    />
                  </label>
                </>
              )}
              {(block?.type === "button" || native?.tag === "a") && (
                <label className="admin-field">
                  Link destination
                  <input
                    value={block?.href ?? nativeValue.href ?? native?.href ?? ""}
                    onChange={(e) => update({ href: e.target.value })}
                  />
                </label>
              )}
              <h4 className="builder-control-heading">
                DESIGN <span>{mode}</span>
              </h4>
              {block?.componentId && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    if (!block.componentId) return;
                    const all = window.confirm(
                      "Update all linked draft instances? Cancel updates the library template only.",
                    );
                    try {
                      await updateComponent({
                        data: {
                          id: block.componentId,
                          document: { ...emptyDocument(), blocks: [block] },
                          all,
                        },
                      });
                      await refresh();
                      setStatus(
                        "Reusable component updated. Linked pages remain drafts until published.",
                      );
                    } catch {
                      setStatus("The reusable component could not be updated.");
                    }
                  }}
                >
                  <Bookmark />
                  Update linked component
                </Button>
              )}
              <label className="admin-field">
                Responsive visibility
                <select
                  value={patch.styles?.[mode]?.display ?? "block"}
                  onChange={(e) => style({ display: e.target.value as ElementStyles["display"] })}
                >
                  <option value="block">Visible</option>
                  <option value="none">Hidden</option>
                  <option value="flex">Flex layout</option>
                  <option value="grid">Grid layout</option>
                </select>
              </label>
              <div className="builder-field-grid">
                <label className="admin-field">
                  Font
                  <select
                    value={patch.styles?.[mode]?.fontFamily ?? "inherit"}
                    onChange={(e) =>
                      style({ fontFamily: e.target.value as ElementStyles["fontFamily"] })
                    }
                  >
                    {["inherit", "Manrope", "Inter", "Georgia", "Arial"].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
                <label className="admin-field">
                  Weight
                  <select
                    value={patch.styles?.[mode]?.fontWeight ?? "400"}
                    onChange={(e) =>
                      style({ fontWeight: e.target.value as ElementStyles["fontWeight"] })
                    }
                  >
                    {["400", "500", "600", "700", "800"].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
              </div>
              {(
                [
                  "fontSize",
                  "padding",
                  "margin",
                  "gap",
                  "height",
                  "width",
                  "borderRadius",
                  "borderWidth",
                  "columns",
                ] as const
              ).map((k) => (
                <label className="admin-field builder-numeric" key={k}>
                  <span>
                    {k.replace(/([A-Z])/g, " $1")}
                    {k === "width" ? " (%)" : ""}
                  </span>
                  <input
                    aria-label={k}
                    type="number"
                    min={k === "columns" ? 1 : 0}
                    max={k === "columns" ? 6 : k === "width" ? 100 : 1600}
                    value={patch.styles?.[mode]?.[k] ?? ""}
                    onChange={(e) => {
                      if (e.target.value !== "") style({ [k]: Number(e.target.value) });
                    }}
                  />
                </label>
              ))}
              <label className="admin-field">
                Alignment
                <select
                  value={patch.styles?.[mode]?.textAlign ?? "left"}
                  onChange={(e) =>
                    style({ textAlign: e.target.value as ElementStyles["textAlign"] })
                  }
                >
                  {["left", "center", "right"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label className="admin-field">
                Text colour
                <select
                  value={patch.styles?.[mode]?.color ?? "foreground"}
                  onChange={(e) => style({ color: e.target.value as ElementStyles["color"] })}
                >
                  {["foreground", "primary", "accent", "ink", "muted-foreground"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label className="admin-field">
                Background
                <select
                  value={patch.styles?.[mode]?.background ?? "transparent"}
                  onChange={(e) =>
                    style({ background: e.target.value as ElementStyles["background"] })
                  }
                >
                  {["transparent", "background", "primary", "accent", "paper", "card"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label className="admin-field">
                Image fit
                <select
                  value={patch.styles?.[mode]?.objectFit ?? "cover"}
                  onChange={(e) =>
                    style({ objectFit: e.target.value as ElementStyles["objectFit"] })
                  }
                >
                  <option>cover</option>
                  <option>contain</option>
                </select>
              </label>
            </>
          )}
        </aside>
      </div>
      <div className="builder-status" role="status">
        {status || "All changes saved"}
        {ready && (
          <span>
            <Check size={12} /> Live website connected
          </span>
        )}
      </div>
      {versions && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div className="admin-modal-heading">
              <h2>Version history</h2>
              <Button variant="ghost" onClick={() => setVersions(null)}>
                Close
              </Button>
            </div>
            {!versions.length && <p>No saved versions yet.</p>}
            {versions.map((v) => (
              <div key={v.id} className="admin-version-row">
                <div>
                  <strong>{v.action}</strong>
                  <p>{new Date(v.created_at).toLocaleString()}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    change(v.document);
                    setPage((p) => (p ? { ...p, title: v.title, description: v.description } : p));
                    setVersions(null);
                    setStatus("Version restored to the editor. Save or publish to apply it.");
                  }}
                >
                  Restore
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setCompare(v.document)}>
                  Compare
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
      {compare && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal admin-modal-wide">
            <Button variant="ghost" onClick={() => setCompare(null)}>
              Close comparison
            </Button>
            <VersionCompare current={doc} previous={compare} />
          </div>
        </div>
      )}
      {mediaOpen && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div className="admin-modal-heading">
              <h2>Choose media</h2>
              <Button variant="ghost" onClick={() => setMediaOpen(false)}>
                Close
              </Button>
            </div>
            <div className="admin-media-picker">
              {data.media.map((m) => (
                <Button
                  key={m.id}
                  variant="outline"
                  onClick={() => {
                    update({ src: m.url, alt: m.alt });
                    setMediaOpen(false);
                  }}
                >
                  {m.mime_type.startsWith("image/") ? (
                    <img src={m.url} alt={m.alt || m.name} />
                  ) : (
                    <Video />
                  )}
                  <span>{m.name}</span>
                </Button>
              ))}
            </div>
            {!data.media.length && (
              <p>Your media library is empty. Upload a file in Media Library.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
function SortableSection({
  id,
  label,
  selected,
  onClick,
  children,
}: {
  id: string;
  label: string;
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`builder-tree-section ${isDragging ? "dragging" : ""}`}
    >
      <div className={`builder-tree-row ${selected ? "selected" : ""}`}>
        <Button variant="ghost" size="icon" title="Drag section" {...attributes} {...listeners}>
          <GripVertical size={12} />
        </Button>
        <Button variant="ghost" onClick={onClick}>
          <Square size={12} />
          <span>{label}</span>
        </Button>
      </div>
      {children}
    </div>
  );
}
function renderBlockTree(
  blocks: Block[],
  selected: string,
  select: (id: string) => void,
): React.ReactNode {
  return blocks.map((b) => (
    <div key={b.id}>
      <Button
        variant="ghost"
        className={selected === b.id ? "selected" : ""}
        onClick={() => select(b.id)}
      >
        <ChevronRight size={10} />
        {b.text || b.type}
      </Button>
      {b.children.length > 0 && (
        <div className="builder-tree-nested">{renderBlockTree(b.children, selected, select)}</div>
      )}
    </div>
  ));
}
