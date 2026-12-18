import { useEffect, type RefObject } from "react";
import { motion, motionPolicy, scrollFraction } from "@/lib/motion";

/** Animate existing nodes only after hydration and CMS overrides have settled. */
export function useSiteMotion(root: RefObject<HTMLElement | null>, ready: boolean, editing: boolean) {
  useEffect(() => {
    const main = root.current;
    if (!main || !ready || editing || new URLSearchParams(location.search).has("cms-editor")) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = matchMedia("(hover: hover) and (pointer: fine)");
    let dispose = () => {};
    const setup = () => {
      dispose();
      const policy = motionPolicy(reduced.matches, pointer.matches);
      const animations = new Set<Animation>();
      const observed = new WeakSet<Element>();
      const running = new WeakMap<Element, Animation>();
      const animate = (el: HTMLElement, frames: Keyframe[], duration: number, delay = 0) => {
        if (!policy.reveal || typeof el.animate !== "function") return;
        const animation = el.animate(frames, { duration, delay, easing: motion.easing, fill: "backwards" });
        animations.add(animation);
        animation.onfinish = () => animations.delete(animation);
        return animation;
      };
      animate(main, [{ opacity: 0.45, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], motion.page);
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) continue;
          const el = entry.target;
          observer.unobserve(el);
          const siblings = Array.from(el.parentElement?.children ?? []);
          const delay = Math.min(siblings.indexOf(el), 4) * motion.stagger;
          if (el.matches(".eyebrow")) el.classList.add("motion-divider-ready");
          if (el.matches(".motion-number")) {
            el.classList.add("motion-number-ready");
            continue;
          }
          if (el instanceof HTMLImageElement) {
            animate(el, [
              { opacity: 0, transform: "translateY(14px) scale(1.05)", clipPath: "inset(7% 0 7% 0)" },
              { opacity: 1, transform: "none", clipPath: "inset(0)" },
            ], motion.reveal, delay);
          } else {
            animate(el, [{ opacity: 0, transform: `translateY(${pointer.matches ? motion.distance : 14}px)`, filter: "blur(3px)" },
              { opacity: 1, transform: "none", filter: "blur(0)" }], motion.reveal, delay);
          }
          if (el.matches(".corporate-approach > div, .svc-steps > li")) el.classList.add("motion-step-ready");
        }
      }, { threshold: 0.08 });
      const register = () => {
        const selector = [
          "main section .eyebrow", "main section h2", "main section > div > p", 
          ".intro-copy > p", ".intro-copy > a", ".page-top > *", ".about-hero-inner > *",
          ".svc-hero-inner > h1", ".svc-hero-inner > p", ".cta-inner > div > *",
          ".expertise-card", ".value-item", ".pillar-card", ".audience-card", ".audience-preview > div",
          ".corporate-approach > div", ".svc-steps > li", ".related-service-card", ".article-card", ".team-card", ".motion-number",
          ".corporate-service-copy", ".commitment-list > li", ".footer-grid > div", ".footer-bottom",
          "main img:not(.hero-photo):not(.logo-image):not(.team-photo):not(.article-card img)",
        ].join(",");
        document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
          // Card descendants are animated with their card, not twice.
          if (el.closest(".expertise-card, .article-card, .team-card, .pillar-card, .audience-card") !== null &&
              !el.matches(".expertise-card, .article-card, .team-card, .pillar-card, .audience-card, .motion-number")) return;
          if (observed.has(el)) return;
          observed.add(el);
          if (policy.reveal) observer.observe(el);
        });
      };
      register();
      let frame = 0;
      let registrationFrame = 0;
      const mutations = new MutationObserver(() => {
        cancelAnimationFrame(registrationFrame);
        registrationFrame = requestAnimationFrame(register);
      });
      mutations.observe(main, { subtree: true, childList: true });
      const progress = document.querySelector<HTMLElement>(".site-scroll-progress");
      const hero = main.querySelector<HTMLElement>(".hero");
      const images = Array.from(main.querySelectorAll<HTMLElement>(".about-hero > img, .svc-hero > img"));
      const strip = main.querySelector<HTMLElement>(".corporate-strip");
      let mouseX = 0;
      let mouseY = 0;
      let magnetic: HTMLElement | null = null;
      const update = () => {
        frame = 0;
        const fraction = scrollFraction(window.scrollY, document.documentElement.scrollHeight, window.innerHeight);
        progress?.style.setProperty("--scroll-progress", String(fraction));
        if (policy.parallax) {
          hero?.style.setProperty("--hero-x", `${mouseX}px`);
          hero?.style.setProperty("--hero-y", `${mouseY}px`);
          images.forEach((img) => {
            const rect = img.parentElement?.getBoundingClientRect();
            if (!rect || rect.bottom < 0 || rect.top > innerHeight) return;
            img.style.setProperty("--image-drift", `${Math.max(-8, Math.min(8, -rect.top * 0.025))}px`);
          });
        }
        if (strip && policy.reveal) {
          const rect = strip.getBoundingClientRect();
          const t = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight + rect.height)));
          strip.querySelectorAll<HTMLElement>("span").forEach((word, i, words) => {
            const emphasis = Math.max(0, 1 - Math.abs(t * words.length - i - 0.5));
            word.style.setProperty("--word-emphasis", String(emphasis));
          });
        }
      };
      const request = () => { if (!frame) frame = requestAnimationFrame(update); };
      const resetButton = () => {
        magnetic?.style.removeProperty("translate");
        magnetic = null;
      };
      const move = (event: PointerEvent) => {
        if (event.pointerType === "touch" || !policy.magnetic) return;
        const target = event.target instanceof Element ? event.target : null;
        if (hero && target?.closest(".hero")) {
          const rect = hero.getBoundingClientRect();
          mouseX = ((event.clientX - rect.left) / rect.width - 0.5) * motion.mouseDistance * 2;
          mouseY = ((event.clientY - rect.top) / rect.height - 0.5) * motion.mouseDistance * 2;
        } else { mouseX = 0; mouseY = 0; }
        const button = target?.closest<HTMLElement>(".hero-ctas a, .cta-actions a, .header-cta");
        if (magnetic !== button) resetButton();
        if (button) {
          magnetic = button;
          const rect = button.getBoundingClientRect();
          button.style.translate = `${(event.clientX - rect.left - rect.width / 2) * 0.045}px ${(event.clientY - rect.top - rect.height / 2) * 0.09}px`;
        }
        const spotlight = target?.closest<HTMLElement>(".approach-section, .cta-band");
        if (spotlight && policy.spotlight) {
          const rect = spotlight.getBoundingClientRect();
          spotlight.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
          spotlight.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
        }
        request();
      };
      const exit = (event: MouseEvent) => {
        const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
        if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute("download")) return;
        const url = new URL(link.href, location.href);
        if (url.origin !== location.origin || url.pathname === location.pathname || url.pathname.startsWith("/admin")) return;
        running.get(main)?.cancel();
        const animation = animate(main, [{ opacity: 1 }, { opacity: 0.7, transform: "translateY(-6px)" }], motion.page);
        if (animation) running.set(main, animation);
      };
      window.addEventListener("scroll", request, { passive: true });
      window.addEventListener("resize", request, { passive: true });
      document.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("click", exit);
      document.addEventListener("pointerleave", resetButton);
      request();
      dispose = () => {
        observer.disconnect(); mutations.disconnect();
        cancelAnimationFrame(frame); cancelAnimationFrame(registrationFrame);
        animations.forEach((a) => a.cancel());
        window.removeEventListener("scroll", request); window.removeEventListener("resize", request);
        document.removeEventListener("pointermove", move); document.removeEventListener("click", exit);
        document.removeEventListener("pointerleave", resetButton);
        resetButton();
        main.querySelectorAll<HTMLElement>(".motion-step-ready").forEach((el) => el.classList.remove("motion-step-ready"));
        main.querySelectorAll<HTMLElement>(".motion-divider-ready").forEach((el) => el.classList.remove("motion-divider-ready"));
        hero?.style.removeProperty("--hero-x"); hero?.style.removeProperty("--hero-y");
        images.forEach((img) => img.style.removeProperty("--image-drift"));
      };
    };
    setup();
    reduced.addEventListener("change", setup); pointer.addEventListener("change", setup);
    return () => { dispose(); reduced.removeEventListener("change", setup); pointer.removeEventListener("change", setup); };
  }, [root, ready, editing]);
}