import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle, Car, User, FileText, CheckCircle,
  XCircle, ChevronLeft, ChevronRight, Send, Download
} from 'lucide-react';
import api from '../lib/api';
import Navbar from '../components/Navbar';

// ── Eligibility calculator (mirrors server logic) ──────────────────────────
function calcEligibility(data) {
  if (data.clientAtFault === 'true' || data.clientAtFault === true) {
    return { score: 0, verdict: 'RED', reasons: ['Client was at fault – ineligible for credit hire'] };
  }
  let score = 0;
  const reasons = [];
  if (data.hasVehicle === 'true' || data.hasVehicle === true) { score += 20; reasons.push('Client has a vehicle (+20)'); }
  if (data.vehicleDriveable === 'false' || data.vehicleDriveable === false) { score += 20; reasons.push('Vehicle is not driveable (+20)'); }
  if (data.hasComprehensive === 'false' || data.hasComprehensive === false) { score += 20; reasons.push('No comprehensive cover (+20)'); }
  if (data.hasCourtesyCar === 'false' || data.hasCourtesyCar === false) { score += 20; reasons.push('No courtesy car provided (+20)'); }
  if (data.policeReport === 'true' || data.policeReport === true) { score += 10; reasons.push('Police report filed (+10)'); }
  if (data.vehicleRecovered === 'true' || data.vehicleRecovered === true) { score += 10; reasons.push('Vehicle recovered (+10)'); }
  const verdict = score >= 70 ? 'GREEN' : score >= 40 ? 'AMBER' : 'RED';
  return { score, verdict, reasons };
}

// ── Field helpers ──────────────────────────────────────────────────────────
function Field({ label, error, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error.message}</p>}
    </div>
  );
}

function YesNo({ label, name, register, required = true, errors }) {
  return (
    <Field label={label} error={errors?.[name]}>
      <select className="input" {...register(name, { required: required ? 'Required' : false })}>
        <option value="">Select…</option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
    </Field>
  );
}

// ── Step progress ──────────────────────────────────────────────────────────
const STEPS = [
  { num: 1, label: 'Accident', icon: AlertTriangle },
  { num: 2, label: 'Client',   icon: User },
  { num: 3, label: 'Vehicle',  icon: Car },
  { num: 4, label: 'Summary',  icon: FileText },
];

