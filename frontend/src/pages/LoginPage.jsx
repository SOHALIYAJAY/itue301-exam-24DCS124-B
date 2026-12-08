import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Package, Mail, Lock, User, Phone, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import FormInput from '../components/FormInput';

export default function LoginPage() {
  const { isAuthenticated, user, login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return (
      <Navigate
        to={user?.role === 'agent' || user?.role === 'admin' ? '/agent' : '/parcels'}
        replace
      />
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const loggedInUser =
        mode === 'login'
          ? await login({ email, password })
          : await register({ name, email, phone, password });

      navigate(
        loggedInUser.role === 'agent' || loggedInUser.role === 'admin'
          ? '/agent'
          : '/parcels'
      );
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#111315] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#2E3338] bg-[#222629] p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6A23C] text-[#111315]">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#F5F2EB]">
              SwiftParcel
            </h1>
            <p className="text-xs text-[#A5A9AC]">
              Courier &amp; Parcel Operations Platform
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="mb-6 grid grid-cols-2 rounded-lg border border-[#2E3338] bg-[#191C1F] p-1">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`rounded-md py-2 text-sm font-medium transition-colors ${
              mode === 'login'
                ? 'bg-[#E6A23C] text-[#111315]'
                : 'text-[#A5A9AC] hover:text-[#F5F2EB]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`rounded-md py-2 text-sm font-medium transition-colors ${
              mode === 'register'
                ? 'bg-[#E6A23C] text-[#111315]'
                : 'text-[#A5A9AC] hover:text-[#F5F2EB]'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#E05B5B]/40 bg-[#E05B5B]/10 px-3.5 py-3 text-sm text-[#E05B5B]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <FormInput
              id="name"
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              icon={User}
              required
            />
          )}

          <FormInput
            id="email"
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            icon={Mail}
            required
          />

          {mode === 'register' && (
            <FormInput
              id="phone"
              label="Phone Number"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              icon={Phone}
            />
          )}

          <FormInput
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            icon={Lock}
            required
          />

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#E6A23C] px-4 py-2.5 text-sm font-semibold text-[#111315] transition-colors hover:bg-[#D4912F] focus:outline-none focus:ring-2 focus:ring-[#E6A23C]/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>
              {submitting
                ? mode === 'login'
                  ? 'Signing In...'
                  : 'Creating Account...'
                : mode === 'login'
                  ? 'Sign In to SwiftParcel'
                  : 'Register Customer Account'}
            </span>
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}
