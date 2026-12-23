import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { AlertCircle, Eye, EyeOff, ArrowRight } from 'lucide-react';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login, demoLogin } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Enter both your email address and password.');
      return;
    }
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      showToast('Signed in', 'success');
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  const handleDemo = async () => {
    setLoading(true);
    const result = await demoLogin();
    setLoading(false);
    if (result.success) {
      showToast('Demo profile active', 'success');
      navigate('/transform');
    } else {
      setError(result.message || 'Unable to start demo session.');
    }
  };

  return (
    <main id="main-content" className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 rounded-shell bg-surface border border-rule shadow-soft p-7 sm:p-9 space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">Sign in</h1>
            <p className="text-base text-ink-muted">
              Return to your saved documents and reading preferences.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDemo}
            disabled={loading}
            className="btn-secondary w-full py-3"
          >
            Continue with demo profile
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="border-t border-rule" />

          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="p-3.5 rounded-control bg-danger-soft border border-danger text-danger text-sm font-semibold flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-sm font-bold text-ink block">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="input-field"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="text-sm font-bold text-ink block">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="input-field pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="text-sm text-ink-muted">
            New to AccessBridge?{' '}
            <Link to="/register" className="font-bold text-accent-ink underline underline-offset-4">
              Create a profile
            </Link>
          </p>
        </div>

        <div className="lg:col-span-7 hidden lg:block min-w-0">
          <div className="photo-frame aspect-[4/3] shadow-lifted">
            <img
              src="/images/hero-desk.jpg"
              alt="Sunlit oak desk with a printed letter, reading glasses, and ceramic mug"
              width="1024"
              height="768"
            />
          </div>
        </div>
      </div>
    </main>
  );
};

export default LoginPage;
