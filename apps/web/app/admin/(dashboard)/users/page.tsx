import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { UsersView } from "@/components/admin/users-view";
import { getAdminUsers } from "@/lib/admin/data";
import { requireAdminSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Users" };

export default async function AdminUsersPage() {
  const [session, users] = await Promise.all([
    requireAdminSession(),
    getAdminUsers(),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        meta="Access Control"
        title="Users"
        description="Manage admin, editor, and viewer accounts with database-backed sessions."
      />
      <UsersView users={users} currentUserId={session.id} />
    </div>
  );
}
