
import { useEffect, useMemo, useState } from 'react';
import {
  Users,
  Clock3,
  Plus,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import Select from 'react-select';
import toast from 'react-hot-toast';

import { documentsApi } from '../api/documentsApi';
import MobilePageHeader from '../../components/MobilePageHeader';
import { useCachedSSUsers } from '../../auth/useSS';

const teams = [
  'SALES',
  'PURCHASE',
  'REWORK',
  'REJECTION',
  'RETURN',
  'OTHER',
  'ACCOUNT',
];

// These roles must NOT appear in either searchable user dropdown.
const EXCLUDED_USER_ROLES = [
  'SS',
  'DS',
  'DLR',
  'CRM',
  'ADMIN',
  'EMP',
  'ASM',
];

// React Select styling
const userSelectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: 38,
    height: 38,
    borderRadius: 8,
    borderColor: state.isFocused ? '#3b82f6' : '#e2e8f0',
    backgroundColor: state.isFocused ? '#ffffff' : '#f8fafc',
    boxShadow: state.isFocused
      ? '0 0 0 1px #3b82f6'
      : 'none',
    '&:hover': {
      borderColor: '#93c5fd',
    },
    fontSize: 12,
    cursor: 'text',
  }),

  valueContainer: (base) => ({
    ...base,
    padding: '0 10px',
    minWidth: 0,
  }),

  input: (base) => ({
    ...base,
    color: '#334155',
    fontSize: 12,
    margin: 0,
    padding: 0,
  }),

  placeholder: (base) => ({
    ...base,
    color: '#94a3b8',
    fontSize: 12,
  }),

  singleValue: (base) => ({
    ...base,
    color: '#334155',
    fontSize: 12,
    fontWeight: 500,
  }),

  indicatorsContainer: (base) => ({
    ...base,
    height: 36,
  }),

  dropdownIndicator: (base) => ({
    ...base,
    padding: '0 7px',
    color: '#64748b',
  }),

  clearIndicator: (base) => ({
    ...base,
    padding: '0 5px',
  }),

  menu: (base) => ({
    ...base,
    zIndex: 9999,
    borderRadius: 8,
    overflow: 'hidden',
    fontSize: 12,
    boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
  }),

  menuPortal: (base) => ({
    ...base,
    zIndex: 99999,
  }),

  menuList: (base) => ({
    ...base,
    maxHeight: 230,
    padding: 4,
  }),

  option: (base, state) => ({
    ...base,
    padding: '8px 10px',
    borderRadius: 5,
    fontSize: 12,
    backgroundColor: state.isSelected
      ? '#dbeafe'
      : state.isFocused
        ? '#f1f5f9'
        : '#ffffff',
    color: '#334155',
    cursor: 'pointer',
    ':active': {
      backgroundColor: '#dbeafe',
    },
  }),
};

const getUserName = (user) => {
  return (
    user?.party_name ||
    user?.name ||
    user?.username ||
    `User ${user?.id}`
  );
};

const getUserOption = (user) => {
  const name = getUserName(user);
  const role = user?.role || 'N/A';
  const mobile = user?.mobile || '';

  return {
    value: user.id,
    label: `${name} ${role} ${mobile} ${user.id}`,
    user,
  };
};

const UserOptionLabel = ({ data }) => {
  const user = data.user;

  return (
    <div className="flex items-center justify-between gap-3 min-w-0">
      <div className="min-w-0">
        <div className="font-semibold text-slate-700 truncate">
          {getUserName(user)}
        </div>

        <div className="text-[10px] text-slate-400 mt-0.5">
          ID: {user.id}
          {user.mobile ? ` · ${user.mobile}` : ''}
        </div>
      </div>

      <span className="shrink-0 px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
        {user.role || 'N/A'}
      </span>
    </div>
  );
};

