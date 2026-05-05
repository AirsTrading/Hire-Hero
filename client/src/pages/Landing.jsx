import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Car, ClipboardList, PoundSterling, ArrowRight,
  CheckCircle, Shield, FileText, Zap, Users, TrendingUp,
  Wrench, Truck, Building2
} from 'lucide-react';
import Navbar from '../components/Navbar';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, delay },
});

function Step({ num, icon: Icon, title, desc }) {
  return (
    <motion.div {...fadeUp(num * 0.12)} className="flex flex-col items-center text-center">
      <div className="relative mb-6">
        <div className="w-16 h-16 rounded-2xl bg-yhire flex items-center justify-center shadow-lg">
          <Icon size={28} className="text-navy-900" />
        </div>
        <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-navy-900 text-yhire text-xs font-bold flex items-center justify-center">
          {num}
        </span>
      </div>
      <h3 className="text-lg font-bold text-navy-900 mb-2">{title}</h3>
      <p className="text-navy-500 text-sm leading-relaxed max-w-xs">{desc}</p>
    </motion.div>
  );
}

function BizCard({ icon: Icon, label }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-5 rounded-xl bg-white border border-navy-100 shadow-sm hover:shadow-md transition-shadow">
      <Icon size={28} className="text-navy-700" />
      <span className="text-navy-800 font-semibold text-sm">{label}</span>
    </div>
  );
}

