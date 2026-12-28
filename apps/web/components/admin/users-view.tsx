"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import { Button } from "@repo/ui";
import { AdminDrawer } from "@/components/admin/admin-drawer";
import { useConfirm } from "@/components/admin/confirm-dialog";
import { StatusBadge } from "@/components/admin/status-badge";
import {
  createUserAction,
  deleteUserAction,
  updateUserAction,
} from "@/lib/admin/actions";
import type { AdminUserRow } from "@/lib/admin/data";
import { useFormState } from "@/lib/use-form-state";

const inputClass =
  "h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

type UserFormData = {
  name: string;
  email: string;
  password: string;
  role: "admin" | "editor" | "viewer";
  isActive: boolean;
};

const initialUserForm: UserFormData = {
  name: "",
  email: "",
  password: "",
  role: "editor",
  isActive: true,
};

export function UsersView({
  users,
  currentUserId,
}: {
  users: AdminUserRow[];
  currentUserId: number;
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUserRow | null>(null);

  const { form, updateField, resetForm } = useFormState(initialUserForm);

  function openCreate() {
    setEditing(null);
    resetForm();
    setFeedback(null);
    setDrawerOpen(true);
  }

  function openEdit(user: AdminUserRow) {
    setEditing(user);
    resetForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      isActive: user.isActive,
    });
    setFeedback(null);
    setDrawerOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = editing
        ? await updateUserAction(editing.id, {
            name: form.name,
            email: form.email,
            role: form.role,
            isActive: form.isActive,
            ...(form.password.trim() ? { password: form.password.trim() } : {}),
          })
        : await createUserAction(form);

      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setDrawerOpen(false);
      setFeedback({ type: "ok", text: res.message ?? "Saved." });
      router.refresh();
    });
  }

  async function handleDelete(user: AdminUserRow) {
    const ok = await confirm({
      title: "Delete admin user?",
      description:
        "This account will immediately lose access to the admin console. This cannot be undone.",
      itemName: user.email,
      confirmLabel: "Delete user",
      tone: "danger",
    });
    if (!ok) return;
    startTransition(async () => {
      const res = await deleteUserAction(user.id);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setFeedback({ type: "ok", text: res.message ?? "Deleted." });
      router.refresh();
    });
  }

  async function handleToggleActive(user: AdminUserRow) {
    if (user.isActive) {
      const ok = await confirm({
        title: "Disable user account?",
        description:
          "This user will not be able to sign in until re-enabled.",
        itemName: user.email,
        confirmLabel: "Disable account",
        tone: "warning",
      });
      if (!ok) return;
    }
    startTransition(async () => {
      const res = await updateUserAction(user.id, {
        isActive: !user.isActive,
      });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error });
        return;
      }
      setFeedback({
        type: "ok",
        text: `${user.email} is now ${!user.isActive ? "active" : "disabled"}.`,
      });
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">
          {users.length} account{users.length === 1 ? "" : "s"} with console
          access.
        </p>
        <Button size="sm" onClick={openCreate} className="gap-1.5">
          <Plus className="size-4" aria-hidden />
          Add User
        </Button>
      </div>

      {feedback && (
        <div
          role="alert"
          className={
            feedback.type === "ok"
              ? "flex items-center gap-2 rounded-control border border-success/30 bg-success-soft px-3.5 py-2.5 text-sm text-success"
              : "flex items-center gap-2 rounded-control border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
          }
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <AlertCircle className="size-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="overflow-x-auto rounded-panel border border-line bg-surface-raised">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-line bg-surface-muted/50 text-xs font-medium tracking-wide text-ink-muted uppercase">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last login</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-surface-muted/30">
                <td className="px-4 py-3">
                  <div className="font-medium text-ink">
                    {user.name}
                    {user.id === currentUserId && (
                      <span className="ml-2 text-[11px] font-normal text-ink-muted">
                        (you)
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-ink-muted">{user.email}</div>
                </td>
                <td className="px-4 py-3 capitalize">
                  <StatusBadge
                    tone={
                      user.role === "admin"
                        ? "info"
                        : user.role === "editor"
                          ? "neutral"
                          : "warning"
                    }
                  >
                    {user.role}
                  </StatusBadge>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge tone={user.isActive ? "success" : "danger"}>
                    {user.isActive ? "Active" : "Disabled"}
                  </StatusBadge>
                </td>
                <td className="px-4 py-3 text-xs text-ink-muted tabular-nums">
                  {user.lastLoginAt
                    ? new Date(user.lastLoginAt).toLocaleString()
                    : "Never"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => handleToggleActive(user)}
                      title={user.isActive ? "Disable user" : "Enable user"}
                      className="cursor-pointer rounded-control border border-line p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink disabled:opacity-50"
                    >
                      {user.isActive ? (
                        <UserX className="size-3.5" aria-hidden />
                      ) : (
                        <UserCheck className="size-3.5" aria-hidden />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => openEdit(user)}
                      title="Edit user"
                      className="cursor-pointer rounded-control border border-line p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink disabled:opacity-50"
                    >
                      <Pencil className="size-3.5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      disabled={pending || user.id === currentUserId}
                      onClick={() => handleDelete(user)}
                      title="Delete user"
                      className="cursor-pointer rounded-control border border-line p-1.5 text-danger hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Add User"}
        subtitle={
          editing
            ? "Leave password blank to keep the existing password."
            : "Create a new admin, editor, or viewer account."
        }
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDrawerOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="user-crud-form"
              size="sm"
              loading={pending}
            >
              {editing ? "Save Changes" : "Create User"}
            </Button>
          </>
        }
      >
        <form id="user-crud-form" onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              className={inputClass}
              placeholder="Full name"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">Email</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              className={inputClass}
              placeholder="name@deepjyoti.com"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">
              {editing ? "New password (optional)" : "Password"}
            </label>
            <input
              required={!editing}
              minLength={8}
              type="password"
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              className={inputClass}
              placeholder="At least 8 characters"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">Role</label>
            <select
              value={form.role}
              onChange={(e) =>
                updateField(
                  "role",
                  e.target.value as "admin" | "editor" | "viewer",
                )
              }
              className={inputClass}
            >
              <option value="admin">Admin (full access)</option>
              <option value="editor">Editor (manage content)</option>
              <option value="viewer">Viewer (read only)</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => updateField("isActive", e.target.checked)}
              className="size-4 accent-primary"
            />
            Account is active
          </label>
        </form>
      </AdminDrawer>
    </div>
  );
}
