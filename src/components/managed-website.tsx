import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "@tanstack/react-router";
import { CmsBlock } from "./cms-renderer";
import { annotate, applyOverrides, applyOrder } from "@/lib/cms/bridge";
import {
  emptyDocument,
  parseDocument,
  settingsSchema,
  type PageDocument,
  type SiteSettings,
} from "@/lib/cms/model";
import type { ViewportMode } from "@/lib/cms/styles";
import { captureElement } from "@/lib/cms/snapshot";
import { useSiteMotion } from "@/hooks/use-site-motion";
import { FloatingObjects } from "./floating-objects";
const SettingsContext = createContext<SiteSettings>(settingsSchema.parse({}));
export const useSiteSettings = () => useContext(SettingsContext);
export function WebsiteSettings({
  settings,
  children,
}: {
  settings: SiteSettings;
  children: ReactNode;
}) {
  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}
export function ManagedMain({
  document,
  settings,
  children,
}: {
  document?: PageDocument;
  settings: SiteSettings;
  children: ReactNode;
}) {
  const { pathname } = useLocation();
  const root = useRef<HTMLElement>(null);
  const [draft, setDraft] = useState<PageDocument | null>(null);
  const [previewSettings, setPreviewSettings] = useState<SiteSettings | null>(null);
  const [mode, setMode] = useState<ViewportMode>("desktop");
  const [editing, setEditing] = useState(false);
  const [pageReady, setPageReady] = useState(false);
  useSiteMotion(root, pageReady, editing);
  const doc = draft ?? document ?? emptyDocument();
  const theme = previewSettings ?? settings;
  useEffect(() => {
    const update = () =>
      setMode(
        window.innerWidth <= 640 ? "mobile" : window.innerWidth <= 1024 ? "tablet" : "desktop",
      );
    update();
    window.addEventListener("resize", update);
    const isEditor =
      new URLSearchParams(window.location.search).get("cms-editor") === "1" &&
      window.parent !== window;
    setEditing(isEditor);
    const ready = () => setPageReady(true);
    if (root.current?.getAttribute("data-cms-hydrated") === "true") ready();
    window.addEventListener("cms:page-ready", ready);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("cms:page-ready", ready);
    };
  }, []);
  useEffect(() => {
    const el = root.current;
    if (!el || !pageReady) return;
    let frame = 0;
    const apply = () => {
      annotate(el);
      applyOverrides(el, doc.overrides, mode);
      applyOrder(el, doc);
      const header = window.document.querySelector<HTMLElement>(".site-header");
      const footer = window.document.querySelector<HTMLElement>(".site-footer");
      if (header) {
        annotate(header, "header");
        applyOverrides(
          header,
          {
            ...theme.headerPatches,
            ...Object.fromEntries(
              Object.entries(doc.overrides).filter(([key]) => key.startsWith("header-")),
            ),
          },
          mode,
        );
      }
      if (footer) {
        annotate(footer, "footer");
        applyOverrides(
          footer,
          {
            ...theme.footerPatches,
            ...Object.fromEntries(
              Object.entries(doc.overrides).filter(([key]) => key.startsWith("footer-")),
            ),
          },
          mode,
        );
      }
      if (editing)
        el.querySelectorAll<HTMLElement>("[data-cms-id]").forEach((node) => {
          node.draggable = true;
        });
      if (editing)
        window.parent.postMessage(
          {
            type: "cms:structure",
            items: [
              ...annotate(el),
              ...(header ? annotate(header, "header") : []),
              ...(footer ? annotate(footer, "footer") : []),
            ],
          },
          window.location.origin,
        );
    };
    apply();
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(apply);
    });
    observer.observe(el, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [doc, mode, editing, theme, pageReady]);
  useEffect(() => {
    if (!editing || !pageReady) return;
    const el = root.current;
    if (!el) return;
    const pause = window.document.querySelector<HTMLButtonElement>(
      '[aria-label="Pause slideshow"]',
    );
    pause?.click();
    let previewOnly = false;
    const receive = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      if (e.data?.type === "cms:preview") {
        previewOnly = e.data.previewOnly === true;
        setDraft(parseDocument(e.data.document));
        if (e.data.settings) setPreviewSettings(settingsSchema.parse(e.data.settings));
      }
      if (e.data?.type === "cms:capture") {
        const node = el.querySelector(`[data-cms-id="${CSS.escape(String(e.data.id))}"]`);
        if (node)
          window.parent.postMessage(
            { type: "cms:captured", block: captureElement(node) },
            window.location.origin,
          );
      }
    };
    const click = (e: MouseEvent) => {
      if (previewOnly) return;
      const target =
        e.target instanceof Element ? e.target.closest<HTMLElement>("[data-cms-id]") : null;
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      window.document
        .querySelectorAll("[data-cms-selected]")
        .forEach((n) => n.removeAttribute("data-cms-selected"));
      target.setAttribute("data-cms-selected", "true");
      window.parent.postMessage(
        { type: "cms:select", id: target.getAttribute("data-cms-id") },
        window.location.origin,
      );
    };
    let dragged = "";
    const dragStart = (e: DragEvent) => {
      if (previewOnly) return;
      const node =
        e.target instanceof Element ? e.target.closest<HTMLElement>("[data-cms-id]") : null;
      dragged = node?.getAttribute("data-cms-id") ?? "";
      if (dragged && e.dataTransfer) {
        e.dataTransfer.setData("text/plain", dragged);
        e.dataTransfer.effectAllowed = "move";
        e.stopPropagation();
      }
    };
    const dragOver = (e: DragEvent) => {
      if (dragged) {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
      }
    };
    const drop = (e: DragEvent) => {
      if (!dragged) return;
      e.preventDefault();
      e.stopPropagation();
      const node =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>("section[data-cms-id], [data-cms-block][data-cms-id]")
          : null;
      const parent = node?.getAttribute("data-cms-id");
      if (
        parent &&
        parent !== dragged &&
        !window.document.querySelector(`[data-cms-id="${CSS.escape(dragged)}"]`)?.contains(node)
      )
        window.parent.postMessage(
          { type: "cms:move", id: dragged, parent },
          window.location.origin,
        );
      dragged = "";
    };
    window.addEventListener("message", receive);
    window.document.addEventListener("click", click, true);
    el.addEventListener("dragstart", dragStart);
    el.addEventListener("dragover", dragOver);
    el.addEventListener("drop", drop);
    window.parent.postMessage({ type: "cms:ready" }, window.location.origin);
    return () => {
      window.removeEventListener("message", receive);
      window.document.removeEventListener("click", click, true);
      el.removeEventListener("dragstart", dragStart);
      el.removeEventListener("dragover", dragOver);
      el.removeEventListener("drop", drop);
    };
  }, [editing, pathname, pageReady]);
  useEffect(() => {
    const style = window.document.documentElement.style;
    style.setProperty("--font-display", `"${theme.headingFont}", sans-serif`);
    style.setProperty("--font-sans", `"${theme.bodyFont}", sans-serif`);
    style.setProperty("--cms-content-width", `${theme.contentWidth}px`);
    if (theme.sectionSpacing !== 100)
      style.setProperty("--cms-section-spacing", `${theme.sectionSpacing}px`);
    style.setProperty("--cms-logo-width", `${theme.logoWidth}px`);
    return () => {
      [
        "--font-display",
        "--font-sans",
        "--cms-content-width",
        "--cms-section-spacing",
        "--cms-logo-width",
      ].forEach((p) => style.removeProperty(p));
    };
  }, [theme]);
  return (
    <>
    <main ref={root} className={`site-main${editing ? " cms-editing" : ""}`}>
      {children}
      {doc.blocks.map((b) => (
        <CmsBlock key={b.id} block={b} mode={mode} />
      ))}
    </main>
    <FloatingObjects root={root} ready={pageReady} editing={editing} />
    </>
  );
}