function Benefit({ text }) {
  return (
    <div className="flex items-start gap-3">
      <CheckCircle size={18} className="text-yhire mt-0.5 shrink-0" />
      <span className="text-navy-200 text-sm leading-relaxed">{text}</span>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="bg-white min-h-screen">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-navy-900">
        {/* decorative circles */}
        <div className="absolute top-[-60px] right-[-60px] w-80 h-80 rounded-full bg-yhire opacity-5" />
        <div className="absolute bottom-[-80px] left-[-40px] w-64 h-64 rounded-full bg-yhire opacity-5" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 bg-yhire/10 border border-yhire/30 text-yhire text-xs font-semibold px-3 py-1.5 rounded-full mb-6"
            >
              <Zap size={12} />
              UK Credit Hire — Introducer Platform
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6"
            >
              Turn Every{' '}
              <span className="text-yhire">Non-Fault Accident</span>{' '}
              Into Recurring Revenue
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-navy-300 text-lg sm:text-xl mb-10 leading-relaxed"
            >
              Hire Hero gives garages, recovery agents and bodyshops a branded portal to log
              non-fault accident referrals and earn commission on every converted case — with
              zero paperwork and instant eligibility checks.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link to="/register" className="btn-primary text-base py-3 px-8">
                Register Your Business Free
                <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="btn-ghost text-navy-300 hover:text-white text-base py-3 px-6 border border-navy-700 rounded-lg">
                Sign In
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-10"
            >
              {['No upfront cost', 'FCA compliant', 'GDPR ready', 'Instant eligibility score'].map((t) => (
                <span key={t} className="flex items-center gap-1.5 text-navy-400 text-xs">
                  <CheckCircle size={13} className="text-yhire" /> {t}
                </span>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── WHO IS THIS FOR ─────────────────────────────────────────────────── */}
      <section className="py-16 bg-navy-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h2 {...fadeUp()} className="text-2xl sm:text-3xl font-bold text-navy-900 mb-3">
            Built for Your Business
          </motion.h2>
          <motion.p {...fadeUp(0.1)} className="text-navy-500 mb-10">
            Any business that regularly sees non-fault accident victims can become an introducer.
          </motion.p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 max-w-3xl mx-auto">
            {[
              { icon: Wrench, label: 'Garages' },
              { icon: Truck, label: 'Recovery Agents' },
              { icon: Building2, label: 'Bodyshops' },
              { icon: Users, label: 'Solicitors' },
              { icon: Car, label: 'Dealerships' },
            ].map((b) => (
              <motion.div key={b.label} {...fadeUp(0.1)}>
                <BizCard {...b} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <motion.h2 {...fadeUp()} className="text-2xl sm:text-3xl font-bold text-navy-900 mb-3">
              How It Works
            </motion.h2>
            <motion.p {...fadeUp(0.1)} className="text-navy-500">
              Three simple steps from referral to commission.
            </motion.p>
          </div>
          <div className="grid sm:grid-cols-3 gap-12">
            <Step num={1} icon={ClipboardList} title="Log the Referral"
              desc="Complete our guided 4-step form capturing accident, client, and vehicle details. Takes under 3 minutes." />
            <Step num={2} icon={Zap} title="Instant Eligibility Check"
              desc="Our algorithm scores each case in real time — green, amber or red — so you know immediately if it qualifies." />
            <Step num={3} icon={PoundSterling} title="Earn Commission"
              desc="Every converted case earns your business a fee. Track all earnings live on your dashboard." />
          </div>
        </div>
      </section>

      {/* ── BENEFITS STRIP ───────────────────────────────────────────────────── */}
      <section className="py-20 bg-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <motion.div {...fadeUp()}>
              <h2 className="text-3xl font-bold text-white mb-6">
                Everything You Need,{' '}
                <span className="text-yhire">Nothing You Don't</span>
              </h2>
              <div className="space-y-4">
                <Benefit text="Branded portal with your business name — professional and trustworthy." />
                <Benefit text="Auto-generated PDF referral pack for every submission — no admin needed." />
                <Benefit text="Real-time status tracking: Pending → Qualified → Converted." />
                <Benefit text="Earnings dashboard showing total commission across all your referrals." />
                <Benefit text="FCA-authorised process with full GDPR data handling compliance." />
                <Benefit text="Email notifications keep you updated at every stage." />
              </div>
              <div className="mt-8">
                <Link to="/register" className="btn-primary text-base py-3 px-8">
                  Get Started Free <ArrowRight size={18} />
                </Link>
              </div>
            </motion.div>

            {/* mock dashboard card */}
            <motion.div {...fadeUp(0.15)} className="relative">
              <div className="bg-navy-800 rounded-2xl p-6 border border-navy-700 shadow-2xl">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-white font-semibold">Smith's Garage</span>
                  <span className="text-yhire text-xs font-bold bg-yhire/10 px-2.5 py-1 rounded-full">LIVE</span>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-5">
                  {[['Total Referrals', '24'], ['Converted', '18'], ['Pending', '4'], ['Earnings', '£3,600']].map(([l, v]) => (
                    <div key={l} className="bg-navy-900 rounded-xl p-4">
                      <p className="text-navy-400 text-xs mb-1">{l}</p>
                      <p className="text-white text-xl font-bold">{v}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  {[['HH-2024-001', 'J. Smith', 'Converted', 'green'],
                    ['HH-2024-002', 'A. Patel', 'Qualified', 'blue'],
                    ['HH-2024-003', 'C. Brown', 'Pending', 'grey']].map(([id, name, status, color]) => (
                    <div key={id} className="flex items-center justify-between bg-navy-900/60 rounded-lg px-4 py-2.5">
                      <span className="text-navy-300 text-xs font-mono">{id}</span>
                      <span className="text-white text-xs">{name}</span>
                      <span className={`badge-${color} text-xs`}>{status}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 w-32 h-32 rounded-full bg-yhire opacity-10 blur-2xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── TRUST SIGNALS ────────────────────────────────────────────────────── */}
      <section className="py-12 bg-white border-t border-navy-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center items-center gap-8">
            {[
              { icon: Shield, text: 'FCA Authorised' },
              { icon: FileText, text: 'GDPR Compliant' },
              { icon: TrendingUp, text: 'UK Market Leader' },
              { icon: CheckCircle, text: 'ISO 27001 Ready' },
            ].map(({ icon: Icon, text }) => (
              <motion.div key={text} {...fadeUp(0.05)}
                className="flex items-center gap-2 text-navy-600 text-sm font-medium">
                <Icon size={18} className="text-navy-400" />
                {text}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────────────────── */}
      <footer className="bg-navy-900 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-yhire font-extrabold text-lg">HIRE</span>
            <span className="text-white font-extrabold text-lg">HERO</span>
          </div>
          <p className="text-navy-500 text-xs text-center">
            © {new Date().getFullYear()} Hire Hero Ltd. Registered in England & Wales.
            FCA Reference 123456. All rights reserved.
          </p>
          <div className="flex gap-4 text-xs text-navy-500">
            <a href="#" className="hover:text-navy-300">Privacy</a>
            <a href="#" className="hover:text-navy-300">Terms</a>
            <a href="#" className="hover:text-navy-300">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
