import { createFileRoute, Outlet, useRouter } from "@tanstack/react-router";
import { adminStatus, getAdminData } from "@/lib/cms/admin.functions";
import { AdminLogin } from "@/components/admin/login";
import { AdminShell } from "@/components/admin/admin-shell";
import { AdminContext } from "@/components/admin/context";
import { pageHead } from "@/lib/brand";
export const Route = createFileRoute("/admin")({
  head: () => ({
    ...pageHead("Website Studio", "Private website management for Impact Grid."),
    meta: [
      ...pageHead("Website Studio", "Private website management for Impact Grid.").meta,
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  loader: async () => {
    const status = await adminStatus();
    return { signedIn: status.signedIn, data: status.signedIn ? await getAdminData() : null };
  },
  component: Admin,
});
function Admin() {
  const { data } = Route.useLoaderData();
  const router = useRouter();
  if (!data) return <AdminLogin />;
  return (
    <AdminContext.Provider
      value={{
        data,
        refresh: async () => {
          await router.invalidate();
        },
      }}
    >
      <AdminShell>
        <Outlet />
      </AdminShell>
    </AdminContext.Provider>
  );
}
