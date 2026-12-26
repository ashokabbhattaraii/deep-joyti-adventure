import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminNavCounts, getAdminQuickSearch } from "@/lib/admin/data";
import { requireAdminSession } from "@/lib/auth/session";

/** Every route under (dashboard) requires a verified admin session cookie. */
export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireAdminSession();
  const [counts, searchItems] = await Promise.all([
    getAdminNavCounts(),
    getAdminQuickSearch(),
  ]);

  return (
    <AdminShell email={session.email} counts={counts} searchItems={searchItems}>
      {children}
    </AdminShell>
  );
}
