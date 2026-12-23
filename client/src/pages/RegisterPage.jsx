import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { useToast } from '../components/Toast';
import { AlertCircle } from 'lucide-react';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { preferences } = useAccessibility();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name || !email || !password) {
      setError('Complete all fields to create your profile.');
      return;
    }
    if (password.length < 6) {
      setError('Use a password with at least 6 characters.');
      return;
    }
    setLoading(true);
    const result = await register(name, email, password, preferences);
    setLoading(false);

    if (result.success) {
      showToast('Profile created', 'success');
      navigate('/onboarding');
    } else {
      setError(result.message);
    }
  };

  return (
    <main id="main-content" className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 rounded-shell bg-surface border border-rule shadow-soft p-7 sm:p-9 space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink">
              Create profile
            </h1>
            <p className="text-base text-ink-muted">
              Save your reading preferences and transformed documents.
            </p>
          </div>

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
              <label htmlFor="reg-name" className="text-sm font-bold text-ink block">
                Full name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="input-field"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="text-sm font-bold text-ink block">
                Email address
              </label>
              <input
                id="reg-email"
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
              <label htmlFor="reg-password" className="text-sm font-bold text-ink block">
                Password (6 or more characters)
              </label>
              <input
                id="reg-password"
                type="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="input-field"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Creating profile...' : 'Create profile'}
            </button>
          </form>

          <p className="text-sm text-ink-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-accent-ink underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>

        <div className="lg:col-span-7 hidden lg:block min-w-0">
          <div className="photo-frame aspect-[4/3] shadow-lifted">
            <img
              src="/images/focus-reading.jpg"
              alt="A young adult reading peacefully with a tablet and notebook in a sunlit studio"
              width="1024"
              height="768"
            />
          </div>
        </div>
      </div>
    </main>
  );
};

export default RegisterPage;
