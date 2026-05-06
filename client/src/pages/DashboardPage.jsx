import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const StatCard = ({ icon, label, value, sub, colour }) => (
  <div className="card flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl ${colour} flex items-center justify-center shrink-0`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-navy-900 leading-tight">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

export default function DashboardPage() {
  const { user } = useAuth();
  const [referrals, setReferrals] = useState([]);
  const [introducer, setIntroducer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [refRes, introRes] = await Promise.all([
        api.get('/referrals'),
        api.get('/introducers/me'),
      ]);
      setReferrals(refRes.data);
      setIntroducer(introRes.data);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = filter === 'all' ? referrals : referrals.filter(r => r.status === filter);

  const stats = {
    total: referrals.length,
    qualified: referrals.filter(r => r.status === 'Qualified').length,
    converted: referrals.filter(r => r.status === 'Converted').length,
    earnings: introducer?.totalEarnings || 0,
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Welcome header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-2xl font-bold text-navy-900">
              Welcome back, {user?.introducer?.contactName?.split(' ')[0] || 'there'}
            </h1>
            <p className="text-gray-500 mt-1">
              {introducer?.businessName} · {introducer?.businessType?.charAt(0).toUpperCase() + (introducer?.businessType?.slice(1) || '')}
            </p>
          </div>
          <Link to="/referrals/new" className="btn-primary flex items-center gap-2 whitespace-nowrap">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Submit New Referral
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          <StatCard
            icon={<svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>}
            label="Total Referrals"
            value={stats.total}
            colour="bg-navy-900"
          />
          <StatCard
            icon={<svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}
            label="Qualified"
            value={stats.qualified}
            colour="bg-green-600"
          />
          <StatCard
            icon={<svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>}
            label="Converted"
            value={stats.converted}
            colour="bg-blue-600"
          />
          <StatCard
            icon={<svg className="w-6 h-6 text-navy-900" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}
            label="Total Earnings"
            value={`£${stats.earnings.toLocaleString('en-GB', { minimumFractionDigits: 2 })}`}
            sub="from converted cases"
            colour="bg-yellow-500"
          />
        </motion.div>

        {/* Referrals table */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-lg font-bold text-navy-900">My Referrals</h2>
            <div className="flex flex-wrap gap-2">
              {['all', 'Pending', 'Qualified', 'Review Required', 'Converted', 'Rejected'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${
                    filter === f
                      ? 'bg-navy-900 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {f === 'all' ? 'All' : f}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-3 border-yellow-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-gray-600 font-semibold mb-1">No referrals yet</h3>
              <p className="text-gray-400 text-sm mb-4">Submit your first referral to get started</p>
              <Link to="/referrals/new" className="btn-primary inline-flex items-center gap-2 text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
                Submit Referral
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-6 sm:mx-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left pb-3 px-6 sm:px-0 font-medium text-gray-500 text-xs uppercase tracking-wide">Referral ID</th>
                    <th className="text-left pb-3 px-2 font-medium text-gray-500 text-xs uppercase tracking-wide">Client</th>
                    <th className="text-left pb-3 px-2 font-medium text-gray-500 text-xs uppercase tracking-wide hidden sm:table-cell">Accident Date</th>
                    <th className="text-left pb-3 px-2 font-medium text-gray-500 text-xs uppercase tracking-wide">Status</th>
                    <th className="text-left pb-3 px-2 font-medium text-gray-500 text-xs uppercase tracking-wide hidden md:table-cell">Eligibility</th>
                    <th className="text-left pb-3 px-2 font-medium text-gray-500 text-xs uppercase tracking-wide hidden lg:table-cell">Fee</th>
                    <th className="text-right pb-3 px-6 sm:px-0 font-medium text-gray-500 text-xs uppercase tracking-wide">PDF</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filtered.map((r, i) => (
                      <motion.tr
                        key={r.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                      >
                        <td className="py-4 px-6 sm:px-0">
                          <span className="font-mono text-xs text-navy-900 font-medium bg-gray-100 px-2 py-1 rounded">
                            {r.referralNumber}
                          </span>
                        </td>
                        <td className="py-4 px-2">
                          <div className="font-medium text-navy-900">{r.clientFullName}</div>
                          <div className="text-xs text-gray-400">{r.vehicleReg}</div>
                        </td>
                        <td className="py-4 px-2 text-gray-500 hidden sm:table-cell">{formatDate(r.accidentDate)}</td>
                        <td className="py-4 px-2"><StatusBadge status={r.status} /></td>
                        <td className="py-4 px-2 hidden md:table-cell">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${r.eligibilityScore >= 7 ? 'bg-green-500' : r.eligibilityScore >= 4 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                style={{ width: `${(r.eligibilityScore / 10) * 100}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-500">{r.eligibilityScore}/10</span>
                          </div>
                        </td>
                        <td className="py-4 px-2 hidden lg:table-cell">
                          {r.feeAmount ? (
                            <span className="font-semibold text-green-700">£{r.feeAmount.toFixed(2)}</span>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>
                        <td className="py-4 px-6 sm:px-0 text-right">
                          {r.pdfPath ? (
                            <a
                              href={`/pdfs/${r.pdfPath}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-navy-900 hover:text-yellow-600 transition-colors bg-gray-100 hover:bg-yellow-50 px-3 py-1.5 rounded-lg"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                              PDF
                            </a>
                          ) : (
                            <span className="text-gray-300 text-xs">—</span>
                          )}
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
