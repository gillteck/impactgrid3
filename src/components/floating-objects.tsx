import { useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { clearOfContent, floatingMotion, floatingPolicy, floatingRecipes, pointerOffset, type FloatingKind, type FloatingRole } from "@/lib/floating-objects";

type Region = { element: HTMLElement; role: FloatingRole; key: string };
type Particle = { node: HTMLElement; region: Region; index: number; size: number; x: number; y: number; offsetX: number; offsetY: number; vx: number; vy: number; visible: boolean; anchor: { x: number; fraction: number } | null };

/** An isolated, non-intercepting portal never becomes part of editable page content. */
export function FloatingObjects({ root, ready, editing }: { root: RefObject<HTMLElement | null>; ready: boolean; editing: boolean }) {
  const [regions, setRegions] = useState<Region[]>([]);
  const nodes = useRef(new Map<string, HTMLElement>());
  useEffect(() => {
    const main = root.current;
    if (!main || !ready || editing || new URLSearchParams(location.search).has("cms-editor")) {
      setRegions([]);
      return;
    }
    const collect = () => {
      const next: Region[] = [];
      Array.from(main.children).forEach((child, index) => {
        if (!(child instanceof HTMLElement) || child.hidden) return;
        const hero = child.matches(".hero, .about-hero, .svc-hero, .page-top");
        const process = !!child.querySelector(".corporate-approach, .svc-steps");
        const cta = child.matches(".cta-band");
        const hasContent = !!child.querySelector(".page-cover, .article-grid, .corporate-service-row");
        const eligible = child.matches("section") || hasContent;
        if (!hero && !process && !cta && (!eligible || index % 2 !== 0)) return;
        next.push({ element: child, role: hero ? "hero" : process ? "process" : cta ? "cta" : "editorial", key: `region-${index}` });
      });
      setRegions(previous => previous.length === next.length && previous.every((r, i) => r.element === next[i]?.element && r.role === next[i]?.role) ? previous : next);
    };
    collect();
    const observer = new MutationObserver(collect);
    observer.observe(main, { childList: true });
    return () => observer.disconnect();
  }, [root, ready, editing]);

  useEffect(() => {
    if (!regions.length) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    let policy = floatingPolicy(innerWidth, reduced.matches, fine.matches);
    const particles: Particle[] = [];
    for (const region of regions) floatingRecipes[region.role].forEach((kind, index) => {
      const node = nodes.current.get(`${region.key}-${index}`);
      if (!node) return;
      const size = region.role === "hero" ? (kind === "sphere" ? 60 : kind === "card" ? 68 : 38) : kind === "card" ? 64 : 26;
      node.style.setProperty("--float-size", `${size}px`);
      node.style.setProperty("--float-duration", `${7 + index * 1.7 + particles.length % 4}s`);
      node.style.setProperty("--float-delay", `${-index * 2.3}s`);
      node.style.setProperty("--float-turn", `${index % 2 ? -9 : 8}deg`);
      particles.push({ node, region, index, size, x: 0, y: 0, offsetX: 0, offsetY: 0, vx: 0, vy: 0, visible: false, anchor: null });
    });
    let frame = 0;
    let disposed = false;
    let dirty = true;
    let lastTime = 0;
    let mouse = { x: -1000, y: -1000 };
    let ctaNear: HTMLElement | null = null;
    const layout = () => {
      policy = floatingPolicy(innerWidth, reduced.matches, fine.matches);
      const placed: { x: number; y: number; radius: number }[] = [];
      const header = document.querySelector(".site-header")?.getBoundingClientRect();
      for (const region of regions) {
        const rect = region.element.getBoundingClientRect();
        const obstacles = Array.from(region.element.querySelectorAll("h1,h2,h3,p,a,button,input,select,textarea,label,.eyebrow,.hero-bottom,.expertise-card,.audience-card,.pillar-card,.article-card,.image-statement,.step-num")).map(el => el.getBoundingClientRect());
        const light = !region.element.matches(".hero, .about-hero, .svc-hero, .page-top, .cta-band, .philosophy-section");
        for (const particle of particles.filter(p => p.region === region)) {
          const { node, index } = particle;
          const compact = innerWidth <= 1024;
          const size = compact ? Math.min(particle.size, innerWidth <= 640 ? 22 : 32) : particle.size;
          node.style.setProperty("--float-size", `${size}px`);
          node.classList.toggle("floating-on-paper", light);
          node.classList.toggle("floating-static", !policy.continuous);
          const pad = size / 2 + (policy.continuous ? compact ? 10 : floatingMotion.clearance : 5);
          let found = false;
          if (index < policy.limit && rect.height > 60) {
            // Prefer negative space; skip the object entirely if its movement envelope is unsafe.
            for (let attempt = 0; attempt < (particle.anchor ? 1 : 10); attempt++) {
              const hero = region.role === "hero" && !compact;
              const process = region.role === "process" && !compact;
              const x = particle.anchor?.x ?? (process ? rect.left + rect.width * (0.14 + index * 0.24) : hero ? innerWidth * (0.77 + ((index * 3 + attempt) % 5) * 0.043) : compact && attempt > 3 ? innerWidth * (0.2 + (attempt % 3) * 0.3) : index % 2 ? innerWidth - size / 2 - 12 : size / 2 + 12);
              const fraction = particle.anchor?.fraction ?? (process ? 0.98 - attempt * 0.06 : hero ? 0.23 + ((index * 2 + attempt) % 7) * 0.095 : 0.09 + ((index * 3 + attempt) % 9) * 0.1);
              const drift = policy.continuous ? Math.max(-12, Math.min(12, -rect.top * (0.012 + index * 0.004))) : 0;
              const y = rect.top + rect.height * fraction + drift;
              const safeHeader = !header || y - pad > header.bottom || y + pad < header.top;
              const collision = placed.some(p => Math.hypot(x - p.x, y - p.y) < pad + p.radius);
              if (y - size / 2 < rect.top || y + size / 2 > rect.bottom || collision || !clearOfContent(x, y, pad, obstacles)) continue;
              particle.anchor = { x, fraction };
              particle.x = x; particle.y = y;
              found = safeHeader && y + size / 2 > 0 && y - size / 2 < innerHeight;
              placed.push({ x, y, radius: pad });
              break;
            }
          }
          particle.visible = found;
          node.classList.toggle("is-visible", found);
          node.style.setProperty("--float-play", found && !document.hidden ? "running" : "paused");
        }
      }
    };
    const update = (time: number) => {
      frame = 0;
      if (document.hidden) return;
      if (dirty) { layout(); dirty = false; }
      const dt = Math.min((time - lastTime) / 1000 || 1 / 60, 0.032);
      lastTime = time;
      let moving = false;
      for (const p of particles) {
        if (!p.visible) continue;
        const target = policy.interactive ? pointerOffset(p.x - mouse.x, p.y - mouse.y, p.index % 3 === 1 && p.region.role !== "cta") : { x: 0, y: 0 };
        // CTA proximity repels the cluster without intercepting its buttons.
        if (policy.interactive && ctaNear === p.region.element) {
          target.x = (p.x < innerWidth / 2 ? -1 : 1) * 14;
          target.y = p.index % 2 ? -8 : 8;
        }
        if (!policy.interactive) { p.offsetX = 0; p.offsetY = 0; p.vx = 0; p.vy = 0; }
        else {
          p.vx += ((target.x - p.offsetX) * floatingMotion.stiffness - p.vx * floatingMotion.damping) * dt;
          p.vy += ((target.y - p.offsetY) * floatingMotion.stiffness - p.vy * floatingMotion.damping) * dt;
          p.offsetX = Math.max(-24, Math.min(24, p.offsetX + p.vx * dt));
          p.offsetY = Math.max(-24, Math.min(24, p.offsetY + p.vy * dt));
          moving ||= Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(target.x - p.offsetX) + Math.abs(target.y - p.offsetY) > 0.1;
        }
        p.node.style.transform = `translate3d(${p.x + p.offsetX}px,${p.y + p.offsetY}px,0)`;
        const near = policy.interactive && Math.hypot(p.x - mouse.x, p.y - mouse.y) < 85;
        p.node.classList.toggle("is-near", near);
        p.node.style.setProperty("--float-tilt", `${near ? p.offsetX * 0.7 : 0}deg`);
      }
      if (moving) frame = requestAnimationFrame(update);
    };
    const request = () => { if (!disposed && !frame && !document.hidden) frame = requestAnimationFrame(update); };
    const refresh = () => { dirty = true; request(); };
    const reflow = () => { particles.forEach(p => { p.anchor = null; }); refresh(); };
    // Recheck after the existing editorial entrances have settled.
    const revealTimer = window.setTimeout(refresh, 1400);
    const move = (e: PointerEvent) => {
      if (!policy.interactive || e.pointerType === "touch") return;
      mouse = { x: e.clientX, y: e.clientY };
      ctaNear = e.target instanceof Element ? e.target.closest<HTMLElement>(".cta-band") : null;
      request();
    };
    const leave = () => { mouse = { x: -1000, y: -1000 }; ctaNear = null; request(); };
    const pulse = (e: PointerEvent) => {
      if (!policy.interactive || e.pointerType === "touch") return;
      particles.filter(p => p.visible && Math.hypot(p.x - e.clientX, p.y - e.clientY) < p.size).forEach(p => {
        p.node.querySelector(".floating-glyph")?.animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 500, easing: "cubic-bezier(.2,.8,.25,1)" });
      });
    };
    const resizer = new ResizeObserver(reflow);
    regions.forEach(r => resizer.observe(r.element));
    window.addEventListener("scroll", refresh, { passive: true });
    window.addEventListener("resize", reflow, { passive: true });
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerdown", pulse, { passive: true });
    document.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", refresh);
    reduced.addEventListener("change", reflow); fine.addEventListener("change", reflow);
    document.fonts.ready.then(reflow).catch(() => {});
    refresh();
    return () => {
      disposed = true;
      clearTimeout(revealTimer);
      cancelAnimationFrame(frame); resizer.disconnect();
      window.removeEventListener("scroll", refresh); window.removeEventListener("resize", reflow);
      document.removeEventListener("pointermove", move); document.removeEventListener("pointerdown", pulse);
      document.removeEventListener("pointerleave", leave); document.removeEventListener("visibilitychange", refresh);
      reduced.removeEventListener("change", reflow); fine.removeEventListener("change", reflow);
    };
  }, [regions]);

  if (!regions.length || editing) return null;
  return createPortal(<div className="floating-world" aria-hidden="true" inert>
    {regions.flatMap(region => floatingRecipes[region.role].map((kind, index) => {
      const key = `${region.key}-${index}`;
      return <div key={key} ref={node => { if (node) nodes.current.set(key, node); else nodes.current.delete(key); }} className={`floating-object floating-depth-${index % 3} floating-pattern-${index % 4}`} data-floating-role={region.role}>
        <div className="floating-arrival"><div className="floating-drift"><div className={`floating-glyph floating-${kind}`}><FloatingGlyph kind={kind} index={index} /></div></div></div>
      </div>;
    }))}
  </div>, document.body);
}