export default function SettingsPage() {
  const {
    data: usersData = [],
    isLoading: usersLoading,
  } = useCachedSSUsers();

  // Support both normal arrays and paginated API responses.
  const allUsers = Array.isArray(usersData)
    ? usersData
    : usersData?.results || [];

  // Filter excluded roles from BOTH dropdowns.
  const userOptions = useMemo(() => {
    return allUsers
      .filter((u) => {
        const role = String(u?.role || '').trim().toUpperCase();

        return (
          u?.id != null &&
          !EXCLUDED_USER_ROLES.includes(role)
        );
      })
      .map(getUserOption)
      .sort((a, b) =>
        getUserName(a.user).localeCompare(getUserName(b.user))
      );
  }, [allUsers]);

  const [members, setMembers] = useState([]);
  const [policies, setPolicies] = useState([]);

  const [user, setUser] = useState(null);
  const [team, setTeam] = useState('SALES');
  const [head, setHead] = useState(false);
  const [canUpload, setCanUpload] = useState(true);

  const [policyTeam, setPolicyTeam] = useState('SALES');
  const [hours, setHours] = useState(24);
  const [enabled, setEnabled] = useState(true);
  const [policyUser, setPolicyUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  async function load(showLoader = true) {
    if (showLoader) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }

    try {
      const [m, p] = await Promise.all([
        documentsApi.memberships(),
        documentsApi.policies(),
      ]);

      setMembers(m.results || m || []);
      setPolicies(p.results || p || []);
    } catch (e) {
      toast.error(
        e.response?.data?.detail ||
          'You do not have permission to manage document settings.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function add() {
    if (!user?.value) {
      return toast.error('Please select a user');
    }

    setAdding(true);

    try {
      await documentsApi.addMembership({
        user: Number(user.value),
        team,
        is_account_head: head,
        can_upload: canUpload,
        is_active: true,
      });

      toast.success('Team member added');

      setUser(null);
      setHead(false);
      setCanUpload(true);

      await load(false);
    } catch (e) {
      toast.error(
        e.response?.data?.user?.[0] ||
          e.response?.data?.detail ||
          'Unable to add member'
      );
    } finally {
      setAdding(false);
    }
  }

  async function toggle(m, key) {
    try {
      await documentsApi.updateMembership(m.id, {
        [key]: !m[key],
      });

      toast.success('Membership updated');
      await load(false);
    } catch (e) {
      toast.error(
        e.response?.data?.detail || 'Update failed'
      );
    }
  }

  async function remove(m) {
    if (!window.confirm('Remove this team membership?')) {
      return;
    }

    try {
      await documentsApi.deleteMembership(m.id);

      toast.success('Membership removed');
      await load(false);
    } catch (e) {
      toast.error(
        e.response?.data?.detail || 'Remove failed'
      );
    }
  }

  async function savePolicy() {
    if (hours === '' || Number(hours) < 0) {
      return toast.error('Enter a valid allowed window');
    }

    setSavingPolicy(true);

    try {
      await documentsApi.savePolicy({
        team: policyTeam,
        user: policyUser?.value
          ? Number(policyUser.value)
          : null,
        allowed_hours: Number(hours),
        employee_can_replace: enabled,
      });

      toast.success('Replacement policy saved');

      setPolicyUser(null);
      await load(false);
    } catch (e) {
      toast.error(
        e.response?.data?.detail ||
          'Unable to save policy'
      );
    } finally {
      setSavingPolicy(false);
    }
  }

  return (
    <div className="w-full min-w-0 space-y-4 sm:space-y-5">
      <MobilePageHeader title="Access Control" />

      {loading ? (
        <div className="min-h-[220px] flex flex-col items-center justify-center gap-2 text-slate-500 text-xs font-medium">
          <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
          <span>Loading settings…</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-start min-w-0">

          {/* TEAM MEMBERSHIP */}
          <section className="min-w-0 lg:col-span-7 bg-white border border-slate-200 rounded-lg p-3 sm:p-5 shadow-sm space-y-4">

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>

                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Team Membership
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Assign users to document teams
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => load(false)}
                disabled={refreshing}
                title="Refresh"
                className="p-2 rounded-md text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${
                    refreshing ? 'animate-spin' : ''
                  }`}
                />
              </button>
            </div>

            {/* Add Membership Form */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              <div className="min-w-0">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Search User
                </label>

                <Select
                  value={user}
                  onChange={setUser}
                  options={userOptions}
                  styles={userSelectStyles}
                  placeholder="Search by name, mobile or ID..."
                  isSearchable
                  isClearable
                  isLoading={usersLoading}
                  noOptionsMessage={() =>
                    usersLoading
                      ? 'Loading users...'
                      : 'No eligible users found'
                  }
                  formatOptionLabel={(option) => (
                    <UserOptionLabel data={option} />
                  )}
                  filterOption={(option, input) => {
                    const search = input.toLowerCase();
                    return option.label
                      .toLowerCase()
                      .includes(search);
                  }}
                  menuPortalTarget={document.body}
                  menuPosition="fixed"
                  className="text-xs"
                />
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Team
                </label>

                <select
                  value={team}
                  onChange={(e) => {
                    setTeam(e.target.value);

                    if (e.target.value !== 'ACCOUNT') {
                      setHead(false);
                    }
                  }}
                  className="w-full h-[38px] px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-[13px] font-medium text-slate-800 focus:bg-white focus:border-blue-500 outline-none"
                >
                  {teams.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={canUpload}
                  onChange={(e) =>
                    setCanUpload(e.target.checked)
                  }
                  className="w-4 h-4 rounded accent-blue-600"
                />
                <span>Can upload documents</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={head}
                  disabled={team !== 'ACCOUNT'}
                  onChange={(e) =>
                    setHead(e.target.checked)
                  }
                  className="w-4 h-4 rounded accent-blue-600 disabled:opacity-40"
                />
                <span
                  className={
                    team !== 'ACCOUNT'
                      ? 'text-slate-400'
                      : ''
                  }
                >
                  Account Head
                </span>
              </label>
            </div>

            <button
              type="button"
              onClick={add}
              disabled={adding || usersLoading}
              className="tap-feedback inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-medium px-4 py-2.5 rounded-lg transition-colors"
            >
              {adding ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}

              <span>
                {adding ? 'Adding...' : 'Add Membership'}
              </span>
            </button>

            {/* Membership List */}
            <div className="pt-3 border-t border-slate-100">

              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="text-xs font-semibold text-slate-700">
                  Team Members
                </h3>

                <span className="text-[11px] text-slate-400">
                  {members.length} members
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 border border-blue-100 font-semibold text-xs flex items-center justify-center shrink-0">
                        {(m.user_name || 'U')
                          .slice(0, 1)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-800 truncate">
                          {m.user_name || `User ${m.user}`}
                        </div>

                        <div className="text-[11px] text-slate-500">
                          {m.team}
                          {m.is_account_head
                            ? ' · Account Head'
                            : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap sm:justify-end">

                      <button
                        type="button"
                        onClick={() =>
                          toggle(m, 'is_active')
                        }
                        className={`tap-feedback px-2 py-1 rounded-full text-[11px] font-medium border ${
                          m.is_active
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {m.is_active
                          ? 'Active'
                          : 'Inactive'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          toggle(m, 'can_upload')
                        }
                        className={`tap-feedback px-2 py-1 rounded-full text-[11px] font-medium border ${
                          m.can_upload
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        Upload: {m.can_upload ? 'Yes' : 'No'}
                      </button>

                      <button
                        type="button"
                        onClick={() => remove(m)}
                        title="Remove membership"
                        className="tap-feedback p-1.5 rounded-md text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {!members.length && (
                  <div className="py-7 text-center text-xs text-slate-400">
                    No team memberships found.
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* REPLACEMENT POLICIES */}
          <section className="min-w-0 lg:col-span-5 bg-white border border-slate-200 rounded-lg p-3 sm:p-5 shadow-sm space-y-4">

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Clock3 className="w-4 h-4" />
              </div>

              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-slate-900">
                  Replacement Policy
                </h2>

                <p className="text-[11px] text-slate-500">
                  Set team defaults or override a single employee
                </p>
              </div>
            </div>

            <div className="space-y-3">

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Team
                </label>

                <select
                  value={policyTeam}
                  onChange={(e) =>
                    setPolicyTeam(e.target.value)
                  }
                  className="w-full h-[38px] px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-[13px] font-medium text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                >
                  {teams
                    .filter((t) => t !== 'ACCOUNT')
                    .map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                </select>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Employee
                  <span className="text-slate-400 ml-1">
                    (Optional)
                  </span>
                </label>

                <Select
                  value={policyUser}
                  onChange={setPolicyUser}
                  options={userOptions}
                  styles={userSelectStyles}
                  placeholder="Search employee or leave blank..."
                  isSearchable
                  isClearable
                  isLoading={usersLoading}
                  noOptionsMessage={() =>
                    usersLoading
                      ? 'Loading users...'
                      : 'No eligible users found'
                  }
                  formatOptionLabel={(option) => (
                    <UserOptionLabel data={option} />
                  )}
                  filterOption={(option, input) => {
                    const search = input.toLowerCase();
                    return option.label
                      .toLowerCase()
                      .includes(search);
                  }}
                  menuPortalTarget={document.body}
                  menuPosition="fixed"
                  className="text-xs"
                />

                <p className="text-[10px] text-slate-400 mt-1">
                  Leave empty to apply this policy to the entire team.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Allowed Window (Hours)
                </label>

                <input
                  type="number"
                  min="0"
                  value={hours}
                  onChange={(e) =>
                    setHours(e.target.value)
                  }
                  className="w-full h-[38px] px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs sm:text-[13px] font-medium text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                />
              </div>

              <label className="inline-flex items-start gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) =>
                    setEnabled(e.target.checked)
                  }
                  className="w-4 h-4 rounded accent-blue-600 shrink-0"
                />

                <span>
                  Employees can replace pages within this window
                </span>
              </label>
            </div>

            <button
              type="button"
              onClick={savePolicy}
              disabled={savingPolicy || usersLoading}
              className="tap-feedback w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-medium py-2.5 px-4 rounded-lg transition-colors"
            >
              {savingPolicy && (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              )}

              {savingPolicy
                ? 'Saving...'
                : 'Save Policy'}
            </button>

            {/* Existing Policies */}
            <div className="pt-3 border-t border-slate-100">

              <h3 className="text-xs font-semibold text-slate-700 mb-2">
                Existing Policies
              </h3>

              <div className="divide-y divide-slate-100">
                {policies.map((p) => (
                  <div
                    key={p.id}
                    className="py-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800">
                        {p.team}{' '}
                        {p.user
                          ? `· User ${p.user}`
                          : '· Team default'}
                      </div>

                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {p.employee_can_replace
                          ? `${p.allowed_hours} hour window`
                          : 'Replacement disabled'}
                      </div>
                    </div>

                    <span
                      className={`shrink-0 px-2 py-1 rounded-full text-[11px] font-medium border ${
                        p.employee_can_replace
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {p.employee_can_replace
                        ? 'Enabled'
                        : 'Disabled'}
                    </span>
                  </div>
                ))}

                {!policies.length && (
                  <div className="py-5 text-center text-xs text-slate-400">
                    No custom policies. Default backend rule is 24 hours.
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
