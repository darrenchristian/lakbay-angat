import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Pencil,
  Plus,
  Shield,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { invokeManageStaff } from '@/services/cmsStorage';
import type { StaffAccountSummary, StaffPermission, StaffRoleDefinition } from '@/types/tourism';
import { AdminLockNotice, PERMISSION_META, slugify } from '@/components/core/CoreUiHelpers';

export function CoreUsersRolesManager() {
  const {
    staffUser,
    staffRoles,
    isCloudConnected,
    hasPermission,
    saveRole,
    deleteRole,
    refreshStaffSession,
  } = useCms();

  const canManage = hasPermission('manage_users_roles');
  const [subTab, setSubTab] = useState<'users' | 'roles'>('users');
  const [users, setUsers] = useState<StaffAccountSummary[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  // User Create / Edit Form
  const [userModal, setUserModal] = useState<{
    mode: 'create' | 'edit';
    userId?: string;
    fullName: string;
    email: string;
    password: string;
    role: string;
  } | null>(null);

  // Reset Password Modal
  const [resetTarget, setResetTarget] = useState<{ user: StaffAccountSummary; newPassword: string } | null>(
    null
  );

  // Role Create / Edit Form
  const [editRole, setEditRole] = useState<StaffRoleDefinition | null>(null);

  const notify = (text: string, kind: 'success' | 'error' = 'success') => {
    setFeedback({ kind, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const loadUsers = useCallback(async () => {
    if (!canManage || !isCloudConnected) return;
    setLoadingUsers(true);
    try {
      const res = await invokeManageStaff<{ users: StaffAccountSummary[] }>({
        action: 'list_users',
      });
      setUsers(res.users ?? []);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed loading staff accounts.', 'error');
    } finally {
      setLoadingUsers(false);
    }
  }, [canManage, isCloudConnected]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userModal) return;
    try {
      if (userModal.mode === 'create') {
        await invokeManageStaff({
          action: 'create_user',
          fullName: userModal.fullName.trim(),
          email: userModal.email.trim(),
          password: userModal.password,
          role: userModal.role,
        });
        notify(`Created staff account for ${userModal.email}.`);
      } else {
        await invokeManageStaff({
          action: 'update_user',
          userId: userModal.userId,
          fullName: userModal.fullName.trim(),
          email: userModal.email.trim(),
          role: userModal.role,
        });
        notify(`Updated ${userModal.fullName}.`);
        if (userModal.userId === staffUser?.id) {
          await refreshStaffSession();
        }
      }
      setUserModal(null);
      await loadUsers();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save staff user.', 'error');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    try {
      await invokeManageStaff({
        action: 'reset_password',
        userId: resetTarget.user.id,
        newPassword: resetTarget.newPassword,
      });
      notify(`Password updated for ${resetTarget.user.email}.`);
      setResetTarget(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Password reset failed.', 'error');
    }
  };

  const handleDeleteUser = async (user: StaffAccountSummary) => {
    if (!window.confirm(`Permanently delete staff account "${user.fullName}" (${user.email})?`)) {
      return;
    }
    try {
      await invokeManageStaff({ action: 'delete_user', userId: user.id });
      notify(`Deleted ${user.email}.`);
      await loadUsers();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editRole || !editRole.name.trim()) return;
    try {
      const id = editRole.id || slugify(editRole.name) || `role-${Date.now()}`;
      await saveRole({ ...editRole, id });
      setEditRole(null);
      notify(`Saved role "${editRole.name}".`);
      await refreshStaffSession();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to save role.', 'error');
    }
  };

  const toggleRolePermission = (perm: StaffPermission) => {
    if (!editRole) return;
    const has = editRole.permissions.includes(perm);
    setEditRole({
      ...editRole,
      permissions: has
        ? editRole.permissions.filter((p) => p !== perm)
        : [...editRole.permissions, perm],
    });
  };

  if (!canManage) {
    return (
      <div className="space-y-4">
        <h2 className="font-editorial text-2xl font-semibold text-navy-900">
          Users, Roles &amp; Permissions
        </h2>
        <AdminLockNotice />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-navy-900">
            Users, Roles &amp; Permissions
          </h2>
          <p className="text-xs sm:text-sm text-ink-500">
            Create staff logins, reset passwords directly, and define custom permission roles.
          </p>
        </div>

        {subTab === 'users' ? (
          <button
            type="button"
            disabled={!isCloudConnected}
            onClick={() =>
              setUserModal({
                mode: 'create',
                fullName: '',
                email: '',
                password: '',
                role: staffRoles.find((r) => r.id === 'editor')?.id ?? staffRoles[0]?.id ?? 'editor',
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-gold-300 text-xs sm:text-sm font-bold cursor-pointer self-start sm:self-auto disabled:opacity-50"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Staff User</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              setEditRole({
                id: '',
                name: '',
                description: '',
                permissions: ['manage_destinations'],
                isSystem: false,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-gold-300 text-xs sm:text-sm font-bold cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Custom Role</span>
          </button>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab('users')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
            subTab === 'users'
              ? 'bg-navy-900 text-gold-300 border-navy-900'
              : 'bg-white text-ink-500 border-[#DDD6C7]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Staff Accounts ({users.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('roles')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
            subTab === 'roles'
              ? 'bg-navy-900 text-gold-300 border-navy-900'
              : 'bg-white text-ink-500 border-[#DDD6C7]'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Roles &amp; Permissions ({staffRoles.length})</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-semibold ${
            feedback.kind === 'error'
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* STAFF ACCOUNTS TAB */}
      {subTab === 'users' && (
        <div className="space-y-4">
          {!isCloudConnected && (
            <AdminLockNotice
              title="Supabase Server Required"
              message="Start local or cloud Supabase with the manage-staff Edge Function to create, delete, or reset staff passwords."
            />
          )}

          {userModal && (
            <form
              onSubmit={handleSaveUser}
              className="bg-white rounded-3xl border-2 border-gold-400/70 p-5 sm:p-6 shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#EFEAE0]">
                <h3 className="font-editorial text-lg font-semibold text-navy-900">
                  {userModal.mode === 'create' ? 'Add New Staff User' : 'Edit Staff User'}
                </h3>
                <button type="button" onClick={() => setUserModal(null)} className="cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={userModal.fullName}
                    onChange={(e) => setUserModal({ ...userModal, fullName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={userModal.email}
                    onChange={(e) => setUserModal({ ...userModal, email: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
                  />
                </div>
                {userModal.mode === 'create' && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                      Initial Password (min 8 chars)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={userModal.password}
                      onChange={(e) => setUserModal({ ...userModal, password: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
                    />
                  </div>
                )}
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                    Assigned Role
                  </label>
                  <select
                    value={userModal.role}
                    onChange={(e) => setUserModal({ ...userModal, role: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm bg-white"
                  >
                    {staffRoles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEAE0]">
                <button
                  type="button"
                  onClick={() => setUserModal(null)}
                  className="px-4 py-2 rounded-xl border border-[#DDD6C7] text-xs font-bold text-ink-500 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{userModal.mode === 'create' ? 'Create Account' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          )}

          {resetTarget && (
            <form
              onSubmit={handleResetPassword}
              className="bg-white rounded-3xl border-2 border-amber-400 p-5 sm:p-6 shadow-xl space-y-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#EFEAE0]">
                <h3 className="font-editorial text-lg font-semibold text-navy-900">
                  Reset Password — {resetTarget.user.email}
                </h3>
                <button type="button" onClick={() => setResetTarget(null)} className="cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                type="password"
                required
                minLength={8}
                placeholder="Enter new password (minimum 8 characters)"
                value={resetTarget.newPassword}
                onChange={(e) =>
                  setResetTarget({ ...resetTarget, newPassword: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-4 py-2 rounded-xl border border-[#DDD6C7] text-xs font-bold text-ink-500 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-2xl border border-[#E5DFD3] divide-y divide-[#F3EFE6]">
            {loadingUsers && (
              <div className="p-6 text-center text-xs text-ink-500">Loading staff accounts...</div>
            )}
            {!loadingUsers &&
              users.map((u) => {
                const roleLabel = staffRoles.find((r) => r.id === u.role)?.name ?? u.role;
                const isSelf = u.id === staffUser?.id;
                return (
                  <div
                    key={u.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-editorial text-base font-semibold text-navy-900">
                          {u.fullName}
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-navy-900 text-gold-300 text-[10px] font-bold uppercase tracking-wider">
                          {roleLabel}
                        </span>
                        {isSelf && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            You
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ink-500 mt-0.5">
                        {u.email}
                        {u.lastSignInAt
                          ? ` · Last sign-in ${new Date(u.lastSignInAt).toLocaleString()}`
                          : ' · Never signed in yet'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setUserModal({
                            mode: 'edit',
                            userId: u.id,
                            fullName: u.fullName,
                            email: u.email,
                            password: '',
                            role: u.role,
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-bold text-navy-900 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetTarget({ user: u, newPassword: '' })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-xs font-bold text-amber-900 cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5" /> Reset Password
                      </button>
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u)}
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete user"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* ROLES & PERMISSIONS TAB */}
      {subTab === 'roles' && (
        <div className="space-y-4">
          {editRole && (
            <form
              onSubmit={handleSaveRole}
              className="bg-white rounded-3xl border-2 border-gold-400/70 p-5 sm:p-6 shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#EFEAE0]">
                <h3 className="font-editorial text-lg font-semibold text-navy-900">
                  {editRole.id ? `Edit Role: ${editRole.name}` : 'Create Custom Role'}
                </h3>
                <button type="button" onClick={() => setEditRole(null)} className="cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                    Role Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editRole.name}
                    onChange={(e) => setEditRole({ ...editRole, name: e.target.value })}
                    placeholder="e.g. Events Coordinator"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                    Description
                  </label>
                  <input
                    type="text"
                    value={editRole.description}
                    onChange={(e) => setEditRole({ ...editRole, description: e.target.value })}
                    placeholder="What can this role do?"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-ink-500">
                  Permissions
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {PERMISSION_META.map((perm) => {
                    const checked =
                      editRole.id === 'admin' || editRole.permissions.includes(perm.id);
                    return (
                      <label
                        key={perm.id}
                        className="flex items-start gap-2.5 p-3 rounded-xl bg-ivory-50 border border-[#E5DFD3] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          disabled={editRole.id === 'admin'}
                          checked={checked}
                          onChange={() => toggleRolePermission(perm.id)}
                          className="mt-0.5 accent-navy-900"
                        />
                        <div className="leading-tight">
                          <span className="text-xs font-bold text-navy-900 block">{perm.label}</span>
                          <span className="text-[11px] text-ink-500">{perm.description}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEAE0]">
                <button
                  type="button"
                  onClick={() => setEditRole(null)}
                  className="px-4 py-2 rounded-xl border border-[#DDD6C7] text-xs font-bold text-ink-500 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Role</span>
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {staffRoles.map((role) => (
              <div
                key={role.id}
                className="bg-white rounded-2xl border border-[#E5DFD3] p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-editorial text-lg font-semibold text-navy-900">
                        {role.name}
                      </h3>
                      {role.isSystem && (
                        <span className="px-2 py-0.5 rounded-full bg-ivory-100 text-ink-500 text-[10px] font-bold uppercase">
                          Built-in
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-500 mt-0.5">{role.description}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditRole(JSON.parse(JSON.stringify(role)))}
                      className="p-1.5 rounded-lg border border-[#DDD6C7] text-navy-900 cursor-pointer"
                      title="Edit role permissions"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {!role.isSystem && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Delete custom role "${role.name}"?`)) return;
                          try {
                            await deleteRole(role.id);
                            notify(`Deleted role "${role.name}".`);
                          } catch (err) {
                            notify(err instanceof Error ? err.message : 'Cannot delete role (it may still be assigned to a user).', 'error');
                          }
                        }}
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 cursor-pointer"
                        title="Delete custom role"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#F3EFE6]">
                  {role.permissions.map((perm) => {
                    const label = PERMISSION_META.find((m) => m.id === perm)?.label ?? perm;
                    return (
                      <span
                        key={perm}
                        className="px-2.5 py-0.5 rounded-full bg-navy-900/6 text-navy-900 text-[10px] font-bold"
                      >
                        {label}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
