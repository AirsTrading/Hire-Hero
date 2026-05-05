import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Building2, User, Mail, Phone, Lock, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import Navbar from '../components/Navbar';
import PageWrapper from '../components/PageWrapper';

const BUSINESS_TYPES = [
  { value: 'GARAGE', label: 'Garage / Workshop' },
  { value: 'RECOVERY', label: 'Recovery Agent' },
  { value: 'BODYSHOP', label: 'Bodyshop' },
  { value: 'SOLICITOR', label: 'Solicitor / Legal' },
  { value: 'OTHER', label: 'Other' },
];

export default function Register() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setApiError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', data);
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setApiError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-50">
      <Navbar />
      <PageWrapper>
        <div className="max-w-lg mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-navy-900 mb-2">Register Your Business</h1>
            <p className="text-navy-500">Set up your free introducer account in under 2 minutes.</p>
          </div>

          <div className="card">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Business Name */}
              <div>
                <label className="label">Business Name</label>
                <div className="relative">
                  <Building2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" />
                  <input
                    className="input pl-9"
                    placeholder="Smith's Garage Ltd"
                    {...register('businessName', { required: 'Business name is required' })}
                  />
                </div>
                {errors.businessName && <p className="text-red-500 text-xs mt-1">{errors.businessName.message}</p>}
              </div>

              {/* Contact Name */}
              <div>
                <label className="label">Contact Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" />
                  <input
                    className="input pl-9"
                    placeholder="John Smith"
                    {...register('contactName', { required: 'Contact name is required' })}
                  />
                </div>
                {errors.contactName && <p className="text-red-500 text-xs mt-1">{errors.contactName.message}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" />
                  <input
                    type="email"
                    className="input pl-9"
                    placeholder="john@smithsgarage.co.uk"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
                    })}
                  />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>

              {/* Phone */}
              <div>
                <label className="label">Phone Number</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" />
                  <input
                    className="input pl-9"
                    placeholder="07700 900000"
                    {...register('phone', { required: 'Phone number is required' })}
                  />
                </div>
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
              </div>

              {/* Business Type */}
              <div>
                <label className="label">Business Type</label>
                <select
                  className="input"
                  {...register('businessType', { required: 'Please select a business type' })}
                  defaultValue=""
                >
                  <option value="" disabled>Select your business type…</option>
                  {BUSINESS_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
                {errors.businessType && <p className="text-red-500 text-xs mt-1">{errors.businessType.message}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" />
                  <input
                    type="password"
                    className="input pl-9"
                    placeholder="Minimum 8 characters"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 8, message: 'Minimum 8 characters' },
                    })}
                  />
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
              </div>

              {/* Terms */}
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="terms"
                  className="mt-0.5 h-4 w-4 rounded border-navy-300 accent-yhire"
                  {...register('terms', { required: 'You must accept the terms' })}
                />
                <label htmlFor="terms" className="text-sm text-navy-600">
                  I agree to the{' '}
                  <a href="#" className="text-navy-900 font-medium underline">Terms & Conditions</a>
                  {' '}and{' '}
                  <a href="#" className="text-navy-900 font-medium underline">Privacy Policy</a>
                </label>
              </div>
              {errors.terms && <p className="text-red-500 text-xs">{errors.terms.message}</p>}

              {apiError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
                  {apiError}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-secondary w-full py-3 text-base mt-2">
                {loading ? 'Creating account…' : 'Create My Account'}
                {!loading && <ChevronRight size={18} />}
              </button>
            </form>

            <p className="text-center text-sm text-navy-500 mt-6">
              Already have an account?{' '}
              <Link to="/login" className="text-navy-900 font-semibold hover:underline">Sign in</Link>
            </p>
          </div>

          <p className="text-center text-xs text-navy-400 mt-6">
            🔒 Your data is encrypted and stored securely in accordance with GDPR.
          </p>
        </div>
      </PageWrapper>
    </div>
  );
}
