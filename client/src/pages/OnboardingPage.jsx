import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import {
  Eye,
  Brain,
  Volume2,
  Globe2,
  Check,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  BookOpen,
} from 'lucide-react';

export const OnboardingPage = () => {
  const navigate = useNavigate();
  const {
    preferences,
    updatePreference,
    resetToDefaults,
    readingRulerActive,
    setReadingRulerActive,
    speakText,
    announce,
  } = useAccessibility();
  const { updateProfilePreferences } = useAuth();
  const { showToast } = useToast();
  const [activeStep, setActiveStep] = useState(1);

  const steps = [
    { number: 1, title: 'Visual', icon: Eye },
    { number: 2, title: 'Cognitive', icon: Brain },
    { number: 3, title: 'Audio', icon: Volume2 },
    { number: 4, title: 'Language', icon: Globe2 },
  ];

  const handleSaveAll = async () => {
    await updateProfilePreferences(preferences);
    announce('Sensory profile saved.');
    showToast('Reading profile saved', 'success');
    navigate('/transform');
  };

  return (
    <main id="main-content" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-14 space-y-10">
      <div className="max-w-2xl space-y-3">
        <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.02em] leading-[1.08] text-ink">
          Personalize your reading profile
        </h1>
        <p className="text-lg text-ink-muted">
          Every choice updates the preview and the live interface right away.
        </p>
      </div>

      {/* Stepper */}
      <nav aria-label="Profile setup steps" className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1 rounded-shell bg-surface-2 border border-rule">
        {steps.map((step) => {
          const Icon = step.icon;
          const active = activeStep === step.number;
          return (
            <button
              key={step.number}
              type="button"
              onClick={() => {
                setActiveStep(step.number);
                announce(`Step ${step.number}: ${step.title}`);
              }}
              aria-current={active ? 'step' : undefined}
              className={`py-3 px-4 rounded-control font-bold text-sm flex items-center justify-center gap-2 transition-colors ${
                active
                  ? 'bg-accent text-accent-contrast'
                  : 'text-ink-muted hover:text-ink hover:bg-surface'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{step.number}. {step.title}</span>
            </button>
          );
        })}
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls */}
        <div className="lg:col-span-7 rounded-shell bg-surface border border-rule shadow-soft p-6 sm:p-8 space-y-7">
          {activeStep === 1 && (
            <div className="space-y-6 panel-enter">
              <h2 className="font-display text-2xl font-medium text-ink">Visual comfort and contrast</h2>

              <fieldset>
                <legend className="text-sm font-bold text-ink mb-3">Contrast theme</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { id: 'standard', name: 'Archival Paper', desc: 'Teal accent on warm ivory paper' },
                    { id: 'soft-warm', name: 'Dyslexia Warm', desc: 'Low-glare cream surface' },
                    { id: 'high-contrast-dark', name: 'Dark AAA', desc: 'High-contrast yellow on black' },
                    { id: 'high-contrast-light', name: 'Light AAA', desc: 'Sharp black ink on white' },
                  ].map((c) => {
                    const active = preferences.contrast === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => updatePreference('contrast', c.id)}
                        aria-pressed={active}
                        className={`p-4 rounded-control border text-left transition-colors ${
                          active
                            ? 'border-accent bg-accent-soft text-ink'
                            : 'border-rule bg-surface hover:bg-surface-2 text-ink'
                        }`}
                      >
                        <span className="font-bold text-sm flex items-center justify-between">
                          {c.name}
                          {active && <Check className="w-4 h-4 text-accent-ink" />}
                        </span>
                        <span className="text-sm text-ink-muted block mt-1">{c.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-sm font-bold text-ink mb-3">Text size</legend>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'small', label: 'Small' },
                    { id: 'medium', label: 'Default' },
                    { id: 'large', label: 'Large' },
                    { id: 'xlarge', label: 'Max' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => updatePreference('textSize', s.id)}
                      aria-pressed={preferences.textSize === s.id}
                      className={`py-2.5 rounded-control border text-sm font-bold transition-colors ${
                        preferences.textSize === s.id
                          ? 'bg-accent text-accent-contrast border-accent'
                          : 'border-rule bg-surface hover:bg-surface-2 text-ink'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-sm font-bold text-ink mb-3">Font family</legend>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'system', name: 'Editorial' },
                    { id: 'dyslexic', name: 'Dyslexia legible' },
                    { id: 'sans', name: 'Geometric' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => updatePreference('fontFamily', f.id)}
                      aria-pressed={preferences.fontFamily === f.id}
                      className={`py-2.5 px-3 rounded-control border text-sm font-semibold transition-colors ${
                        preferences.fontFamily === f.id
                          ? 'border-accent bg-accent-soft text-accent-ink'
                          : 'border-rule bg-surface hover:bg-surface-2 text-ink'
                      }`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          )}

          {activeStep === 2 && (
            <div className="space-y-6 panel-enter">
              <h2 className="font-display text-2xl font-medium text-ink">Cognitive support</h2>

              <fieldset className="space-y-2.5">
                <legend className="text-sm font-bold text-ink mb-3">Simplification depth</legend>
                {[
                  { id: 'standard', title: 'Standard synthesis', desc: 'Keeps formal terms while summarizing the essentials.' },
                  { id: 'simplified', title: 'Easy Read (B1/B2)', desc: 'Plain everyday vocabulary, short sentences, active voice.' },
                  { id: 'maximum', title: 'Maximum clarity', desc: 'Single-idea steps with explicit deadlines and zero idioms.' },
                ].map((cog) => {
                  const active = preferences.cognitiveSupport === cog.id;
                  return (
                    <button
                      key={cog.id}
                      type="button"
                      onClick={() => updatePreference('cognitiveSupport', cog.id)}
                      aria-pressed={active}
                      className={`w-full p-4 rounded-control border text-left transition-colors ${
                        active
                          ? 'border-accent bg-accent-soft text-ink'
                          : 'border-rule bg-surface hover:bg-surface-2 text-ink'
                      }`}
                    >
                      <span className="font-bold text-sm flex items-center justify-between">
                        {cog.title}
                        {active && <Check className="w-4 h-4 text-accent-ink" />}
                      </span>
                      <span className="text-sm text-ink-muted block mt-1">{cog.desc}</span>
                    </button>
                  );
                })}
              </fieldset>

              <fieldset>
                <legend className="text-sm font-bold text-ink mb-3">Line spacing</legend>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'normal', label: 'Normal' },
                    { id: 'relaxed', label: 'Relaxed' },
                    { id: 'loose', label: 'Loose' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => updatePreference('lineSpacing', s.id)}
                      aria-pressed={preferences.lineSpacing === s.id}
                      className={`py-2.5 rounded-control border text-sm font-semibold transition-colors ${
                        preferences.lineSpacing === s.id
                          ? 'bg-accent text-accent-contrast border-accent'
                          : 'border-rule bg-surface hover:bg-surface-2 text-ink'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="flex items-center justify-between gap-4 p-4 rounded-control border border-rule bg-surface-2/50 cursor-pointer">
                <span>
                  <span className="text-sm font-bold text-ink block">Reduce motion</span>
                  <span className="text-sm text-ink-muted">Stops transitions, reveals, and waveform animation.</span>
                </span>
                <input
                  type="checkbox"
                  checked={preferences.reducedMotion}
                  onChange={(e) => updatePreference('reducedMotion', e.target.checked)}
                  className="w-5 h-5 accent-[var(--accent)]"
                />
              </label>
            </div>
          )}

          {activeStep === 3 && (
            <div className="space-y-6 panel-enter">
              <h2 className="font-display text-2xl font-medium text-ink">Speech and audio</h2>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="speech-rate-slider" className="text-sm font-bold text-ink">
                    Playback speed ({preferences.speechRate}x)
                  </label>
                  <button
                    type="button"
                    onClick={() => speakText(`Testing speech playback at ${preferences.speechRate} speed.`)}
                    className="btn-quiet text-accent-ink"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    Test voice
                  </button>
                </div>
                <input
                  type="range"
                  id="speech-rate-slider"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={preferences.speechRate}
                  onChange={(e) => updatePreference('speechRate', parseFloat(e.target.value))}
                  className="studio-range w-full"
                />
                <div className="flex justify-between text-sm text-ink-muted">
                  <span>0.5x slower</span>
                  <span>1.0x normal</span>
                  <span>2.0x faster</span>
                </div>
              </div>

              <label className="flex items-center justify-between gap-4 p-4 rounded-control border border-rule bg-surface-2/50 cursor-pointer">
                <span>
                  <span className="text-sm font-bold text-ink block">Auto-read summaries</span>
                  <span className="text-sm text-ink-muted">Start speaking as soon as a document finishes transforming.</span>
                </span>
                <input
                  type="checkbox"
                  checked={preferences.autoTTS}
                  onChange={(e) => updatePreference('autoTTS', e.target.checked)}
                  className="w-5 h-5 accent-[var(--accent)]"
                />
              </label>
            </div>
          )}

          {activeStep === 4 && (
            <div className="space-y-6 panel-enter">
              <h2 className="font-display text-2xl font-medium text-ink">Language and reading focus</h2>

              <div className="space-y-2">
                <label htmlFor="preferred-language" className="text-sm font-bold text-ink block">
                  Preferred translation language
                </label>
                <select
                  id="preferred-language"
                  value={preferences.preferredLanguage}
                  onChange={(e) => updatePreference('preferredLanguage', e.target.value)}
                  className="input-field font-medium"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                  <option value="hi">Hindi</option>
                  <option value="zh">Chinese (Simplified)</option>
                  <option value="ar">Arabic</option>
                  <option value="pt">Portuguese</option>
                  <option value="tl">Tagalog</option>
                  <option value="vi">Vietnamese</option>
                </select>
              </div>

              <label className="flex items-center justify-between gap-4 p-4 rounded-control border border-rule bg-surface-2/50 cursor-pointer">
                <span>
                  <span className="text-sm font-bold text-ink inline-flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-accent-ink" aria-hidden="true" />
                    Focus reading ruler
                  </span>
                  <span className="text-sm text-ink-muted block mt-0.5">
                    A tinted guide bar that tracks your cursor while reading.
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={readingRulerActive}
                  onChange={(e) => setReadingRulerActive(e.target.checked)}
                  className="w-5 h-5 accent-[var(--accent)]"
                />
              </label>
            </div>
          )}

          {/* Footer controls */}
          <div className="pt-6 border-t border-rule flex items-center justify-between gap-3">
            {activeStep > 1 ? (
              <button type="button" onClick={() => setActiveStep((s) => s - 1)} className="btn-secondary">
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  resetToDefaults();
                  showToast('Defaults restored', 'info', 2000);
                }}
                className="btn-quiet"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reset
              </button>
            )}

            {activeStep < 4 ? (
              <button type="button" onClick={() => setActiveStep((s) => s + 1)} className="btn-primary">
                Next step
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button type="button" onClick={handleSaveAll} className="btn-primary">
                <Check className="w-4 h-4" aria-hidden="true" />
                Save and transform
              </button>
            )}
          </div>
        </div>

        {/* Live Preview */}
        <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-24 min-w-0">
          <div className="photo-frame aspect-[16/10] shadow-soft">
            <img
              src="/images/audio-calm.jpg"
              alt="Matte charcoal headphones resting beside cream paper and notebook"
              width="800"
              height="500"
            />
          </div>

          <div className="rounded-shell bg-surface border border-rule shadow-soft p-6 space-y-4">
            <p className="text-sm font-semibold text-accent-ink">Live preview</p>
            <h3 className="font-display text-2xl font-medium text-ink">
              Housing verification notice
            </h3>
            <p className="text-base text-ink-muted leading-relaxed">
              Send proof of your current address before November 1 so your support account stays active.
            </p>
            <button
              type="button"
              onClick={() => speakText('Send proof of your current address before November 1 so your support account stays active.')}
              className="btn-secondary w-full py-2.5 text-sm"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              Preview voice speed
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
};

export default OnboardingPage;
