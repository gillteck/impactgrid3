import { createContext, useContext } from "react";
import type { getAdminData } from "@/lib/cms/admin.functions";
export type AdminData = Awaited<ReturnType<typeof getAdminData>>;
export const AdminContext = createContext<{ data: AdminData; refresh: () => Promise<void> } | null>(
  null,
);
export function useAdmin() {
  const v = useContext(AdminContext);
  if (!v) throw new Error("Administrator session required.");
  return v;
}
