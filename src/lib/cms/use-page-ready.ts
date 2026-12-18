import { useEffect } from "react";
// A route's effect runs only after its content has hydrated. The editor must not mutate a still-hydrating Suspense subtree.
export function useCmsPageReady() {
  useEffect(() => {
    const main = document.querySelector("main");
    main?.setAttribute("data-cms-hydrated", "true");
    window.dispatchEvent(new Event("cms:page-ready"));
  }, []);
}