function ProgressBar({ current }) {
  return (
    <div className="flex items-center justify-between mb-8">
      {STEPS.map((s, i) => {
        const done = s.num < current;
        const active = s.num === current;
        return (
          <div key={s.num} className="flex items-center flex-1">
            <div className={`flex flex-col items-center ${i === STEPS.length - 1 ? '' : 'flex-1'}`}>
              <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 font-bold text-sm transition-all
                ${done   ? 'bg-navy-900 border-navy-900 text-yhire'   : ''}
                ${active ? 'bg-yhire   border-yhire   text-navy-900' : ''}
                ${!done && !active ? 'bg-white border-navy-200 text-navy-400' : ''}
              `}>
                {done ? <CheckCircle size={18} /> : <s.icon size={16} />}
              </div>
              <span className={`text-xs mt-1 font-medium ${active ? 'text-navy-900' : done ? 'text-navy-600' : 'text-navy-400'}`}>
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 mb-4 ${done ? 'bg-navy-900' : 'bg-navy-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Eligibility result display ─────────────────────────────────────────────
function EligibilityResult({ verdict, score, reasons }) {
  const config = {
    GREEN: {
      bg: 'bg-green-50 border-green-200',
      header: 'bg-green-600',
      icon: CheckCircle,
      title: 'Eligible — High Confidence',
      desc: 'This case scores strongly and is likely to qualify for credit hire.',
    },
    AMBER: {
      bg: 'bg-amber-50 border-amber-200',
      header: 'bg-amber-500',
      icon: AlertTriangle,
      title: 'Potentially Eligible — Review Required',
      desc: 'This case may qualify but requires further assessment by our team.',
    },
    RED: {
      bg: 'bg-red-50 border-red-200',
      header: 'bg-red-600',
      icon: XCircle,
      title: 'Ineligible',
      desc: 'Based on the information provided, this case does not qualify for credit hire.',
    },
  };
  const { bg, header, icon: Icon, title, desc } = config[verdict];

  return (
    <div className={`rounded-2xl border overflow-hidden ${bg}`}>
      <div className={`${header} px-6 py-4 flex items-center gap-3`}>
        <Icon size={22} className="text-white" />
        <div>
          <p className="text-white font-bold">{title}</p>
          <p className="text-white/80 text-sm">Score: {score} / 100</p>
        </div>
      </div>
      <div className="px-6 py-4">
        <p className="text-navy-700 text-sm mb-4">{desc}</p>
        <div className="space-y-2">
          {reasons.map((r) => (
            <div key={r} className="flex items-start gap-2 text-sm text-navy-600">
              <CheckCircle size={14} className="mt-0.5 shrink-0 text-navy-400" />
              {r}
            </div>
          ))}
        </div>

        {/* Score bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-navy-500 mb-1">
            <span>Eligibility Score</span>
            <span>{score}/100</span>
          </div>
          <div className="h-2.5 bg-navy-200 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${score}%` }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className={`h-full rounded-full ${verdict === 'GREEN' ? 'bg-green-500' : verdict === 'AMBER' ? 'bg-amber-500' : 'bg-red-500'}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────
export default function NewReferral() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({});
  const [eligibility, setEligibility] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [apiError, setApiError] = useState('');

  const { register, handleSubmit, watch, formState: { errors }, trigger } = useForm({
    defaultValues: formData,
  });

  const watchClientAtFault = watch('clientAtFault');
  const watchPoliceReport = watch('policeReport');

  const next = async () => {
    const fieldsForStep = {
      1: ['accidentDate', 'clientAtFault', 'policeReport', 'accidentDescription'],
      2: ['clientName', 'clientDob', 'clientAddress', 'clientPhone', 'clientEmail',
          'hasVehicle', 'vehicleDriveable', 'hasComprehensive', 'hasCourtesyCar'],
      3: ['vehicleReg', 'vehicleMake', 'vehicleModel', 'vehicleYear', 'damageDescription', 'vehicleRecovered'],
    };
    const valid = await trigger(fieldsForStep[step]);
    if (!valid) return;
    const values = Object.fromEntries(
      Object.entries(watch()).filter(([k]) => fieldsForStep[step]?.includes(k) || true)
    );
    const merged = { ...formData, ...watch() };
    setFormData(merged);
    if (step === 3) {
      setEligibility(calcEligibility(merged));
    }
    setStep((s) => s + 1);
  };

  const back = () => setStep((s) => s - 1);

  const onSubmit = async (data) => {
    setApiError('');
    setSubmitting(true);
    try {
      const payload = { ...formData, ...data };
      const res = await api.post('/referrals', payload);
      setSubmitted(res.data);
    } catch (err) {
      setApiError(err.response?.data?.error || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Success screen ───────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="min-h-screen bg-navy-50">
        <Navbar />
        <div className="max-w-lg mx-auto px-4 py-16 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle size={40} className="text-green-600" />
          </motion.div>
          <h1 className="text-2xl font-bold text-navy-900 mb-2">Referral Submitted!</h1>
          <p className="text-navy-500 mb-6">
            Your referral <strong className="text-navy-900 font-mono">{submitted.referralId}</strong> has been
            received and our team will be in touch shortly.
          </p>
          <div className="card mb-6">
            <EligibilityResult
              verdict={submitted.eligibilityVerdict}
              score={submitted.eligibilityScore}
              reasons={eligibility?.reasons ?? []}
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {submitted.pdfPath && (
              <a
                href={`http://localhost:3001${submitted.pdfPath}`}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                <Download size={16} /> Download PDF Pack
              </a>
            )}
            <button onClick={() => navigate('/dashboard')} className="btn-primary">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Form ─────────────────────────────────────────────────────────────────
  const slideVariants = {
    enter: (dir) => ({ x: dir > 0 ? 40 : -40, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir) => ({ x: dir > 0 ? -40 : 40, opacity: 0 }),
  };

  return (
    <div className="min-h-screen bg-navy-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-navy-900">New Referral</h1>
          <p className="text-navy-500 text-sm mt-1">Complete all steps to submit the referral.</p>
        </div>

        <ProgressBar current={step} />

        <div className="card overflow-hidden">
          <form onSubmit={handleSubmit(onSubmit)}>
            <AnimatePresence mode="wait" custom={1}>
              <motion.div
                key={step}
                custom={1}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.2 }}
              >

                {/* ── STEP 1: Accident Details ───────────────────────────── */}
                {step === 1 && (
                  <div className="space-y-5">
                    <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
                      <AlertTriangle size={18} className="text-yhire" /> Accident Details
                    </h2>

                    <Field label="Date of Accident" error={errors.accidentDate}>
                      <input
                        type="date"
                        className="input"
                        max={new Date().toISOString().split('T')[0]}
                        {...register('accidentDate', { required: 'Date is required' })}
                      />
                    </Field>

                    <YesNo label="Was the client at fault?" name="clientAtFault" register={register} errors={errors} />

                    {(watchClientAtFault === 'true') && (
                      <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-start gap-3">
                        <XCircle size={18} className="text-red-600 mt-0.5 shrink-0" />
                        <p className="text-red-700 text-sm">
                          <strong>Note:</strong> If the client was at fault, they are not eligible for credit hire.
                          You can still submit for a record, but the referral will be marked as ineligible.
                        </p>
                      </div>
                    )}

                    <Field label="Third Party Vehicle Registration (if known)" error={errors.thirdPartyReg}>
                      <input className="input" placeholder="AB12 CDE" {...register('thirdPartyReg')} />
                    </Field>

                    <Field label="Third Party Insurer (if known)" error={errors.thirdPartyInsurer}>
                      <input className="input" placeholder="e.g. Admiral, Aviva" {...register('thirdPartyInsurer')} />
                    </Field>

                    <YesNo label="Was a police report filed?" name="policeReport" register={register} errors={errors} />

                    {watchPoliceReport === 'true' && (
                      <Field label="Police Reference Number" error={errors.policeRef}>
                        <input className="input" placeholder="e.g. 01/12345/24" {...register('policeRef')} />
                      </Field>
                    )}

                    <Field label="Accident Description" error={errors.accidentDescription}>
                      <textarea
                        className="input min-h-[96px] resize-y"
                        placeholder="Brief description of what happened…"
                        {...register('accidentDescription', { required: 'Please provide a description' })}
                      />
                    </Field>
                  </div>
                )}

                {/* ── STEP 2: Client Details ─────────────────────────────── */}
                {step === 2 && (
                  <div className="space-y-5">
                    <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
                      <User size={18} className="text-yhire" /> Client Details
                    </h2>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <Field label="Full Name" error={errors.clientName}>
                        <input className="input" placeholder="Jane Smith" {...register('clientName', { required: 'Required' })} />
                      </Field>
                      <Field label="Date of Birth" error={errors.clientDob}>
                        <input type="date" className="input" {...register('clientDob', { required: 'Required' })} />
                      </Field>
                    </div>

                    <Field label="Address" error={errors.clientAddress}>
                      <textarea
                        className="input min-h-[80px] resize-y"
                        placeholder="123 Main Street, London, SW1A 1AA"
                        {...register('clientAddress', { required: 'Required' })}
                      />
                    </Field>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <Field label="Phone Number" error={errors.clientPhone}>
                        <input className="input" placeholder="07700 900000" {...register('clientPhone', { required: 'Required' })} />
                      </Field>
                      <Field label="Email Address" error={errors.clientEmail}>
                        <input type="email" className="input" placeholder="jane@example.com"
                          {...register('clientEmail', {
                            required: 'Required',
                            pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
                          })}
                        />
                      </Field>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <YesNo label="Does the client have a vehicle?" name="hasVehicle" register={register} errors={errors} />
                      <YesNo label="Is the vehicle driveable?" name="vehicleDriveable" register={register} errors={errors} />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <YesNo label="Does client have comprehensive insurance?" name="hasComprehensive" register={register} errors={errors} />
                      <YesNo label="Has a courtesy car been provided?" name="hasCourtesyCar" register={register} errors={errors} />
                    </div>
                  </div>
                )}

                {/* ── STEP 3: Vehicle Details ────────────────────────────── */}
                {step === 3 && (
                  <div className="space-y-5">
                    <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
                      <Car size={18} className="text-yhire" /> Vehicle Details
                    </h2>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <Field label="Registration Number" error={errors.vehicleReg}>
                        <input
                          className="input uppercase"
                          placeholder="AB12 CDE"
                          {...register('vehicleReg', { required: 'Required' })}
                          style={{ textTransform: 'uppercase' }}
                        />
                      </Field>
                      <Field label="Year" error={errors.vehicleYear}>
                        <input
                          type="number"
                          className="input"
                          placeholder="2019"
                          min={1990}
                          max={new Date().getFullYear()}
                          {...register('vehicleYear', {
                            required: 'Required',
                            min: { value: 1990, message: 'Enter a valid year' },
                            max: { value: new Date().getFullYear(), message: 'Year cannot be in the future' },
                          })}
                        />
                      </Field>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <Field label="Make" error={errors.vehicleMake}>
                        <input className="input" placeholder="Toyota" {...register('vehicleMake', { required: 'Required' })} />
                      </Field>
                      <Field label="Model" error={errors.vehicleModel}>
                        <input className="input" placeholder="Corolla" {...register('vehicleModel', { required: 'Required' })} />
                      </Field>
                    </div>

                    <Field label="Estimated Damage Description" error={errors.damageDescription}>
                      <textarea
                        className="input min-h-[80px] resize-y"
                        placeholder="e.g. Front nearside damage, crumpled bonnet, airbag deployed…"
                        {...register('damageDescription', { required: 'Required' })}
                      />
                    </Field>

                    <YesNo label="Has the vehicle been recovered / taken off road?" name="vehicleRecovered" register={register} errors={errors} />
                  </div>
                )}

                {/* ── STEP 4: Summary & Eligibility ─────────────────────── */}
                {step === 4 && (
                  <div className="space-y-5">
                    <h2 className="text-lg font-bold text-navy-900 flex items-center gap-2">
                      <FileText size={18} className="text-yhire" /> Eligibility Summary
                    </h2>

                    {eligibility && (
                      <EligibilityResult
                        verdict={eligibility.verdict}
                        score={eligibility.score}
                        reasons={eligibility.reasons}
                      />
                    )}

                    {/* Quick summary table */}
                    <div className="bg-navy-50 rounded-xl p-4">
                      <h3 className="text-sm font-semibold text-navy-700 mb-3">Case Summary</h3>
                      <div className="space-y-2 text-sm">
                        {[
                          ['Client', formData.clientName],
                          ['Accident Date', formData.accidentDate],
                          ['Vehicle', `${formData.vehicleMake} ${formData.vehicleModel} (${formData.vehicleReg})`],
                          ['At Fault', formData.clientAtFault === 'true' ? 'Yes' : 'No'],
                          ['Vehicle Driveable', formData.vehicleDriveable === 'true' ? 'Yes' : 'No'],
                          ['Comprehensive Cover', formData.hasComprehensive === 'true' ? 'Yes' : 'No'],
                        ].map(([label, value]) => (
                          <div key={label} className="flex justify-between">
                            <span className="text-navy-500">{label}</span>
                            <span className="font-medium text-navy-800">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {apiError && (
                      <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
                        {apiError}
                      </div>
                    )}
                  </div>
                )}

              </motion.div>
            </AnimatePresence>

            {/* ── Nav buttons ──────────────────────────────────────────── */}
            <div className="flex justify-between mt-8 pt-6 border-t border-navy-100">
              {step > 1 ? (
                <button type="button" onClick={back} className="btn-ghost">
                  <ChevronLeft size={16} /> Back
                </button>
              ) : (
                <div />
              )}

              {step < 4 ? (
                <button type="button" onClick={next} className="btn-secondary">
                  Continue <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary"
                >
                  {submitting ? 'Submitting…' : 'Submit Referral'}
                  {!submitting && <Send size={16} />}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
