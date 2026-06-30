import React, { useEffect, useState, useMemo } from 'react';
import { Trash2, UserX, UserCheck, Users } from 'lucide-react';
import adminService from '../../services/adminService';
import type { User } from '../../types';
import Card from '../../components/ui/Card';
import SearchBar from '../../components/ui/SearchBar';
import { RoleBadge, ActiveBadge } from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Avatar from '../../components/ui/Avatar';
import { useToast } from '../../hooks/useToast';
import ToastContainer from '../../components/ui/Toast';
import { StatCard } from '../../components/ui/Card';
import Select from '../../components/ui/Select';

const PAGE_SIZE = 10;

const ROLE_OPTIONS = [
  { value: '', label: 'All Roles' },
  { value: 'USER', label: 'User' },
  { value: 'ADMIN', label: 'Admin' },
];

type ActionType = 'enable' | 'disable' | 'delete';

interface PendingAction {
  user: User;
  type: ActionType;
}

export default function AdminUsersPage() {
  const { toasts, addToast, removeToast } = useToast();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [isActing, setIsActing] = useState(false);

  const fetchUsers = () => {
    setLoading(true);
    setError('');
    adminService
      .getAllUsers()
      .then(setUsers)
      .catch(() => setError('Failed to load users.'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchUsers, []);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchSearch =
        !search ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase());
      const matchRole = !roleFilter || u.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [users, search, roleFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const totalUsers = users.filter((u) => u.role === 'USER').length;
  const totalAdmins = users.filter((u) => u.role === 'ADMIN').length;
  const activeUsers = users.filter((u) => u.active).length;
  const disabledUsers = users.filter((u) => !u.active).length;

  const handleAction = async () => {
    if (!pendingAction) return;
    setIsActing(true);
    const { user, type } = pendingAction;
    try {
      if (type === 'enable') {
        await adminService.enableUser(user.id);
        addToast(`${user.email} has been enabled`, 'success');
      } else if (type === 'disable') {
        await adminService.disableUser(user.id);
        addToast(`${user.email} has been disabled`, 'info');
      } else {
        await adminService.deleteUser(user.id);
        addToast(`${user.email} has been deleted`, 'success');
      }
      fetchUsers();
    } catch {
      addToast(`Failed to ${type} user`, 'error');
    } finally {
      setIsActing(false);
      setPendingAction(null);
    }
  };

  const actionConfig: Record<ActionType, { title: string; message: (u: User) => string; label: string; variant: 'danger' | 'warning' }> = {
    enable: {
      title: 'Enable User',
      message: (u) => `Enable account for ${u.email}?`,
      label: 'Enable',
      variant: 'warning',
    },
    disable: {
      title: 'Disable User',
      message: (u) => `Disable account for ${u.email}? They won't be able to log in.`,
      label: 'Disable',
      variant: 'warning',
    },
    delete: {
      title: 'Delete User',
      message: (u) => `Permanently delete ${u.email}? This cannot be undone.`,
      label: 'Delete',
      variant: 'danger',
    },
  };

  if (loading) return <LoadingSpinner text="Loading users…" />;
  if (error) return <ErrorState message={error} onRetry={fetchUsers} />;

  return (
    <>
      <div className="space-y-5 max-w-7xl mx-auto">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage all registered users</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Users" value={totalUsers} icon={<Users className="h-5 w-5" />} color="blue" />
          <StatCard title="Admins" value={totalAdmins} icon={<Users className="h-5 w-5" />} color="purple" />
          <StatCard title="Active Accounts" value={activeUsers} icon={<UserCheck className="h-5 w-5" />} color="green" />
          <StatCard title="Disabled Accounts" value={disabledUsers} icon={<UserX className="h-5 w-5" />} color="red" />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1); }}
            placeholder="Search by name or email…"
            className="flex-1"
          />
          <Select
            options={ROLE_OPTIONS}
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
            className="sm:w-40"
          />
        </div>

        <Card padding="none">
          {paginated.length === 0 ? (
            <EmptyState
              icon={<Users className="h-8 w-8 text-slate-400" />}
              title="No users found"
              description="Try adjusting your search or filters."
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs font-medium text-slate-500 uppercase tracking-wide bg-slate-50 border-b border-slate-200">
                      <th className="px-5 py-3 text-left">User</th>
                      <th className="px-5 py-3 text-left">Email</th>
                      <th className="px-5 py-3 text-left">Role</th>
                      <th className="px-5 py-3 text-left">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginated.map((u) => {
                      const fullName = `${u.firstName} ${u.lastName}`;
                      return (
                        <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <Avatar name={fullName} size="sm" />
                              <span className="font-medium text-slate-900">{fullName}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-slate-600 max-w-[180px] truncate">
                            {u.email}
                          </td>
                          <td className="px-5 py-3.5">
                            <RoleBadge role={u.role} />
                          </td>
                          <td className="px-5 py-3.5">
                            <ActiveBadge active={u.active} />
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-end gap-1">
                              {u.active ? (
                                <button
                                  onClick={() => setPendingAction({ user: u, type: 'disable' })}
                                  className="p-1.5 rounded-lg text-slate-500 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                                  title="Disable user"
                                >
                                  <UserX className="h-4 w-4" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => setPendingAction({ user: u, type: 'enable' })}
                                  className="p-1.5 rounded-lg text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                                  title="Enable user"
                                >
                                  <UserCheck className="h-4 w-4" />
                                </button>
                              )}
                              <button
                                onClick={() => setPendingAction({ user: u, type: 'delete' })}
                                className="p-1.5 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                                title="Delete user"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-4 border-t border-slate-100">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                  totalItems={filtered.length}
                  pageSize={PAGE_SIZE}
                />
              </div>
            </>
          )}
        </Card>
      </div>

      {pendingAction && (
        <ConfirmDialog
          isOpen
          onClose={() => setPendingAction(null)}
          onConfirm={handleAction}
          title={actionConfig[pendingAction.type].title}
          message={actionConfig[pendingAction.type].message(pendingAction.user)}
          confirmLabel={actionConfig[pendingAction.type].label}
          variant={actionConfig[pendingAction.type].variant}
          isLoading={isActing}
        />
      )}

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
