import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { BrandMark } from './Navbar';

export const Footer = () => {
  return (
    <footer className="border-t border-rule bg-surface-2/60 mt-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-rule">
          <div className="md:col-span-6 space-y-4">
            <Link to="/" className="no-underline-hc inline-flex items-center gap-3">
              <BrandMark className="w-8 h-8" />
              <span className="font-display text-2xl font-medium text-ink">
                AccessBridge AI
              </span>
            </Link>
            <p className="text-base text-ink-muted max-w-md leading-relaxed">
              One digital bridge. Every way to understand. Built to turn dense documents, letters, and speech into calm, usable language for everyone.
            </p>
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-accent-ink">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Designed for WCAG 2.1 AAA contrast and keyboard navigation
            </p>
          </div>

          <nav aria-label="Product links" className="md:col-span-3 space-y-3">
            <p className="text-sm font-bold text-ink">Workspace</p>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li><Link to="/transform" className="hover:text-ink transition-colors">Transform document</Link></li>
              <li><Link to="/bridge" className="hover:text-ink transition-colors">Communication bridge</Link></li>
              <li><Link to="/dashboard" className="hover:text-ink transition-colors">Document library</Link></li>
              <li><Link to="/onboarding" className="hover:text-ink transition-colors">Sensory profile</Link></li>
            </ul>
          </nav>

          <nav aria-label="Account links" className="md:col-span-3 space-y-3">
            <p className="text-sm font-bold text-ink">Access</p>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li><Link to="/login" className="hover:text-ink transition-colors">Sign in</Link></li>
              <li><Link to="/register" className="hover:text-ink transition-colors">Create profile</Link></li>
              <li><a href="https://github.com/toxicfantam-cmyk/accessbridge-aii" target="_blank" rel="noreferrer" className="hover:text-ink transition-colors">Source on GitHub</a></li>
            </ul>
          </nav>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-ink-muted">
          <p>2026 AccessBridge AI. Built with Google Gemini and the Web Speech API.</p>
          <p>Press Tab anywhere to navigate by keyboard.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
