import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import Reveal from '../components/Reveal';
import {
  ArrowRight,
  FileText,
  Radio,
  Eye,
  Volume2,
  BookOpen,
  ShieldCheck,
  Check,
  SlidersHorizontal,
} from 'lucide-react';

export const LandingPage = () => {
  const { preferences, updatePreference, announce, readingRulerActive, setReadingRulerActive } = useAccessibility();
  const { demoLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleDemo = async () => {
    const res = await demoLogin();
    if (res?.success) {
      showToast('Demo profile active', 'success');
      navigate('/transform');
    } else {
      showToast(res?.message || 'Unable to start demo session', 'error');
    }
  };

  const themes = [
    { id: 'standard', label: 'Archival Paper', detail: 'Calm teal on ivory', swatch: 'bg-[#fbf9f5] border-[#0b5e56]' },
    { id: 'soft-warm', label: 'Dyslexia Warm', detail: 'Low-glare cream tint', swatch: 'bg-[#f5ebd8] border-[#7a4212]' },
    { id: 'high-contrast-dark', label: 'Dark AAA', detail: 'Yellow on pure black', swatch: 'bg-[#000000] border-[#ffe600]' },
    { id: 'high-contrast-light', label: 'Light AAA', detail: 'Ink black on white', swatch: 'bg-[#ffffff] border-[#000000]' },
  ];

  return (
    <main id="main-content">
      {/* ================= HERO (Above the fold at 1280x800) ================= */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-8 pb-16 lg:pt-12 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-5 space-y-6">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-medium tracking-[-0.02em] leading-[1.06] text-ink">
              One digital bridge. Every way to understand.
            </h1>

            <p className="text-lg text-ink-muted max-w-md leading-relaxed">
              Turn dense letters, PDFs, and live speech into plain language, audio, and high-contrast layouts shaped to how you read.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/transform" className="no-underline-hc btn-primary">
                <FileText className="w-4 h-4" aria-hidden="true" />
                Transform a document
              </Link>
              <Link to="/bridge" className="no-underline-hc btn-secondary">
                <Radio className="w-4 h-4" aria-hidden="true" />
                Open speech bridge
              </Link>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted border-t border-rule">
              <button
                type="button"
                onClick={handleDemo}
                className="font-bold text-accent-ink underline underline-offset-4 hover:opacity-80"
              >
                Launch instant demo profile
              </button>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-accent" aria-hidden="true" />
                WCAG 2.1 AAA themes
              </span>
            </div>
          </div>

          {/* Right Editorial Photography Anchor */}
          <div className="lg:col-span-7">
            <figure className="space-y-3">
              <div className="photo-frame aspect-[16/10] shadow-lifted">
                <img
                  src="/images/hero-desk.jpg"
                  alt="Hands resting beside an open printed letter, tortoiseshell reading glasses, and a ceramic mug on a sunlit oak desk"
                  fetchPriority="high"
                  width="1280"
                  height="800"
                />
              </div>
              <figcaption className="flex items-center justify-between gap-4 text-sm text-ink-muted px-1">
                <span>Built for housing notices, medical orders, and everyday paperwork.</span>
                <span className="hidden sm:inline shrink-0">PDF, image, or voice</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ================= INTERACTIVE BEFORE / AFTER WIPE ================= */}
      <section className="border-y border-rule bg-surface-2/50 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4 space-y-4">
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.015em] leading-[1.12] text-ink">
                See the shift before you upload a file.
              </h2>
              <p className="text-base text-ink-muted leading-relaxed">
                Slide across a real notice style to compare dense legal wording with short, active-voice Easy Read steps and one-click speech.
              </p>
              <Link
                to="/transform"
                className="no-underline-hc inline-flex items-center gap-2 text-sm font-bold text-accent-ink underline underline-offset-4 pt-2"
              >
                Try with your own document
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-8 min-w-0">
              <BeforeAfterSlider />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= LIVE ADAPTIVE THEME TRYOUT ================= */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-16 sm:py-24">
        <Reveal className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-rule pb-8">
            <div className="max-w-xl space-y-3">
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.015em] leading-[1.12] text-ink">
                Adapt the entire interface in one click.
              </h2>
              <p className="text-base text-ink-muted">
                Select a reading surface below. Every page, button, border, and focus indicator adjusts immediately.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !readingRulerActive;
                setReadingRulerActive(next);
                announce(next ? 'Reading ruler turned on' : 'Reading ruler turned off');
              }}
              aria-pressed={readingRulerActive}
              className={readingRulerActive ? 'btn-primary shrink-0' : 'btn-secondary shrink-0'}
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              {readingRulerActive ? 'Reading ruler on' : 'Try reading ruler'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {themes.map((item) => {
              const active = preferences.contrast === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    updatePreference('contrast', item.id);
                    announce(`Theme switched to ${item.label}`);
                    showToast(`${item.label} theme applied`, 'info', 2200);
                  }}
                  aria-pressed={active}
                  className={`p-5 rounded-shell border text-left transition-[border-color,background-color,transform] duration-150 flex flex-col justify-between gap-5 min-h-[140px] hover:-translate-y-0.5 ${
                    active
                      ? 'border-accent bg-accent-soft text-ink shadow-soft'
                      : 'border-rule bg-surface text-ink hover:border-rule-strong'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={`w-8 h-8 rounded-full border-2 ${item.swatch}`} aria-hidden="true" />
                    {active && <Check className="w-5 h-5 text-accent-ink" aria-hidden="true" />}
                  </div>
                  <div>
                    <p className="font-bold text-base text-ink">{item.label}</p>
                    <p className="text-sm text-ink-muted mt-0.5">{item.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* ================= EDITORIAL FEATURE PAIR 1: SPEECH BRIDGE ================= */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-16">
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 min-w-0">
            <div className="photo-frame aspect-[16/10] shadow-soft">
              <img
                src="/images/bridge-conversation.jpg"
                alt="An advisor and a client having a calm conversation across a light wood table with a single printed document"
                loading="lazy"
                width="1280"
                height="720"
              />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.015em] leading-[1.12] text-ink">
              Two people, one shared conversation.
            </h2>
            <p className="text-base text-ink-muted leading-relaxed">
              The split-screen communication bridge turns spoken technical terms into plain phrasing, translates across languages, and reads responses aloud with native browser audio.
            </p>
            <div className="pt-2">
              <Link to="/bridge" className="no-underline-hc btn-primary">
                <Radio className="w-4 h-4" aria-hidden="true" />
                Open communication bridge
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================= EDITORIAL FEATURE PAIR 2: AUDIO & FOCUS ================= */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-20">
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 order-2 lg:order-1 space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.015em] leading-[1.12] text-ink">
              Listen clearly, or read at your own pace.
            </h2>
            <p className="text-base text-ink-muted leading-relaxed">
              Sentence-chunked text-to-speech prevents cutoffs on long letters. Switch speeds from 0.75x to 1.5x, toggle relaxed line spacing, or choose fonts engineered for visual clarity.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/onboarding" className="no-underline-hc btn-secondary">
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                Configure sensory profile
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 order-1 lg:order-2 grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
            <div className="photo-frame aspect-[4/3] shadow-soft">
              <img
                src="/images/audio-calm.jpg"
                alt="Matte charcoal over-ear headphones resting beside a cream notebook and folded pages on stone"
                loading="lazy"
                width="960"
                height="720"
              />
            </div>
            <div className="photo-frame aspect-[4/3] shadow-soft">
              <img
                src="/images/focus-reading.jpg"
                alt="A young adult reading peacefully with a tablet and notebook at a sunlit timber table"
                loading="lazy"
                width="960"
                height="720"
                onError={(e) => {
                  // Clean fallback to hero crop while retry image lands
                  e.currentTarget.src = '/images/hero-desk.jpg';
                }}
              />
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================= CLEAN CAPABILITY LEDGER (Text & rules, zero nested cards) ================= */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-14 border-t border-rule">
        <Reveal>
          <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.015em] text-ink mb-10">
            Inside the workspace
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-rule">
            {[
              {
                icon: FileText,
                title: 'Document synthesis',
                body: 'Drop a PDF, letter photo, or plain text to extract a two-sentence summary, Easy Read points, deadlines, locations, and required actions.',
                to: '/transform',
                linkLabel: 'Transform a file',
              },
              {
                icon: Volume2,
                title: 'Grounded document Q&A',
                body: 'Ask questions by typing or voice. Answers stay anchored to the uploaded text so critical dates and rules are never invented.',
                to: '/transform',
                linkLabel: 'Ask a question',
              },
              {
                icon: Eye,
                title: 'Personal sensory layer',
                body: 'Four contrast palettes, adjustable text scale, dyslexia-legible typography, reduced motion, and a cursor-tracking reading ruler.',
                to: '/onboarding',
                linkLabel: 'Set preferences',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`py-8 md:px-7 first:md:pl-0 last:md:pr-0 space-y-3 border-b md:border-b-0 border-rule ${
                    idx > 0 ? 'md:border-l' : ''
                  }`}
                >
                  <Icon className="w-5 h-5 text-accent-ink" aria-hidden="true" />
                  <h3 className="font-display text-2xl font-medium text-ink">
                    {item.title}
                  </h3>
                  <p className="text-base text-ink-muted leading-relaxed">
                    {item.body}
                  </p>
                  <Link
                    to={item.to}
                    className="no-underline-hc inline-flex items-center gap-1.5 text-sm font-bold text-accent-ink underline underline-offset-4 pt-1"
                  >
                    {item.linkLabel}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* ================= FINAL BAND ================= */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-8 pb-12">
        <Reveal className="rounded-shell bg-accent text-accent-contrast px-7 py-12 sm:px-14 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-lifted">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.02em] leading-[1.08]">
              Start reading on your own terms.
            </h2>
            <p className="text-base sm:text-lg opacity-90">
              No setup required. Upload a document, paste text, or open the two-way speech bridge immediately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/transform"
              className="no-underline-hc inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-surface text-ink font-bold text-base hover:bg-surface-2 transition-colors"
            >
              Open transform studio
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
};

export default LandingPage;
