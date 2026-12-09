import { useEffect, useState } from 'react';
import { Users, Clock3, Plus, Trash2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { documentsApi } from '../api/documentsApi';
import MobilePageHeader from '../../components/MobilePageHeader';

const teams = ['SALES', 'PURCHASE', 'REWORK', 'REJECTION', 'RETURN', 'OTHER', 'ACCOUNT'];

export default function SettingsPage() {
  const [members, setMembers] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [user, setUser] = useState('');
  const [team, setTeam] = useState('SALES');
  const [head, setHead] = useState(false);
  const [canUpload, setCanUpload] = useState(true);
  const [policyTeam, setPolicyTeam] = useState('SALES');
  const [hours, setHours] = useState(24);
  const [enabled, setEnabled] = useState(true);
  const [policyUser, setPolicyUser] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [m, p] = await Promise.all([documentsApi.memberships(), documentsApi.policies()]);
      setMembers(m.results || m);
      setPolicies(p.results || p);
    } catch (e) {
      toast.error(e.response?.data?.detail || 'You do not have permission to manage document settings.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function add() {
    if (!user.trim()) return toast.error('Enter the user ID');
    try {
      await documentsApi.addMembership({
        user: Number(user),
        team,
        is_account_head: head,
        can_upload: canUpload,
        is_active: true,
      });
      toast.success('Team member added');
      setUser('');
      load();
    } catch (e) {
      toast.error(e.response?.data?.user?.[0] || e.response?.data?.detail || 'Unable to add member');
    }
  }

  async function toggle(m, key) {
    try {
      await documentsApi.updateMembership(m.id, { [key]: !m[key] });
      toast.success('Membership updated');
      load();
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Update failed');
    }
  }

  async function remove(m) {
    if (!confirm('Remove this team membership?')) return;
    try {
      await documentsApi.deleteMembership(m.id);
      toast.success('Membership removed');
      load();
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Remove failed');
    }
  }

  async function savePolicy() {
    try {
      await documentsApi.savePolicy({
        team: policyTeam,
        user: policyUser ? Number(policyUser) : null,
        allowed_hours: Number(hours),
        employee_can_replace: enabled,
      });
      toast.success('Replacement policy saved');
      setPolicyUser('');
      load();
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Unable to save policy');
    }
  }

  return (
    <div className="space-y-5">
      <MobilePageHeader title = "Access Control"/>
     
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs font-medium">
          <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
          <span>Loading settings…</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Team Memberships */}
          <section className="lg:col-span-7 bg-white border border-slate-200/80 rounded-lg p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Team Membership</h2>
                <p className="text-xs text-slate-500">Use the existing Makpower numeric user ID</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">User ID</label>
                <input
                  value={user}
                  onChange={(e) => setUser(e.target.value)}
                  placeholder="Enter numeric user ID"
                  inputMode="numeric"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200/90 bg-slate-50/70 text-xs sm:text-[13px] font-medium text-slate-800 focus:bg-white focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Team</label>
                <select
                  value={team}
                  onChange={(e) => {
                    setTeam(e.target.value);
                    if (e.target.value !== 'ACCOUNT') setHead(false);
                  }}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200/90 bg-slate-50/70 text-xs sm:text-[13px] font-medium text-slate-800 focus:bg-white focus:border-blue-500 outline-none"
                >
                  {teams.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={canUpload}
                  onChange={(e) => setCanUpload(e.target.checked)}
                  className="w-4 h-4 rounded accent-blue-600"
                />
                <span>Can upload documents</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={head}
                  disabled={team !== 'ACCOUNT'}
                  onChange={(e) => setHead(e.target.checked)}
                  className="w-4 h-4 rounded accent-blue-600 disabled:opacity-40"
                />
                <span className={team !== 'ACCOUNT' ? 'text-slate-400' : ''}>Account Head</span>
              </label>
            </div>

            <button
              onClick={add}
              className="tap-feedback inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3.5 py-2 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Membership</span>
            </button>

            <div className="pt-3 border-t border-slate-100 divide-y divide-slate-100">
              {members.map((m) => (
                <div key={m.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 border border-blue-100 font-semibold text-xs flex items-center justify-center shrink-0">
                      {(m.user_name || 'U').slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate">
                        {m.user_name || `User ${m.user}`}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {m.team}
                        {m.is_account_head ? ' · Account Head' : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      onClick={() => toggle(m, 'is_active')}
                      className={`tap-feedback px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                        m.is_active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                          : 'bg-amber-50 text-amber-700 border-amber-200/80'
                      }`}
                    >
                      {m.is_active ? 'Active' : 'Inactive'}
                    </button>
                    <button
                      onClick={() => toggle(m, 'can_upload')}
                      className={`tap-feedback px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                        m.can_upload
                          ? 'bg-blue-50 text-blue-700 border-blue-200/80'
                          : 'bg-slate-100 text-slate-600 border-slate-200/80'
                      }`}
                    >
                      Upload: {m.can_upload ? 'Yes' : 'No'}
                    </button>
                    <button
                      onClick={() => remove(m)}
                      title="Remove membership"
                      className="tap-feedback p-1 rounded-md text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {!members.length && (
                <div className="py-6 text-center text-xs text-slate-400">
                  No team memberships found.
                </div>
              )}
            </div>
          </section>

          {/* Replacement Policies */}
          <section className="lg:col-span-5 bg-white border border-slate-200/80 rounded-lg p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock3 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Replacement Policy</h2>
                <p className="text-xs text-slate-500">
                  Set team defaults or override a single employee
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Team</label>
                <select
                  value={policyTeam}
                  onChange={(e) => setPolicyTeam(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200/90 bg-slate-50/70 text-xs sm:text-[13px] font-medium text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                >
                  {teams
                    .filter((t) => t !== 'ACCOUNT')
                    .map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Employee User ID <span className="text-slate-400">(Optional)</span>
                </label>
                <input
                  value={policyUser}
                  onChange={(e) => setPolicyUser(e.target.value)}
                  placeholder="Leave blank for team default"
                  inputMode="numeric"
                  className="w-full h-9 px-3 rounded-lg border border-slate-200/90 bg-slate-50/70 text-xs sm:text-[13px] font-medium text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Allowed Window (Hours)
                </label>
                <input
                  type="number"
                  min="0"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200/90 bg-slate-50/70 text-xs sm:text-[13px] font-medium text-slate-800 outline-none focus:bg-white focus:border-blue-500"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                  className="w-4 h-4 rounded accent-blue-600"
                />
                <span>Employees can replace pages within this window</span>
              </label>
            </div>

            <button
              onClick={savePolicy}
              className="tap-feedback w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium py-2.5 px-4 rounded-lg"
            >
              Save Policy
            </button>

            <div className="pt-3 border-t border-slate-100 divide-y divide-slate-100">
              {policies.map((p) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-semibold text-slate-800">
                      {p.team} {p.user ? `· User ${p.user}` : '· Team default'}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {p.employee_can_replace ? `${p.allowed_hours} hour window` : 'Replacement disabled'}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                      p.employee_can_replace
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                        : 'bg-slate-100 text-slate-600 border-slate-200/80'
                    }`}
                  >
                    {p.employee_can_replace ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              ))}
              {!policies.length && (
                <div className="py-4 text-center text-xs text-slate-400">
                  No custom policies. Default backend rule is 24 hours.
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
