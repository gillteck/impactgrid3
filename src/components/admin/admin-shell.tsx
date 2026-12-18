import { Link, useLocation } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  MousePointer2,
  Files,
  Layers,
  Shapes,
  Image,
  GalleryHorizontal,
  BriefcaseBusiness,
  FolderOpen,
  Newspaper,
  Share2,
  Users,
  Menu,
  PanelBottom,
  Inbox,
  Search,
  Palette,
  Shield,
  History,
  PanelLeftClose,
  PanelLeftOpen,
  ExternalLink,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { images } from "@/lib/brand";
import { adminLogout } from "@/lib/cms/admin.functions";
export const adminPanels = [
  ["builder", "Visual Website Builder", MousePointer2],
  ["pages", "Pages Manager", Files],
  ["sections", "Sections Manager", Layers],
  ["elements", "Elements Manager", Shapes],
  ["media", "Media Library", Image],
  ["homepage", "Homepage Manager", GalleryHorizontal],
  ["services", "Services Manager", BriefcaseBusiness],
  ["portfolio", "Portfolio Manager", FolderOpen],
  ["insights", "Insights Manager", Newspaper],
  ["social", "Social Post Composer", Share2],
  ["about", "About Us Manager", Users],
  ["navigation", "Navigation Manager", Menu],
  ["footer", "Footer Manager", PanelBottom],
  ["enquiries", "Forms and Enquiries", Inbox],
  ["seo", "SEO Manager", Search],
  ["theme", "Theme and Design", Palette],
  ["access", "Access Settings", Shield],
  ["activity", "Activity Logs", History],
] as const;
export function AdminShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [busy, setBusy] = useState(false);
  const logout = useServerFn(adminLogout);
  const { pathname } = useLocation();
  return (
    <div className={`admin-app ${collapsed ? "admin-collapsed" : ""}`}>
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">
          <img src={images.logo} alt="Impact Grid" />
          {!collapsed && <span>Website Studio</span>}
        </Link>
        <nav aria-label="Administration">
          <Button
            asChild
            variant="ghost"
            className={pathname === "/admin" ? "admin-nav-active" : ""}
            title="Dashboard"
          >
            <Link to="/admin">
              <LayoutDashboard />
              {!collapsed && "Dashboard"}
            </Link>
          </Button>
          {adminPanels.map(([panel, label, Icon]) => (
            <Button
              key={panel}
              asChild
              variant="ghost"
              title={label}
              className={pathname === `/admin/${panel}` ? "admin-nav-active" : ""}
            >
              <Link to="/admin/$panel" params={{ panel }}>
                <Icon />
                {!collapsed && label}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="admin-sidebar-foot">
          {!collapsed && (
            <span className="admin-secure">
              <Shield size={13} /> Protected workspace
            </span>
          )}
          <Button
            title="Sign out"
            variant="ghost"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await logout();
                window.location.assign("/admin");
              } finally {
                setBusy(false);
              }
            }}
          >
            <LogOut />
            {!collapsed && "Sign out"}
          </Button>
        </div>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <Button
            variant="ghost"
            size="icon"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </Button>
          <div className="admin-breadcrumb">
            Impact Grid <span>/</span>{" "}
            {adminPanels.find((p) => pathname === `/admin/${p[0]}`)?.[1] ?? "Dashboard"}
          </div>
          <Button asChild variant="outline" size="sm">
            <a href="/" target="_blank" rel="noreferrer">
              View website <ExternalLink />
            </a>
          </Button>
        </header>
        {children}
      </div>
    </div>
  );
}
