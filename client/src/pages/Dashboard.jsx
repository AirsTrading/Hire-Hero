import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  PlusCircle, FileText, Download, TrendingUp,
  Clock, CheckCircle2, XCircle, RefreshCw
} from 'lucide-react';
import { format } from 'date-fns';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import PageWrapper from '../components/PageWrapper';
import StatusBadge from '../components/StatusBadge';
import EligibilityBadge from '../components/EligibilityBadge';

function StatCard({ label, value, icon: Icon, color = 'navy' }) {
  const colors = {
    navy:   'bg-navy-900 text-white',
    yellow: 'bg-yhire text-navy-900',
    green:  'bg-green-50 text-green-800',
    amber:  'bg-amber-50 text-amber-800',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl p-5 flex items-center gap-4 ${colors[color]} shadow-sm`}
    >
      <div className={`p-3 rounded-xl ${color === 'navy' ? 'bg-white/10' : color === 'yellow' ? 'bg-navy-900/10' : 'bg-white'}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-sm opacity-70 font-medium">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [referrals, setReferrals] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [refRes, statRes] = await Promise.all([
        api.get('/referrals'),
        api.get('/referrals/stats'),
      ]);
      setReferrals(refRes.data);
      setStats(statRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = filter === 'ALL' ? referrals : referrals.filter((r) => r.status === filter);

  return (
    <div className="min-h-screen bg-navy-50">
      <Navbar />
      <PageWrapper>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-navy-900">
                Welcome back, {user?.contactName?.split(' ')[0]}
              </h1>
              <p className="text-navy-500 text-sm mt-1">{user?.businessName}</p>
            </div>
            <Link to="/referrals/new" className="btn-primary">
              <PlusCircle size={18} />
              New Referral
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Total Referrals" value={stats?.total ?? '—'} icon={FileText} color="navy" />
            <StatCard label="Pending Review" value={stats?.pending ?? '—'} icon={Clock} color="amber" />
            <StatCard label="Converted" value={stats?.converted ?? '—'} icon={CheckCircle2} color="green" />
            <StatCard
              label="Est. Earnings"
              value={stats?.earnings != null ? `£${stats.earnings.toLocaleString('en-GB', { minimumFractionDigits: 0 })}` : '—'}
              icon={TrendingUp}
              color="yellow"
            />
          </div>

          {/* Referrals table */}
          <div className="card p-0 overflow-hidden">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-6 py-4 border-b border-navy-100">
              <h2 className="text-base font-semibold text-navy-900">Your Referrals</h2>
              <div className="flex items-center gap-2">
                <button onClick={fetchData} className="p-1.5 rounded-lg hover:bg-navy-50 text-navy-400 hover:text-navy-700 transition-colors">
                  <RefreshCw size={15} />
                </button>
                <div className="flex gap-1">
                  {['ALL', 'PENDING', 'QUALIFIED', 'CONVERTED', 'REJECTED'].map((s) => (
                    <button
                      key={s}
                      onClick={() => setFilter(s)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                        filter === s
                          ? 'bg-navy-900 text-white'
                          : 'text-navy-500 hover:bg-navy-100'
                      }`}
                    >
                      {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {loading ? (
              <div className="py-16 text-center text-navy-400 text-sm">Loading referrals…</div>
            ) : filtered.length === 0 ? (
              <div className="py-16 text-center">
                <FileText size={36} className="mx-auto text-navy-200 mb-3" />
                <p className="text-navy-500 font-medium">No referrals yet</p>
                <p className="text-navy-400 text-sm mt-1">Submit your first referral to get started.</p>
                <Link to="/referrals/new" className="btn-primary mt-4 inline-flex">
                  <PlusCircle size={16} /> New Referral
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-navy-50 border-b border-navy-100">
                      <th className="text-left px-6 py-3 text-xs font-semibold text-navy-500 uppercase tracking-wide">Ref ID</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase tracking-wide">Client</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase tracking-wide hidden sm:table-cell">Vehicle</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase tracking-wide">Eligibility</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase tracking-wide">Status</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-navy-500 uppercase tracking-wide hidden md:table-cell">Date</th>
                      <th className="text-right px-6 py-3 text-xs font-semibold text-navy-500 uppercase tracking-wide">PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-50">
                    {filtered.map((r) => (
                      <motion.tr
                        key={r.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="hover:bg-navy-50/50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <span className="font-mono text-xs text-navy-600 font-semibold">{r.referralId}</span>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-navy-900">{r.clientName}</p>
                          <p className="text-navy-400 text-xs">{r.accidentDate}</p>
                        </td>
                        <td className="px-4 py-4 hidden sm:table-cell">
                          <span className="font-mono text-xs bg-navy-100 text-navy-700 px-2 py-0.5 rounded">
                            {r.vehicleReg}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <EligibilityBadge verdict={r.eligibilityVerdict} score={r.eligibilityScore} />
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge status={r.status} />
                        </td>
                        <td className="px-4 py-4 hidden md:table-cell text-navy-500 text-xs">
                          {format(new Date(r.createdAt), 'dd MMM yyyy')}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {r.pdfPath && (
                            <a
                              href={`http://localhost:3001${r.pdfPath}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-navy-600 hover:text-navy-900 text-xs font-medium hover:underline"
                            >
                              <Download size={13} />
                              PDF
                            </a>
                          )}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Earnings note */}
          {stats?.converted > 0 && (
            <div className="mt-6 bg-green-50 border border-green-200 rounded-xl px-5 py-4 flex items-center gap-3">
              <CheckCircle2 size={20} className="text-green-600 shrink-0" />
              <p className="text-green-800 text-sm">
                <strong>{stats.converted} case{stats.converted > 1 ? 's' : ''} converted.</strong>{' '}
                Total earnings: <strong>£{stats.earnings.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
              </p>
            </div>
          )}
        </div>
      </PageWrapper>
    </div>
  );
}
