import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../utils/api';

const STEPS = [
  { id: 1, title: 'Accident Details', icon: '🚗' },
  { id: 2, title: 'Client Details', icon: '👤' },
  { id: 3, title: 'Vehicle Details', icon: '🔧' },
  { id: 4, title: 'Eligibility Summary', icon: '✅' },
];

const YesNo = ({ label, name, value, onChange, required }) => (
  <div>
    <label className="label">{label}{required && ' *'}</label>
    <div className="flex gap-3">
      {['true', 'false'].map(v => (
        <label key={v} className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 border-2 rounded-lg cursor-pointer text-sm font-medium transition-all ${
          value === v
            ? v === 'true' ? 'border-green-500 bg-green-50 text-green-700' : 'border-red-400 bg-red-50 text-red-700'
            : 'border-gray-200 hover:border-gray-300 text-gray-600'
        }`}>
          <input type="radio" name={name} value={v} checked={value === v} onChange={onChange} className="sr-only" />
          {v === 'true' ? '✓ Yes' : '✗ No'}
        </label>
      ))}
    </div>
  </div>
);

const verdictInfo = {
  Qualified: { bg: 'bg-green-50', border: 'border-green-300', text: 'text-green-800', dot: 'bg-green-500', desc: 'This referral meets the eligibility criteria for credit hire. Our team will review and contact the client.' },
  'Review Required': { bg: 'bg-amber-50', border: 'border-amber-300', text: 'text-amber-800', dot: 'bg-amber-500', desc: 'Some factors require further review. A case handler will assess the additional circumstances.' },
  Ineligible: { bg: 'bg-red-50', border: 'border-red-300', text: 'text-red-800', dot: 'bg-red-500', desc: 'Based on the information provided, this referral does not meet eligibility criteria for credit hire.' },
};

const calcEligibility = (data) => {
  if (data.clientAtFault === 'true') return { score: 0, verdict: 'Ineligible' };
  let score = 3;
  if (data.hasVehicle === 'true') score += 1;
  if (data.vehicleDriveable === 'false') score += 2;
  if (data.hasCourtesyCar === 'false') score += 1;
  if (data.hasComprehensive === 'false') score += 1;
  if (data.thirdPartyReg) score += 1;
  if (data.policeReport === 'true') score += 1;
  const verdict = score >= 7 ? 'Qualified' : score >= 4 ? 'Review Required' : 'Ineligible';
  return { score: Math.min(score, 10), verdict };
};

export default function NewReferralPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const [form, setForm] = useState({
    // Step 1
    accidentDate: '', clientAtFault: '', thirdPartyReg: '', thirdPartyInsurer: '',
    policeReport: 'false', policeReference: '', accidentDescription: '',
    // Step 2
    clientFullName: '', clientDob: '', clientAddress: '', clientPhone: '', clientEmail: '',
    hasVehicle: 'true', vehicleDriveable: 'true', hasComprehensive: 'false', hasCourtesyCar: 'false',
    // Step 3
    vehicleReg: '', vehicleMake: '', vehicleModel: '', vehicleYear: '',
    damageDescription: '', vehicleRecovered: 'false',
  });

  const handle = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const validateStep = () => {
    if (step === 1) {
      if (!form.accidentDate) return 'Please enter the date of accident';
      if (!form.clientAtFault) return 'Please indicate if client was at fault';
      if (!form.accidentDescription.trim()) return 'Please describe the accident';
    }
    if (step === 2) {
      if (!form.clientFullName.trim()) return 'Please enter client full name';
      if (!form.clientDob) return 'Please enter client date of birth';
      if (!form.clientAddress.trim()) return 'Please enter client address';
      if (!form.clientPhone.trim()) return 'Please enter client phone number';
      if (!form.clientEmail.trim()) return 'Please enter client email';
    }
    if (step === 3) {
      if (!form.vehicleReg.trim()) return 'Please enter vehicle registration';
      if (!form.vehicleMake.trim()) return 'Please enter vehicle make';
      if (!form.vehicleModel.trim()) return 'Please enter vehicle model';
      if (!form.vehicleYear.trim()) return 'Please enter vehicle year';
      if (!form.damageDescription.trim()) return 'Please describe the damage';
    }
    return null;
  };

  const nextStep = () => {
    const err = validateStep();
    if (err) return toast.error(err);
    setStep(s => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const prevStep = () => {
    setStep(s => s - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        clientAtFault: form.clientAtFault === 'true',
        policeReport: form.policeReport === 'true',
        hasVehicle: form.hasVehicle === 'true',
        vehicleDriveable: form.vehicleDriveable === 'true',
        hasComprehensive: form.hasComprehensive === 'true',
        hasCourtesyCar: form.hasCourtesyCar === 'true',
        vehicleRecovered: form.vehicleRecovered === 'true',
      };
      const { data } = await api.post('/referrals', payload);
      setSubmitted(data);
      toast.success('Referral submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const elig = step === 4 ? calcEligibility(form) : null;

  if (submitted) {
    const info = verdictInfo[submitted.eligibilityVerdict] || verdictInfo['Review Required'];
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-lg w-full text-center"
          >
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-navy-900 mb-2">Referral Submitted!</h1>
              <p className="text-gray-500 mb-6">Your referral has been received and is being processed.</p>

              <div className={`${info.bg} ${info.border} border rounded-xl p-5 mb-6 text-left`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`w-2 h-2 rounded-full ${info.dot}`} />
                  <span className={`font-bold ${info.text}`}>{submitted.eligibilityVerdict}</span>
                </div>
                <p className={`text-sm ${info.text}`}>{info.desc}</p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 mb-6">
                <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-1">Referral ID</p>
                <p className="font-mono font-bold text-navy-900 text-lg">{submitted.referral.referralNumber}</p>
              </div>

              {submitted.referral.pdfPath && (
                <a
                  href={`/pdfs/${submitted.referral.pdfPath}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary flex items-center gap-2 justify-center w-full mb-3"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download Referral PDF
                </a>
              )}
              <Link to="/dashboard" className="btn-outline flex items-center gap-2 justify-center w-full">
                Back to Dashboard
              </Link>
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-8 w-full">
        {/* Header */}
        <div className="mb-8">
          <Link to="/dashboard" className="text-sm text-gray-400 hover:text-navy-900 transition-colors flex items-center gap-1 mb-4">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg>
            Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-navy-900">Submit New Referral</h1>
          <p className="text-gray-500 mt-1">Complete all 4 steps to submit your accident referral</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-0 mb-8">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.id}>
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${
                  step > s.id ? 'bg-green-500 border-green-500 text-white'
                  : step === s.id ? 'bg-navy-900 border-navy-900 text-yellow-400'
                  : 'bg-white border-gray-200 text-gray-400'
                }`}>
                  {step > s.id ? '✓' : s.id}
                </div>
                <span className={`text-xs mt-1.5 font-medium hidden sm:block ${step === s.id ? 'text-navy-900' : 'text-gray-400'}`}>
                  {s.title}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 sm:mx-2 mb-5 transition-colors ${step > s.id ? 'bg-green-500' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <div className="card">
              <div className="flex items-center gap-3 mb-6 pb-5 border-b border-gray-100">
                <div className="w-10 h-10 bg-navy-900 rounded-xl flex items-center justify-center text-lg">
                  {STEPS[step - 1].icon}
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Step {step} of 4</p>
                  <h2 className="text-lg font-bold text-navy-900">{STEPS[step - 1].title}</h2>
                </div>
              </div>

              {/* STEP 1 */}
              {step === 1 && (
                <div className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="label">Date of Accident *</label>
                      <input type="date" name="accidentDate" value={form.accidentDate} onChange={handle} required className="input-field" max={new Date().toISOString().split('T')[0]} />
                    </div>
                    <YesNo label="Was client at fault?" name="clientAtFault" value={form.clientAtFault} onChange={handle} required />
                  </div>

                  {form.clientAtFault === 'true' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="bg-red-50 border border-red-200 rounded-xl p-4"
                    >
                      <p className="text-red-700 font-semibold text-sm flex items-center gap-2">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
                        Likely Ineligible
                      </p>
                      <p className="text-red-600 text-sm mt-1">Credit hire is typically only available for non-fault accidents. You can still submit this referral for review.</p>
                    </motion.div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="label">Third Party Vehicle Reg</label>
                      <input type="text" name="thirdPartyReg" value={form.thirdPartyReg} onChange={handle} placeholder="e.g. AB12 CDE" className="input-field uppercase" />
                    </div>
                    <div>
                      <label className="label">Third Party Insurer</label>
                      <input type="text" name="thirdPartyInsurer" value={form.thirdPartyInsurer} onChange={handle} placeholder="e.g. Admiral" className="input-field" />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <YesNo label="Police report filed?" name="policeReport" value={form.policeReport} onChange={handle} />
                    {form.policeReport === 'true' && (
                      <div>
                        <label className="label">Police Reference Number</label>
                        <input type="text" name="policeReference" value={form.policeReference} onChange={handle} placeholder="e.g. 01/12345/24" className="input-field" />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="label">Accident Description *</label>
                    <textarea
                      name="accidentDescription"
                      value={form.accidentDescription}
                      onChange={handle}
                      required
                      rows={4}
                      placeholder="Describe what happened: road conditions, direction of travel, how the collision occurred..."
                      className="input-field resize-none"
                    />
                    <p className="text-xs text-gray-400 mt-1">{form.accidentDescription.length} characters</p>
                  </div>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="label">Client Full Name *</label>
                      <input type="text" name="clientFullName" value={form.clientFullName} onChange={handle} required placeholder="First and last name" className="input-field" />
                    </div>
                    <div>
                      <label className="label">Date of Birth *</label>
                      <input type="date" name="clientDob" value={form.clientDob} onChange={handle} required className="input-field" />
                    </div>
                  </div>

                  <div>
                    <label className="label">Home Address *</label>
                    <input type="text" name="clientAddress" value={form.clientAddress} onChange={handle} required placeholder="Full address including postcode" className="input-field" />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="label">Phone Number *</label>
                      <input type="tel" name="clientPhone" value={form.clientPhone} onChange={handle} required placeholder="07700 000000" className="input-field" />
                    </div>
                    <div>
                      <label className="label">Email Address *</label>
                      <input type="email" name="clientEmail" value={form.clientEmail} onChange={handle} required placeholder="client@example.com" className="input-field" />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <YesNo label="Does client have a vehicle?" name="hasVehicle" value={form.hasVehicle} onChange={handle} />
                    <YesNo label="Is vehicle driveable?" name="vehicleDriveable" value={form.vehicleDriveable} onChange={handle} />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <YesNo label="Comprehensive insurance?" name="hasComprehensive" value={form.hasComprehensive} onChange={handle} />
                    <YesNo label="Has courtesy car already?" name="hasCourtesyCar" value={form.hasCourtesyCar} onChange={handle} />
                  </div>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="label">Vehicle Registration *</label>
                      <input type="text" name="vehicleReg" value={form.vehicleReg} onChange={handle} required placeholder="e.g. AB12 CDE" className="input-field uppercase" />
                    </div>
                    <div>
                      <label className="label">Year *</label>
                      <input type="number" name="vehicleYear" value={form.vehicleYear} onChange={handle} required placeholder="e.g. 2020" min="1990" max={new Date().getFullYear() + 1} className="input-field" />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="label">Make *</label>
                      <input type="text" name="vehicleMake" value={form.vehicleMake} onChange={handle} required placeholder="e.g. Ford" className="input-field" />
                    </div>
                    <div>
                      <label className="label">Model *</label>
                      <input type="text" name="vehicleModel" value={form.vehicleModel} onChange={handle} required placeholder="e.g. Focus" className="input-field" />
                    </div>
                  </div>

                  <div>
                    <label className="label">Damage Description *</label>
                    <textarea
                      name="damageDescription"
                      value={form.damageDescription}
                      onChange={handle}
                      required
                      rows={4}
                      placeholder="Describe visible damage: panels affected, estimated severity, deployment of airbags, etc."
                      className="input-field resize-none"
                    />
                  </div>

                  <YesNo label="Has vehicle been recovered/moved from scene?" name="vehicleRecovered" value={form.vehicleRecovered} onChange={handle} />
                </div>
              )}

              {/* STEP 4 — Eligibility Summary */}
              {step === 4 && elig && (
                <div className="space-y-6">
                  <div className="text-center py-4">
                    <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-full text-lg font-bold ${
                      elig.verdict === 'Qualified' ? 'bg-green-100 text-green-800'
                      : elig.verdict === 'Ineligible' ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-800'
                    }`}>
                      <span className={`w-3 h-3 rounded-full ${elig.verdict === 'Qualified' ? 'bg-green-500' : elig.verdict === 'Ineligible' ? 'bg-red-500' : 'bg-amber-500'}`} />
                      {elig.verdict}
                    </div>
                  </div>

                  {/* Score bar */}
                  <div className="bg-gray-50 rounded-xl p-5">
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-sm font-medium text-gray-600">Eligibility Score</span>
                      <span className="text-2xl font-bold text-navy-900">{elig.score}<span className="text-sm text-gray-400">/10</span></span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(elig.score / 10) * 100}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className={`h-full rounded-full ${elig.score >= 7 ? 'bg-green-500' : elig.score >= 4 ? 'bg-amber-500' : 'bg-red-500'}`}
                      />
                    </div>
                    <p className={`text-sm mt-3 ${verdictInfo[elig.verdict]?.text}`}>
                      {verdictInfo[elig.verdict]?.desc}
                    </p>
                  </div>

                  {/* Summary table */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Eligibility Factors</h3>
                    <div className="space-y-2">
                      {[
                        { label: 'Non-fault accident', pass: form.clientAtFault === 'false', impact: '+3' },
                        { label: 'Vehicle present', pass: form.hasVehicle === 'true', impact: '+1' },
                        { label: 'Vehicle not driveable', pass: form.vehicleDriveable === 'false', impact: '+2' },
                        { label: 'No courtesy car', pass: form.hasCourtesyCar === 'false', impact: '+1' },
                        { label: 'No comprehensive insurance', pass: form.hasComprehensive === 'false', impact: '+1' },
                        { label: 'Third party reg known', pass: !!form.thirdPartyReg, impact: '+1' },
                        { label: 'Police report filed', pass: form.policeReport === 'true', impact: '+1' },
                      ].map(({ label, pass, impact }) => (
                        <div key={label} className="flex items-center justify-between text-sm py-2 border-b border-gray-50">
                          <div className="flex items-center gap-2.5">
                            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${pass ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                              {pass ? '✓' : '—'}
                            </span>
                            <span className={pass ? 'text-gray-700' : 'text-gray-400'}>{label}</span>
                          </div>
                          <span className={`font-medium text-xs ${pass ? 'text-green-600' : 'text-gray-300'}`}>{pass ? impact : '—'}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Summary of data */}
                  <div className="bg-navy-900/5 border border-navy-900/10 rounded-xl p-5">
                    <h3 className="text-sm font-semibold text-navy-900 mb-3">Submission Summary</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div><span className="text-gray-500">Client:</span> <span className="font-medium text-navy-900">{form.clientFullName}</span></div>
                      <div><span className="text-gray-500">Vehicle:</span> <span className="font-medium text-navy-900">{form.vehicleReg}</span></div>
                      <div><span className="text-gray-500">Make/Model:</span> <span className="font-medium text-navy-900">{form.vehicleMake} {form.vehicleModel}</span></div>
                      <div><span className="text-gray-500">Accident:</span> <span className="font-medium text-navy-900">{form.accidentDate}</span></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation buttons */}
        <div className="flex justify-between mt-6">
          <button
            onClick={prevStep}
            disabled={step === 1}
            className="btn-outline disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg>
            Previous
          </button>

          {step < 4 ? (
            <button onClick={nextStep} className="btn-primary flex items-center gap-2">
              Next Step
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-primary flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting && <div className="w-4 h-4 border-2 border-navy-900 border-t-transparent rounded-full animate-spin" />}
              {submitting ? 'Submitting...' : 'Submit Referral'}
              {!submitting && <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>}
            </button>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
