import { useEffect, type RefObject } from "react";
import { teamMotion, teamMotionPolicy, teamTilt, toggleTeamCard } from "@/lib/team-motion";

/** Pointer frames update local CSS variables, never React state or profile data. */
export function useTeamMotion(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const grid = root.current;
    if (!grid) return;
    const editing = new URLSearchParams(location.search).has("cms-editor") || !!grid.closest(".cms-editing");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    let policy = teamMotionPolicy(reduced.matches, fine.matches, editing);
    if (!policy.enabled) return;
    let active: HTMLElement | null = null;
    let pinned: HTMLElement | null = null;
    let frame = 0;
    let last = 0;
    const states = new Map<HTMLElement, { x: number; y: number; vx: number; vy: number; tx: number; ty: number }>();
    const cardAt = (target: EventTarget | null) => target instanceof Element ? target.closest<HTMLElement>(".team-card") : null;
    const animations = new Set<Animation>();
    const activate = (next: HTMLElement | null) => {
      if (next === active) return;
      if (active) {
        active.removeAttribute("data-team-active");
        const state = states.get(active);
        if (state) { state.tx = 0; state.ty = 0; }
      }
      active = next;
      grid.classList.toggle("team-has-active", !!next);
      if (next) {
        next.setAttribute("data-team-active", "true");
        if (!states.has(next)) states.set(next, { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 });
        if (policy.depth) next.querySelectorAll(".team-role, .team-bio").forEach((el, index) => {
          const animation = el.animate([{ opacity: .6, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 350, delay: index * 65, easing: "cubic-bezier(.22,1,.36,1)" });
          animations.add(animation); animation.onfinish = () => animations.delete(animation);
        });
      }
      request();
    };
    const update = (time: number) => {
      frame = 0;
      const dt = Math.min((time - last) / 1000 || 1 / 60, .032); last = time;
      let moving = false;
      for (const [card, s] of states) {
        if (!policy.tilt) { s.x = 0; s.y = 0; s.vx = 0; s.vy = 0; s.tx = 0; s.ty = 0; }
        else {
          s.vx += ((s.tx - s.x) * teamMotion.stiffness - s.vx * teamMotion.damping) * dt;
          s.vy += ((s.ty - s.y) * teamMotion.stiffness - s.vy * teamMotion.damping) * dt;
          s.x = Math.max(-teamMotion.maxTilt, Math.min(teamMotion.maxTilt, s.x + s.vx * dt));
          s.y = Math.max(-teamMotion.maxTilt, Math.min(teamMotion.maxTilt, s.y + s.vy * dt));
          moving ||= Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) > .02;
        }
        card.style.setProperty("--team-rx", `${s.x}deg`);
        card.style.setProperty("--team-ry", `${s.y}deg`);
        card.style.setProperty("--team-photo-x", `${s.y * .65}px`);
        card.style.setProperty("--team-photo-y", `${-s.x * .65}px`);
      }
      if (moving) frame = requestAnimationFrame(update);
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    const move = (e: PointerEvent) => {
      if (!policy.tilt || e.pointerType === "touch") return;
      const card = cardAt(e.target);
      if (!card || !grid.contains(card)) return;
      activate(card);
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const tilt = teamTilt(x * 2 - 1, y * 2 - 1);
      const state = states.get(card);
      if (state) { state.tx = tilt.x; state.ty = tilt.y; }
      card.style.setProperty("--team-light-x", `${Math.max(0, Math.min(100, x * 100))}%`);
      card.style.setProperty("--team-light-y", `${Math.max(0, Math.min(100, y * 100))}%`);
      request();
    };
    const enter = (e: PointerEvent) => { if (fine.matches && e.pointerType !== "touch") activate(cardAt(e.target)); };
    const leave = (e: PointerEvent) => {
      const next = cardAt(e.relatedTarget);
      if (!next && fine.matches && e.pointerType !== "touch") activate(pinned);
    };
    let press: { x: number; y: number; card: HTMLElement | null } | null = null;
    const down = (e: PointerEvent) => { press = { x: e.clientX, y: e.clientY, card: cardAt(e.target) }; };
    const up = (e: PointerEvent) => {
      if (!press || (fine.matches && e.pointerType !== "touch")) return;
      const card = cardAt(e.target);
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < 10 && press.card === card) {
        pinned = toggleTeamCard(pinned, card && grid.contains(card) ? card : null);
        activate(pinned);
      }
      press = null;
    };
    const focus = (e: FocusEvent) => { if (e.target instanceof HTMLElement && e.target.matches(":focus-visible")) activate(cardAt(e.target)); };
    const blur = (e: FocusEvent) => { if (!cardAt(e.relatedTarget)) activate(pinned); };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { pinned = null; activate(null); }
      const card = cardAt(e.target); if (!card) return;
      if (card.matches("a[href]")) {
        if (e.key === " ") {
          e.preventDefault();
          card.click();
        }
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault(); pinned = toggleTeamCard(pinned, card); activate(pinned);
      }
    };
    const reset = () => {
      policy = teamMotionPolicy(reduced.matches, fine.matches, editing);
      pinned = null; activate(null); request();
    };
    grid.addEventListener("pointerover", enter); grid.addEventListener("pointermove", move);
    grid.addEventListener("pointerout", leave); grid.addEventListener("focusin", focus);
    grid.addEventListener("focusout", blur); grid.addEventListener("keydown", key);
    document.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("pointerup", up, { passive: true });
    reduced.addEventListener("change", reset); fine.addEventListener("change", reset);
    return () => {
      cancelAnimationFrame(frame); animations.forEach(a => a.cancel());
      grid.classList.remove("team-has-active");
      states.forEach((_, card) => { card.removeAttribute("data-team-active"); ["--team-rx", "--team-ry", "--team-photo-x", "--team-photo-y", "--team-light-x", "--team-light-y"].forEach(v => card.style.removeProperty(v)); });
      grid.removeEventListener("pointerover", enter); grid.removeEventListener("pointermove", move);
      grid.removeEventListener("pointerout", leave); grid.removeEventListener("focusin", focus);
      grid.removeEventListener("focusout", blur); grid.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", down); document.removeEventListener("pointerup", up);
      reduced.removeEventListener("change", reset); fine.removeEventListener("change", reset);
    };
  }, [root]);
}