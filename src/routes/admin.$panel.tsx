import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/brand";
import { VisualBuilder } from "@/components/admin/visual-builder";
import {
  PagesManager,
  ContentManager,
  MediaLibrary,
  SettingsManager,
  Enquiries,
  Activity,
  AccessSettings,
} from "@/components/admin/managers";
import { adminPanels } from "@/components/admin/admin-shell";
import { SocialPostComposer } from "@/components/admin/social-posts";
export const Route = createFileRoute("/admin/$panel")({
  validateSearch: (search: Record<string, unknown>): { path?: string } =>
    typeof search["path"] === "string" ? { path: search["path"] } : {},
  head: ({ params }) =>
    pageHead(
      adminPanels.find((p) => p[0] === params.panel)?.[1] ?? "Website Studio",
      "Private content and design management for Impact Grid.",
    ),
  component: Panel,
});
function Panel() {
  const { panel } = Route.useParams();
  const { path } = Route.useSearch();
  switch (panel) {
    case "builder":
    case "sections":
    case "elements":
      return <VisualBuilder key={path ?? 'home'} {...(path ? { initialPath: path } : {})} />;
    case "pages":
      return <PagesManager />;
    case "seo":
      return <PagesManager seo />;
    case "media":
      return <MediaLibrary />;
    case "homepage":
      return <ContentManager kind="home_slides" title="Homepage Manager" />;
    case "services":
      return <ContentManager kind="services" title="Services Manager" />;
    case "portfolio":
      return <ContentManager kind="portfolio_projects" title="Portfolio Manager" />;
    case "insights":
      return <ContentManager kind="articles" title="Insights Manager" />;
    case "social":
      return <ClientOnly><SocialPostComposer /></ClientOnly>;
    case "about":
      return (
        <>
          <ContentManager kind="team_members" title="About Us Team" />
        </>
      );
    case "navigation":
    case "footer":
    case "theme":
      return <SettingsManager key={panel} panel={panel} />;
    case "enquiries":
      return <Enquiries />;
    case "activity":
      return <Activity />;
    case "access":
      return <AccessSettings />;
    default:
      return <PagesManager />;
  }
}
