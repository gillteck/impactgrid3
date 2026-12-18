import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/admin/managers";
import { pageHead } from "@/lib/brand";
export const Route = createFileRoute("/admin/")({
  head: () => pageHead("Website Dashboard", "Impact Grid website administration overview."),
  component: Dashboard,
});
