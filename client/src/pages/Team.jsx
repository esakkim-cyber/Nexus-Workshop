import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { RefreshCw, Search, ShieldCheck, UserCog, Users } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Spinner from '../components/Spinner';
import Reveal from '../components/Reveal';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import * as userService from '../services/userService';
import { ROLES } from '../utils/constants';
import { formatDate } from '../utils/format';

const ROLE_BADGE = {
  [ROLES.ADMIN]:
    'bg-brand-50 text-brand-700 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30',
  [ROLES.MEMBER]:
    'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
};

export default function Team() {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [busyId, setBusyId] = useState(null);

  const debouncedSearch = useDebounce(search, 350);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (roleFilter) params.role = roleFilter;
      const res = await userService.listUsers(params);
      setUsers(res.data.users);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, roleFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const adminCount = useMemo(
    () => users.filter((u) => u.role === ROLES.ADMIN).length,
    [users]
  );

  const handleRoleChange = async (target, nextRole) => {
    if (target.role === nextRole) return;
    setBusyId(target._id);
    try {
      await userService.updateUserRole(target._id, nextRole);
      toast.success(`${target.fullName} is now a ${nextRole}`);
      await loadUsers();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleActiveToggle = async (target) => {
    setBusyId(target._id);
    try {
      await userService.updateUser(target._id, { isActive: !target.isActive });
      toast.success(`${target.fullName} was ${target.isActive ? 'deactivated' : 'reactivated'}`);
      await loadUsers();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Team Members"
        subtitle="Manage workspace members, their roles and account status."
        actions={
          <button type="button" onClick={loadUsers} className="btn-secondary" disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        }
      />

      <Reveal className="grid gap-4 sm:grid-cols-3">
        <div className="card glass-sheen flex items-center gap-3 p-4">
          <span className="tile h-10 w-10 text-brand-600 dark:text-brand-300">
            <Users className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total users</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">{users.length}</p>
          </div>
        </div>
        <div className="card glass-sheen flex items-center gap-3 p-4">
          <span className="tile h-10 w-10 text-emerald-600 dark:text-emerald-300">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Administrators</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">{adminCount}</p>
          </div>
        </div>
        <div className="card glass-sheen flex items-center gap-3 p-4">
          <span className="tile h-10 w-10 text-slate-600 dark:text-slate-300">
            <UserCog className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Members</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">{users.length - adminCount}</p>
          </div>
        </div>
      </Reveal>

      <Reveal delay={80} className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/50 p-4 dark:border-white/10 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-9"
              placeholder="Search by name or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search users"
            />
          </div>
          <select
            className="input sm:max-w-[180px]"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            aria-label="Filter by role"
          >
            <option value="">All roles</option>
            <option value={ROLES.ADMIN}>Administrators</option>
            <option value={ROLES.MEMBER}>Members</option>
          </select>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={loadUsers} />
        ) : loading ? (
          <div className="flex items-center justify-center gap-2 px-6 py-16 text-sm text-slate-500 dark:text-slate-400">
            <Spinner /> Loading team…
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No users found"
            description="Try adjusting your search or role filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/40 dark:divide-white/10">
              <thead className="bg-white/40 dark:bg-white/[0.05]">
                <tr>
                  {['Member', 'Role', 'Status', 'Joined', 'Actions'].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/40 dark:divide-white/10">
                {users.map((member) => {
                  const isSelf = member._id === currentUser?._id;
                  const busy = busyId === member._id;
                  return (
                    <tr key={member._id} className="transition hover:bg-white/40 dark:hover:bg-white/[0.06]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={member.fullName} src={member.avatarUrl} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                              {member.fullName}
                              {isSelf && (
                                <span className="ml-2 text-xs font-normal text-slate-400">(you)</span>
                              )}
                            </p>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${ROLE_BADGE[member.role]}`}
                        >
                          {member.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                            member.isActive
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              member.isActive ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                          {member.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                        {formatDate(member.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            className="input w-28 py-1.5 text-xs"
                            value={member.role}
                            disabled={busy || isSelf}
                            onChange={(event) => handleRoleChange(member, event.target.value)}
                            title={isSelf ? 'You cannot change your own role' : 'Change role'}
                            aria-label={`Change role for ${member.fullName}`}
                          >
                            <option value={ROLES.MEMBER}>Member</option>
                            <option value={ROLES.ADMIN}>Admin</option>
                          </select>
                          <button
                            type="button"
                            className={member.isActive ? 'btn-ghost text-rose-600 dark:text-rose-400' : 'btn-ghost'}
                            disabled={busy || isSelf}
                            onClick={() => handleActiveToggle(member)}
                            title={isSelf ? 'You cannot deactivate yourself' : undefined}
                          >
                            {busy ? <Spinner /> : member.isActive ? 'Deactivate' : 'Reactivate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Reveal>

      <p className="text-xs text-slate-400 dark:text-slate-500">
        New accounts register as Members. Promote trusted people to Administrator to give them full
        task and team management access. Role changes are audited by the backend, which prevents
        removing the final administrator.
      </p>
    </div>
  );
}
