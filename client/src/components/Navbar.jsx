import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';
import {
  FileText,
  Radio,
  Layers,
  SlidersHorizontal,
  User,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
} from 'lucide-react';

export const BrandMark = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect width="32" height="32" rx="9" fill="var(--accent)" />
    <path
      d="M7.5 21.5c2.6-6.2 5.6-9.3 8.5-9.3s5.9 3.1 8.5 9.3"
      stroke="var(--accent-contrast)"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <circle cx="16" cy="9.5" r="2.2" fill="var(--accent-contrast)" />
  </svg>
);

export const Navbar = () => {
  const { user, isAuthenticated, logout, demoLogin } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { to: '/transform', label: 'Transform', icon: FileText },
    { to: '/bridge', label: 'Bridge', icon: Radio },
    { to: '/dashboard', label: 'Library', icon: Layers },
    { to: '/onboarding', label: 'Profile', icon: SlidersHorizontal },
  ];

  const isActive = (path) => location.pathname === path;

  const handleDemo = async () => {
    const res = await demoLogin();
    if (res?.success) {
      showToast('Demo profile active', 'success');
      navigate('/transform');
    } else {
      showToast(res?.message || 'Could not start demo session', 'error');
    }
  };

  return (
    <header
      style={{ backgroundColor: 'var(--glass-bg)' }}
      className={`sticky top-0 z-30 backdrop-blur-md transition-[border-color,box-shadow] duration-200 ${
        scrolled
          ? 'border-b border-rule shadow-soft'
          : 'border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="flex items-center justify-between h-16 sm:h-[72px] gap-4">
          {/* Brand */}
          <Link
            to="/"
            className="no-underline-hc flex items-center gap-3 rounded-xl py-1 pr-2 shrink-0"
            aria-label="AccessBridge AI home"
          >
            <BrandMark className="w-8 h-8 shrink-0" />
            <span className="font-display text-xl font-medium tracking-tight text-ink">
              AccessBridge
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-1 p-1 rounded-full border border-rule bg-surface/80"
          >
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  aria-current={active ? 'page' : undefined}
                  className={`no-underline-hc px-4 py-1.5 rounded-full text-sm font-semibold flex items-center gap-2 transition-colors duration-150 ${
                    active
                      ? 'bg-accent text-accent-contrast'
                      : 'text-ink-muted hover:text-ink hover:bg-surface-2'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="no-underline-hc btn-secondary py-2 px-3.5 text-sm"
                  aria-label="Account and sensory settings"
                >
                  <User className="w-4 h-4 text-accent-ink" aria-hidden="true" />
                  <span className="max-w-[130px] truncate">{user?.name?.split(' ')[0] || 'Account'}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    showToast('Signed out', 'info');
                  }}
                  aria-label="Sign out"
                  className="btn-quiet p-2.5 border border-transparent hover:border-rule"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleDemo}
                  className="btn-quiet text-sm font-semibold text-ink"
                >
                  Try demo
                </button>
                <Link
                  to="/login"
                  className="no-underline-hc btn-secondary py-2 px-4 text-sm"
                >
                  Sign in
                </Link>
                <Link
                  to="/transform"
                  className="no-underline-hc btn-primary py-2 px-4 text-sm"
                >
                  Start
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="md:hidden flex items-center gap-2">
            {!isAuthenticated && (
              <button
                type="button"
                onClick={handleDemo}
                className="btn-secondary py-1.5 px-3 text-sm"
              >
                Demo
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="p-2 rounded-full border border-rule bg-surface text-ink"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="md:hidden panel-enter border-t border-rule bg-surface px-5 pt-4 pb-6 space-y-2 shadow-overlay"
        >
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? 'page' : undefined}
                className={`no-underline-hc flex items-center gap-3 px-4 py-3 rounded-control text-base font-semibold transition-colors ${
                  active
                    ? 'bg-accent text-accent-contrast'
                    : 'text-ink hover:bg-surface-2'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span>{link.label}</span>
              </Link>
            );
          })}

          <div className="pt-4 mt-2 border-t border-rule flex flex-col gap-2">
            {isAuthenticated ? (
              <div className="flex items-center justify-between px-2">
                <Link to="/profile" className="font-semibold text-ink">
                  {user?.name || 'Profile'}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="btn-quiet text-danger"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" className="no-underline-hc btn-secondary py-2.5 text-sm">
                  Sign in
                </Link>
                <Link to="/register" className="no-underline-hc btn-primary py-2.5 text-sm">
                  Register
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
