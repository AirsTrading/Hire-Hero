import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Logo from '../components/Logo';
import Footer from '../components/Footer';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.12 } } };

const steps = [
  {
    number: '01',
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    title: 'Register Your Business',
    desc: 'Sign up your garage, recovery business, or bodyshop in under 2 minutes. Free to join, no monthly fees.',
  },
  {
    number: '02',
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
    title: 'Submit a Referral',
    desc: 'Log accident details through our guided form. We qualify the lead instantly and generate a professional referral pack.',
  },
  {
    number: '03',
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: 'Earn Per Conversion',
    desc: 'Track referral status in real time. Earn an introducer fee for every case that converts to a credit hire agreement.',
  },
];

const benefits = [
  { title: 'Free to Join', desc: 'No setup costs or monthly fees. You only earn when a case converts.' },
  { title: 'Instant Qualification', desc: 'Our smart form scores every referral in seconds — no manual chasing.' },
  { title: 'Professional PDFs', desc: 'Every referral generates a branded, downloadable referral pack automatically.' },
  { title: 'Real-Time Tracking', desc: 'Monitor every referral from submission to conversion in your dashboard.' },
  { title: 'FCA Compliant', desc: 'All processes designed with FCA credit hire regulations in mind.' },
  { title: 'GDPR Secure', desc: 'Client data handled under strict GDPR compliance standards.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="bg-navy-900 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Logo size="sm" />
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-gray-300 hover:text-white text-sm font-medium transition-colors hidden sm:block">
              Login
            </Link>
            <Link to="/register" className="bg-yellow-500 hover:bg-yellow-400 text-navy-900 font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors shadow-sm">
              Register Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-navy-900 text-white pt-20 pb-28 px-4 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#FFD60A 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-sm font-medium px-4 py-2 rounded-full mb-8">
              <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
              Now accepting introducer registrations
            </motion.div>
            <motion.h1 variants={fadeUp} className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              The Smarter Way to<br />
              <span className="text-yellow-500">Refer Accident Claims</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed">
              AutoClaimBridge connects garages, recovery agents, and bodyshops to professional credit hire services. Submit referrals, qualify leads instantly, and earn per converted case.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="bg-yellow-500 hover:bg-yellow-400 text-navy-900 font-bold text-lg px-8 py-4 rounded-xl transition-all shadow-lg hover:shadow-yellow-500/25 hover:-translate-y-0.5">
                Register Your Business Free
              </Link>
              <a href="#how-it-works" className="border-2 border-white/20 hover:border-white/40 text-white font-semibold text-lg px-8 py-4 rounded-xl transition-all hover:bg-white/5">
                See How It Works
              </a>
            </motion.div>
          </motion.div>
        </div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="max-w-3xl mx-auto mt-20 grid grid-cols-3 gap-4 relative z-10"
        >
          {[
            { value: '£750+', label: 'Avg. Introducer Fee' },
            { value: '48hr', label: 'Average Qualification Time' },
            { value: '100%', label: 'Free to Register' },
          ].map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="text-3xl font-bold text-yellow-500">{value}</div>
              <div className="text-sm text-gray-400 mt-1">{label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Wave divider */}
      <div className="bg-navy-900">
        <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path d="M0 60L60 50C120 40 240 20 360 15C480 10 600 20 720 25C840 30 960 30 1080 25C1200 20 1320 10 1380 5L1440 0V60H0Z" fill="white" />
        </svg>
      </div>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-14"
          >
            <motion.p variants={fadeUp} className="text-yellow-600 font-semibold text-sm uppercase tracking-widest mb-3">How It Works</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-bold text-navy-900">Simple. Fast. Profitable.</motion.h2>
            <motion.p variants={fadeUp} className="text-gray-500 mt-4 max-w-xl mx-auto">Three steps from introduction to payment. No paperwork overload, no chasing cases manually.</motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid md:grid-cols-3 gap-8"
          >
            {steps.map((step) => (
              <motion.div
                key={step.number}
                variants={fadeUp}
                className="relative bg-white border border-gray-100 rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow group"
              >
                <div className="absolute -top-4 left-8 bg-yellow-500 text-navy-900 font-bold text-sm px-3 py-1 rounded-full">
                  {step.number}
                </div>
                <div className="w-14 h-14 rounded-xl bg-navy-900 text-yellow-500 flex items-center justify-center mb-5">
                  {step.icon}
                </div>
                <h3 className="text-xl font-bold text-navy-900 mb-3">{step.title}</h3>
                <p className="text-gray-500 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-14"
          >
            <motion.p variants={fadeUp} className="text-yellow-600 font-semibold text-sm uppercase tracking-widest mb-3">Why AutoClaimBridge</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-bold text-navy-900">Built for Trade Professionals</motion.h2>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {benefits.map((b) => (
              <motion.div key={b.title} variants={fadeUp} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="w-8 h-8 bg-yellow-500/10 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-4 h-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="font-bold text-navy-900 mb-2">{b.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{b.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Who we work with */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.p variants={fadeUp} className="text-yellow-600 font-semibold text-sm uppercase tracking-widest mb-3">Who We Work With</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl font-bold text-navy-900 mb-12">Ideal for Trade Businesses</motion.h2>
            <motion.div variants={stagger} className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {[
                { icon: '🔧', label: 'Garages & MOT Centres' },
                { icon: '🚚', label: 'Recovery Agents' },
                { icon: '🚗', label: 'Bodyshops & Repairers' },
                { icon: '⚖️', label: 'Solicitors & Law Firms' },
              ].map(({ icon, label }) => (
                <motion.div
                  key={label}
                  variants={fadeUp}
                  className="bg-gray-50 border border-gray-100 rounded-xl p-6 text-center hover:border-yellow-300 hover:bg-yellow-50/50 transition-colors"
                >
                  <div className="text-4xl mb-3">{icon}</div>
                  <p className="font-semibold text-navy-900 text-sm">{label}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Trust signals */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { label: 'FCA Reference', value: 'FRN 000000 (example)', icon: '🏦' },
              { label: 'GDPR Registered', value: 'ICO Registration: ZA000000', icon: '🔒' },
              { label: 'Secure Platform', value: 'SSL Encrypted · JWT Auth', icon: '🛡️' },
            ].map(({ label, value, icon }) => (
              <div key={label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="text-3xl">{icon}</div>
                <div>
                  <p className="font-bold text-navy-900 text-sm">{label}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-navy-900 py-20 px-4">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
          className="max-w-3xl mx-auto text-center"
        >
          <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Start Earning?
          </motion.h2>
          <motion.p variants={fadeUp} className="text-gray-400 text-lg mb-8">
            Join hundreds of trade businesses already submitting referrals through AutoClaimBridge.
          </motion.p>
          <motion.div variants={fadeUp}>
            <Link
              to="/register"
              className="bg-yellow-500 hover:bg-yellow-400 text-navy-900 font-bold text-lg px-10 py-4 rounded-xl transition-all shadow-lg hover:shadow-yellow-500/25 hover:-translate-y-0.5 inline-block"
            >
              Register Your Business — It's Free
            </Link>
          </motion.div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