function FloatingGlyph({ kind, index }: { kind: FloatingKind; index: number }) {
  if (kind === "sphere") return <div className="floating-sphere-surface"><span>+</span></div>;
  if (kind === "card") return <div className="floating-card-surface"><span>IMPACT</span><svg viewBox="0 0 40 20"><path d="M2 17h7V9h8V3h8m-4 0h4v4M30 17h8" /></svg></div>;
  if (kind === "number") return <span className="floating-digit">{String(index + 1).padStart(2, "0")}</span>;
  return <svg viewBox="0 0 64 64" fill="none">
    {kind === "ring" && <><ellipse cx="32" cy="32" rx="24" ry="19" transform="rotate(-30 32 32)" /><ellipse className="floating-faint" cx="32" cy="34" rx="24" ry="19" transform="rotate(-30 32 34)" /></>}
    {kind === "cube" && <><path d="M32 7 54 19v26L32 57 10 45V19Z" /><path d="m10 19 22 13 22-13M32 32v25" /><path className="floating-fill" d="M32 7 54 19 32 32 10 19Z" /></>}
    {kind === "plus" && <path d="M32 12v40M12 32h40" />}
    {kind === "arrow" && <path d="M14 50 50 14M20 14h30v30" />}
    {kind === "curve" && <><path d="M7 47C4 15 55 8 56 31S22 60 19 41" /><circle cx="7" cy="47" r="2" /></>}
    {kind === "grid" && <><path className="floating-faint" d="M12 12h40v40H12ZM12 25h40M12 39h40M25 12v40M39 12v40" /><path d="m17 45 11-15 9 4 12-15" /></>}
  </svg>;
}