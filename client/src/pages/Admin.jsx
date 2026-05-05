import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, FileText, TrendingUp, CheckCircle2, Clock,
  Search, RefreshCw, Download, ChevronDown, X, Save,
  ShieldCheck, AlertTriangle
} from 'lucide-react';
import { format } from 'date-fns';
import api from '../lib/api';
import Navbar from '../components/Navbar';
import PageWrapper from '../components/PageWrapper';
import StatusBadge from '../components/StatusBadge';
import EligibilityBadge from '../components/EligibilityBadge';

const STATUSES = ['PENDING', 'QUALIFIED', 'CONVERTED', 'REJECTED'];

function AdminStat({ label, value, icon: Icon, sub }) {
  return (
    <div className="card flex items-center gap-4">
      <div className="p-3 bg-navy-50 rounded-xl">
        <Icon size={20} className="text-navy-700" />
      </div>
      <div>
        <p className="text-navy-500 text-xs font-medium">{label}</p>
        <p className="text-2xl font-bold text-navy-900">{value}</p>
        {sub && <p className="text-navy-400 text-xs">{sub}</p>}
      </div>
    </div>
  );
}

// ── Inline row editor ──────────────────────────────────────────────────────
function ReferralRow({ referral: initial, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [r, setR] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ status: initial.status, adminNotes: initial.adminNotes || '', feeAmount: initial.feeAmount || '' });

  const save = async () => {
    setSaving(true);
    try {
      const res = await api.patch(`/admin/referrals/${r.id}`, form);
      setR(res.data);
      onUpdate(res.data);
      setEditing(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <tr className="hover:bg-navy-50/50 transition-colors border-b border-navy-50">
        <td className="px-4 py-3">
          <span className="font-mono text-xs text-navy-700 font-semibold">{r.referralId}</span>
        </td>
        <td className="px-4 py-3">
          <p className="font-medium text-navy-900 text-sm">{r.clientName}</p>
          <p className="text-navy-400 text-xs">{r.accidentDate}</p>
        </td>
        <td className="px-4 py-3 hidden lg:table-cell">
          <p className="text-sm text-navy-800">{r.introducer?.businessName}</p>
          <p className="text-navy-400 text-xs">{r.introducer?.email}</p>
        </td>
        <td className="px-4 py-3 hidden md:table-cell">
          <span className="font-mono text-xs bg-navy-100 text-navy-700 px-2 py-0.5 rounded">{r.vehicleReg}</span>
        </td>
        <td className="px-4 py-3">
          <EligibilityBadge verdict={r.eligibilityVerdict} score={r.eligibilityScore} />
        </td>
        <td className="px-4 py-3">
          <StatusBadge status={r.status} />
        </td>
        <td className="px-4 py-3 hidden xl:table-cell">
          {r.feeAmount ? <span className="text-green-700 font-semibold text-sm">£{r.feeAmount.toFixed(2)}</span> : <span className="text-navy-300">—</span>}
        </td>
        <td className="px-4 py-3 text-right">
          <div className="flex items-center justify-end gap-2">
            {r.pdfPath && (
              <a href={`http://localhost:3001${r.pdfPath}`} target="_blank" rel="noreferrer"
                className="p-1.5 text-navy-400 hover:text-navy-700 hover:bg-navy-100 rounded-lg transition-colors">
                <Download size={14} />
              </a>
            )}
            <button
              onClick={() => setEditing((e) => !e)}
              className={`p-1.5 rounded-lg transition-colors ${editing ? 'bg-navy-900 text-white' : 'text-navy-400 hover:text-navy-700 hover:bg-navy-100'}`}
            >
              <ChevronDown size={14} className={`transition-transform ${editing ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </td>
      </tr>

      {/* Expandable editor row */}
      <AnimatePresence>
        {editing && (
          <tr>
            <td colSpan={8} className="p-0">
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="bg-navy-50 border-b border-navy-100 px-6 py-5">
                  <h4 className="text-sm font-semibold text-navy-700 mb-4">Edit Referral — {r.referralId}</h4>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="label text-xs">Status</label>
                      <select
                        className="input text-sm"
                        value={form.status}
                        onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label text-xs">Commission Fee (£)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className="input text-sm"
                        placeholder="e.g. 200.00"
                        value={form.feeAmount}
                        onChange={(e) => setForm((f) => ({ ...f, feeAmount: e.target.value }))}
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className="label text-xs">Admin Notes</label>
                      <textarea
                        className="input text-sm min-h-[80px] resize-y"
                        placeholder="Internal notes…"
                        value={form.adminNotes}
                        onChange={(e) => setForm((f) => ({ ...f, adminNotes: e.target.value }))}
                      />
                    </div>
                  </div>

                  {/* Full details panel */}
                  <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                    {[
                      ['Client', r.clientName],
                      ['DOB', r.clientDob],
                      ['Client Email', r.clientEmail],
                      ['Client Phone', r.clientPhone],
                      ['At Fault', r.clientAtFault ? 'Yes' : 'No'],
                      ['Police Report', r.policeReport ? `Yes – ${r.policeRef || 'ref N/A'}` : 'No'],
                      ['Vehicle', `${r.vehicleMake} ${r.vehicleModel} ${r.vehicleYear}`],
                      ['Driveable', r.vehicleDriveable ? 'Yes' : 'No'],
                      ['Comprehensive', r.hasComprehensive ? 'Yes' : 'No'],
                      ['Courtesy Car', r.hasCourtesyCar ? 'Yes' : 'No'],
                    ].map(([label, val]) => (
                      <div key={label} className="bg-white rounded-lg px-3 py-2 border border-navy-100">
                        <p className="text-navy-400 mb-0.5">{label}</p>
                        <p className="text-navy-800 font-medium">{val}</p>
                      </div>
                    ))}
                  </div>

                  <p className="mt-3 text-navy-500 text-xs italic bg-white rounded-lg px-3 py-2 border border-navy-100">
                    <strong>Accident:</strong> {r.accidentDescription}
                  </p>
                  {r.damageDescription && (
                    <p className="mt-2 text-navy-500 text-xs italic bg-white rounded-lg px-3 py-2 border border-navy-100">
                      <strong>Damage:</strong> {r.damageDescription}
                    </p>
                  )}

                  <div className="flex justify-end gap-3 mt-4">
                    <button onClick={() => setEditing(false)} className="btn-ghost text-sm">
                      <X size={14} /> Cancel
                    </button>
                    <button onClick={save} disabled={saving} className="btn-secondary text-sm">
                      {saving ? 'Saving…' : <><Save size={14} /> Save Changes</>}
                    </button>
                  </div>
                </div>
              </motion.div>
            </td>
          </tr>
        )}
      </AnimatePresence>
    </>
  );
}

// ── Main Admin page ────────────────────────────────────────────────────────
export default function Admin() {
  const [stats, setStats] = useState(null);
  const [referrals, setReferrals] = useState([]);
  const [introducers, setIntroducers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [activeTab, setActiveTab] = useState('referrals');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (search) params.search = search;
      const [statsRes, refRes, intRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/referrals', { params }),
        api.get('/admin/introducers'),
      ]);
      setStats(statsRes.data);
      setReferrals(refRes.data);
      setIntroducers(intRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleUpdate = (updated) => {
    setReferrals((prev) => prev.map((r) => r.id === updated.id ? updated : r));
  };

  return (
    <div className="min-h-screen bg-navy-50">
      <Navbar />
      <PageWrapper>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-navy-900 rounded-xl flex items-center justify-center">
              <ShieldCheck size={20} className="text-yhire" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-navy-900">Admin Panel</h1>
              <p className="text-navy-500 text-sm">Manage all referrals and introducers</p>
            </div>
          </div>

          {/* Stats grid */}
          {stats && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <AdminStat label="Total Referrals" value={stats.total} icon={FileText} />
              <AdminStat label="Introducers" value={stats.introducers} icon={Users} />
              <AdminStat label="Converted" value={stats.converted} icon={CheckCircle2} sub={`${stats.pending} pending`} />
              <AdminStat
                label="Total Fees Paid"
                value={`£${(stats.totalFees || 0).toLocaleString('en-GB', { minimumFractionDigits: 0 })}`}
                icon={TrendingUp}
              />
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-1 mb-6 bg-navy-100 p-1 rounded-xl w-fit">
            {[{ id: 'referrals', label: 'Referrals', icon: FileText }, { id: 'introducers', label: 'Introducers', icon: Users }].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === t.id ? 'bg-white text-navy-900 shadow-sm' : 'text-navy-500 hover:text-navy-700'
                }`}
              >
                <t.icon size={15} /> {t.label}
              </button>
            ))}
          </div>

          {/* ── REFERRALS TAB ──────────────────────────────────────────────── */}
          {activeTab === 'referrals' && (
            <div className="card p-0 overflow-hidden">
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center px-5 py-4 border-b border-navy-100">
                <div className="relative flex-1 max-w-sm">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" />
                  <input
                    className="input pl-9 text-sm py-2"
                    placeholder="Search by ref ID, client, reg…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="flex gap-1 flex-wrap">
                  {['ALL', ...STATUSES].map((s) => (
                    <button
                      key={s}
                      onClick={() => setStatusFilter(s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        statusFilter === s ? 'bg-navy-900 text-white' : 'text-navy-500 hover:bg-navy-100'
                      }`}
                    >
                      {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
                <button onClick={fetchAll} className="p-2 rounded-lg hover:bg-navy-100 text-navy-400 hover:text-navy-700 transition-colors">
                  <RefreshCw size={15} />
                </button>
              </div>

              {loading ? (
                <div className="py-16 text-center text-navy-400 text-sm">Loading…</div>
              ) : referrals.length === 0 ? (
                <div className="py-16 text-center">
                  <AlertTriangle size={32} className="mx-auto text-navy-200 mb-3" />
                  <p className="text-navy-500">No referrals found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-navy-50 border-b border-navy-100">
                        {['Ref ID', 'Client', 'Introducer', 'Vehicle', 'Eligibility', 'Status', 'Fee', 'Actions'].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase tracking-wide first:pl-4 last:text-right last:pr-4">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {referrals.map((r) => (
                        <ReferralRow key={r.id} referral={r} onUpdate={handleUpdate} />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── INTRODUCERS TAB ────────────────────────────────────────────── */}
          {activeTab === 'introducers' && (
            <div className="card p-0 overflow-hidden">
              <div className="px-5 py-4 border-b border-navy-100">
                <h2 className="text-base font-semibold text-navy-900">All Introducers</h2>
              </div>
              {loading ? (
                <div className="py-16 text-center text-navy-400 text-sm">Loading…</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-navy-50 border-b border-navy-100">
                        {['Business', 'Contact', 'Type', 'Joined', 'Referrals', 'Converted', 'Earnings'].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase tracking-wide">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-navy-50">
                      {introducers.map((u) => (
                        <tr key={u.id} className="hover:bg-navy-50/50 transition-colors">
                          <td className="px-4 py-3">
                            <p className="font-semibold text-navy-900">{u.businessName}</p>
                            <p className="text-navy-400 text-xs">{u.email}</p>
                          </td>
                          <td className="px-4 py-3 text-navy-700">{u.contactName}</td>
                          <td className="px-4 py-3">
                            <span className="badge-grey">{u.businessType}</span>
                          </td>
                          <td className="px-4 py-3 text-navy-500 text-xs">
                            {format(new Date(u.createdAt), 'dd MMM yyyy')}
                          </td>
                          <td className="px-4 py-3 font-semibold text-navy-900">{u.totalReferrals}</td>
                          <td className="px-4 py-3 font-semibold text-green-700">{u.converted}</td>
                          <td className="px-4 py-3 font-bold text-navy-900">
                            {u.earnings > 0 ? `£${u.earnings.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </PageWrapper>
    </div>
  );
}
