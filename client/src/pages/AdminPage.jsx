import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import api from '../utils/api';

const STATUSES = ['Pending', 'Qualified', 'Review Required', 'Converted', 'Rejected'];

const StatCard = ({ label, value, sub, colour, icon }) => (
  <div className="card flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl ${colour} flex items-center justify-center shrink-0`}>{icon}</div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-navy-900 leading-tight">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

function EditModal({ referral, onClose, onSave }) {
  const [form, setForm] = useState({
    status: referral.status,
    internalNotes: referral.internalNotes || '',
    feeAmount: referral.feeAmount || '',
  });
  const [saving, setSaving] = useState(false);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put(`/admin/referrals/${referral.id}`, form);
      onSave(data);
      toast.success('Referral updated');
      onClose();
    } catch {
      toast.error('Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg"
      >
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-navy-900">Edit Referral</h2>
              <p className="text-sm text-gray-500 font-mono mt-0.5">{referral.referralNumber}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Client summary */}
          <div className="bg-gray-50 rounded-xl p-4 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <div><span className="text-gray-400">Client:</span> <span className="font-medium">{referral.clientFullName}</span></div>
              <div><span className="text-gray-400">Vehicle:</span> <span className="font-medium">{referral.vehicleReg}</span></div>
              <div><span className="text-gray-400">Introducer:</span> <span className="font-medium">{referral.introducer?.businessName}</span></div>
              <div><span className="text-gray-400">Verdict:</span> <span className="font-medium">{referral.eligibilityVerdict}</span></div>
            </div>
          </div>

          <div>
            <label className="label">Status</label>
            <select name="status" value={form.status} onChange={handle} className="input-field">
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {form.status === 'Converted' && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
              <label className="label">Fee Amount (£)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">£</span>
                <input type="number" name="feeAmount" value={form.feeAmount} onChange={handle} placeholder="0.00" step="0.01" min="0" className="input-field pl-7" />
              </div>
              <p className="text-xs text-gray-400 mt-1">This will be added to the introducer's total earnings.</p>
            </motion.div>
          )}

          <div>
            <label className="label">Internal Notes</label>
            <textarea
              name="internalNotes"
              value={form.internalNotes}
              onChange={handle}
              rows={4}
              placeholder="Add internal notes visible only to admins..."
              className="input-field resize-none"
            />
          </div>
        </div>

        <div className="p-6 pt-0 flex gap-3">
          <button onClick={onClose} className="btn-outline flex-1">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
            {saving && <div className="w-4 h-4 border-2 border-navy-900 border-t-transparent rounded-full animate-spin" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function ReferralDetailModal({ referral, onClose }) {
  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-GB') : 'N/A';
  const yesno = (v) => v ? 'Yes' : 'No';

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-2xl my-4"
      >
        <div className="bg-navy-900 rounded-t-2xl p-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-yellow-500">Referral Detail</h2>
            <p className="text-gray-300 text-sm font-mono mt-1">{referral.referralNumber}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
          <Section title="Introducer">
            <Row label="Business" value={referral.introducer?.businessName} />
            <Row label="Contact" value={referral.introducer?.contactName} />
            <Row label="Email" value={referral.introducer?.user?.email} />
          </Section>

          <Section title="Accident Details">
            <Row label="Date" value={formatDate(referral.accidentDate)} />
            <Row label="Client at Fault" value={yesno(referral.clientAtFault)} />
            <Row label="Third Party Reg" value={referral.thirdPartyReg} />
            <Row label="Third Party Insurer" value={referral.thirdPartyInsurer} />
            <Row label="Police Report" value={yesno(referral.policeReport)} />
            {referral.policeReference && <Row label="Police Ref" value={referral.policeReference} />}
            <Row label="Description" value={referral.accidentDescription} full />
          </Section>

          <Section title="Client Details">
            <Row label="Full Name" value={referral.clientFullName} />
            <Row label="DOB" value={formatDate(referral.clientDob)} />
            <Row label="Address" value={referral.clientAddress} />
            <Row label="Phone" value={referral.clientPhone} />
            <Row label="Email" value={referral.clientEmail} />
            <Row label="Has Vehicle" value={yesno(referral.hasVehicle)} />
            <Row label="Driveable" value={yesno(referral.vehicleDriveable)} />
            <Row label="Comprehensive" value={yesno(referral.hasComprehensive)} />
            <Row label="Courtesy Car" value={yesno(referral.hasCourtesyCar)} />
          </Section>

          <Section title="Vehicle Details">
            <Row label="Registration" value={referral.vehicleReg} />
            <Row label="Make" value={referral.vehicleMake} />
            <Row label="Model" value={referral.vehicleModel} />
            <Row label="Year" value={referral.vehicleYear} />
            <Row label="Recovered" value={yesno(referral.vehicleRecovered)} />
            <Row label="Damage" value={referral.damageDescription} full />
          </Section>

          <Section title="Eligibility">
            <Row label="Score" value={`${referral.eligibilityScore}/10`} />
            <Row label="Verdict" value={referral.eligibilityVerdict} />
            <Row label="Status" value={referral.status} />
            {referral.feeAmount && <Row label="Fee" value={`£${referral.feeAmount.toFixed(2)}`} />}
            {referral.internalNotes && <Row label="Notes" value={referral.internalNotes} full />}
          </Section>

          {referral.pdfPath && (
            <a
              href={`/pdfs/${referral.pdfPath}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex items-center gap-2 justify-center w-full"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              Download Referral PDF
            </a>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide mb-3 flex items-center gap-2">
        <span className="w-1 h-4 bg-yellow-500 rounded-full inline-block" />
        {title}
      </h3>
      <div className="bg-gray-50 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">{children}</div>
    </div>
  );
}

function Row({ label, value, full }) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <span className="text-xs text-gray-400 uppercase tracking-wide font-medium">{label}</span>
      <p className="text-sm text-gray-800 font-medium mt-0.5">{value || 'N/A'}</p>
    </div>
  );
}

export default function AdminPage() {
  const [referrals, setReferrals] = useState([]);
  const [introducers, setIntroducers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('referrals');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, refRes, introRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get(`/admin/referrals?status=${statusFilter === 'all' ? '' : statusFilter}&page=${page}`),
        api.get('/admin/introducers'),
      ]);
      setStats(statsRes.data);
      setReferrals(refRes.data.referrals);
      setTotal(refRes.data.total);
      setIntroducers(introRes.data);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleSave = (updated) => {
    setReferrals(rs => rs.map(r => r.id === updated.id ? updated : r));
    fetchAll();
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-navy-900" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
            </div>
            <h1 className="text-2xl font-bold text-navy-900">Admin Panel</h1>
          </div>
          <p className="text-gray-500">AutoClaimBridge Operations Dashboard</p>
        </motion.div>

        {/* Stats */}
        {stats && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <StatCard label="Total Referrals" value={stats.totalReferrals} colour="bg-navy-900" icon={<svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>} />
            <StatCard label="Qualified" value={stats.qualifiedCount} colour="bg-green-600" icon={<svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>} />
            <StatCard label="Converted" value={stats.convertedCount} colour="bg-blue-600" icon={<svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>} />
            <StatCard label="Introducers" value={stats.totalIntroducers} colour="bg-purple-600" icon={<svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>} />
            <StatCard label="Total Fees Paid" value={`£${(stats.totalEarnings || 0).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`} sub="converted cases" colour="bg-yellow-500" icon={<svg className="w-6 h-6 text-navy-900" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>} />
          </motion.div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          {['referrals', 'introducers'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 text-sm font-semibold transition-colors border-b-2 -mb-px ${
                activeTab === tab ? 'border-yellow-500 text-navy-900' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${activeTab === tab ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-500'}`}>
                {tab === 'referrals' ? total : introducers.length}
              </span>
            </button>
          ))}
        </div>

        {activeTab === 'referrals' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
            {/* Filters */}
            <div className="flex flex-wrap gap-2 mb-6">
              {['all', ...STATUSES].map(f => (
                <button
                  key={f}
                  onClick={() => { setStatusFilter(f); setPage(1); }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${
                    statusFilter === f ? 'bg-navy-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {f === 'all' ? 'All' : f}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-8 h-8 border-3 border-yellow-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="overflow-x-auto -mx-6 sm:mx-0">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      {['Ref ID', 'Introducer', 'Client', 'Accident', 'Status', 'Score', 'Fee', 'Actions'].map(h => (
                        <th key={h} className="text-left pb-3 px-2 font-medium text-gray-500 text-xs uppercase tracking-wide first:pl-6 sm:first:pl-0 last:text-right last:pr-6 sm:last:pr-0">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {referrals.map((r, i) => (
                        <motion.tr
                          key={r.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: i * 0.03 }}
                          className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                        >
                          <td className="py-3.5 px-2 pl-6 sm:pl-0">
                            <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded text-navy-900 font-medium">{r.referralNumber}</span>
                          </td>
                          <td className="py-3.5 px-2">
                            <div className="font-medium text-navy-900 text-xs">{r.introducer?.businessName}</div>
                            <div className="text-gray-400 text-xs">{r.introducer?.user?.email}</div>
                          </td>
                          <td className="py-3.5 px-2">
                            <div className="font-medium text-navy-900">{r.clientFullName}</div>
                            <div className="text-gray-400 text-xs">{r.vehicleReg}</div>
                          </td>
                          <td className="py-3.5 px-2 text-gray-500 text-xs">{formatDate(r.accidentDate)}</td>
                          <td className="py-3.5 px-2"><StatusBadge status={r.status} /></td>
                          <td className="py-3.5 px-2">
                            <div className="flex items-center gap-1.5">
                              <div className="w-12 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${r.eligibilityScore >= 7 ? 'bg-green-500' : r.eligibilityScore >= 4 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${(r.eligibilityScore / 10) * 100}%` }} />
                              </div>
                              <span className="text-xs text-gray-500">{r.eligibilityScore}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-2">
                            {r.feeAmount ? <span className="text-green-700 font-semibold text-sm">£{r.feeAmount.toFixed(2)}</span> : <span className="text-gray-300">—</span>}
                          </td>
                          <td className="py-3.5 px-2 pr-6 sm:pr-0 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => setViewing(r)}
                                className="text-xs text-gray-500 hover:text-navy-900 bg-gray-100 hover:bg-gray-200 px-2.5 py-1.5 rounded-lg transition-colors"
                              >
                                View
                              </button>
                              <button
                                onClick={() => setEditing(r)}
                                className="text-xs text-navy-900 bg-yellow-100 hover:bg-yellow-200 px-2.5 py-1.5 rounded-lg transition-colors font-medium"
                              >
                                Edit
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>

                {referrals.length === 0 && !loading && (
                  <div className="text-center py-12 text-gray-400">No referrals found</div>
                )}
              </div>
            )}

            {/* Pagination */}
            {total > 20 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">Showing {((page - 1) * 20) + 1}–{Math.min(page * 20, total)} of {total}</p>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-outline py-1.5 px-4 text-sm disabled:opacity-30">Previous</button>
                  <button onClick={() => setPage(p => p + 1)} disabled={page * 20 >= total} className="btn-outline py-1.5 px-4 text-sm disabled:opacity-30">Next</button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'introducers' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
            <div className="overflow-x-auto -mx-6 sm:mx-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['Business', 'Contact', 'Type', 'Email', 'Referrals', 'Earnings', 'Joined'].map(h => (
                      <th key={h} className="text-left pb-3 px-2 font-medium text-gray-500 text-xs uppercase tracking-wide first:pl-6 sm:first:pl-0">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {introducers.map((intro, i) => (
                    <motion.tr key={intro.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="py-3.5 px-2 pl-6 sm:pl-0 font-medium text-navy-900">{intro.businessName}</td>
                      <td className="py-3.5 px-2 text-gray-600">{intro.contactName}</td>
                      <td className="py-3.5 px-2">
                        <span className="bg-navy-50 text-navy-700 text-xs px-2 py-1 rounded-full capitalize font-medium">
                          {intro.businessType}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-gray-500 text-xs">{intro.user?.email}</td>
                      <td className="py-3.5 px-2">
                        <span className="font-semibold text-navy-900">{intro._count?.referrals || 0}</span>
                      </td>
                      <td className="py-3.5 px-2">
                        <span className="font-semibold text-green-700">£{(intro.totalEarnings || 0).toFixed(2)}</span>
                      </td>
                      <td className="py-3.5 px-2 text-gray-400 text-xs">{formatDate(intro.user?.createdAt)}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
              {introducers.length === 0 && <div className="text-center py-12 text-gray-400">No introducers registered yet</div>}
            </div>
          </motion.div>
        )}
      </main>

      <AnimatePresence>
        {editing && <EditModal referral={editing} onClose={() => setEditing(null)} onSave={handleSave} />}
        {viewing && <ReferralDetailModal referral={viewing} onClose={() => setViewing(null)} />}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
