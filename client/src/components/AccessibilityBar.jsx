import React, { useState, useEffect } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import {
  Eye,
  Volume2,
  RotateCcw,
  BookOpen,
  X,
  SlidersHorizontal,
} from 'lucide-react';

export const AccessibilityBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const {
    preferences,
    updatePreference,
    resetToDefaults,
    readingRulerActive,
    setReadingRulerActive,
    speakText,
    announce,
  } = useAccessibility();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const handleReadPage = () => {
    const main = document.getElementById('main-content');
    if (main) {
      speakText((main.innerText || '').slice(0, 2200));
    } else {
      announce('No main content found to read.');
    }
  };

  return (
    <aside
      aria-label="Accessibility quick controls"
      className="fixed bottom-5 right-5 z-40"
    >
      {isOpen && (
        <div
          id="accessibility-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Accessibility settings"
          className="panel-enter mb-3 w-[320px] sm:w-[368px] rounded-shell border border-rule-strong bg-surface text-ink shadow-overlay p-5 max-h-[78vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between pb-3.5 border-b border-rule">
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-accent-ink" aria-hidden="true" />
              Reading preferences
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetToDefaults}
                aria-label="Reset accessibility settings"
                className="btn-quiet py-1 px-2.5 text-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close accessibility panel"
                className="p-1.5 rounded-full hover:bg-surface-2 text-ink-muted hover:text-ink"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="space-y-5 pt-4">
            {/* Contrast Themes */}
            <fieldset>
              <legend className="text-sm font-bold text-ink mb-2.5">
                Contrast theme
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'standard', label: 'Paper', swatch: 'bg-[#fbf9f5] border-[#0b5e56]' },
                  { id: 'soft-warm', label: 'Warm calm', swatch: 'bg-[#f5ebd8] border-[#7a4212]' },
                  { id: 'high-contrast-dark', label: 'Dark AAA', swatch: 'bg-[#000000] border-[#ffe600]' },
                  { id: 'high-contrast-light', label: 'Light AAA', swatch: 'bg-[#ffffff] border-[#000000]' },
                ].map((mode) => {
                  const active = preferences.contrast === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        updatePreference('contrast', mode.id);
                        announce(`Contrast theme set to ${mode.label}`);
                      }}
                      aria-pressed={active}
                      className={`px-3 py-2.5 rounded-control border text-sm font-semibold flex items-center gap-2.5 transition-colors ${
                        active
                          ? 'border-accent bg-accent-soft text-accent-ink'
                          : 'border-rule bg-surface hover:bg-surface-2 text-ink'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full border-2 shrink-0 ${mode.swatch}`} aria-hidden="true" />
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Text Size */}
            <fieldset>
              <legend className="text-sm font-bold text-ink mb-2.5">
                Text size
              </legend>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'small', label: 'A-' },
                  { id: 'medium', label: 'A' },
                  { id: 'large', label: 'A+' },
                  { id: 'xlarge', label: 'A++' },
                ].map((item) => {
                  const active = preferences.textSize === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        updatePreference('textSize', item.id);
                        announce(`Text size set to ${item.id}`);
                      }}
                      aria-pressed={active}
                      className={`py-2 rounded-control border text-sm font-bold transition-colors ${
                        active
                          ? 'border-accent bg-accent text-accent-contrast'
                          : 'border-rule bg-surface hover:bg-surface-2 text-ink'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Reading Font */}
            <fieldset>
              <legend className="text-sm font-bold text-ink mb-2.5">
                Font style
              </legend>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'system', label: 'Editorial' },
                  { id: 'dyslexic', label: 'Dyslexia' },
                  { id: 'sans', label: 'Geometric' },
                ].map((font) => {
                  const active = preferences.fontFamily === font.id;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() => {
                        updatePreference('fontFamily', font.id);
                        announce(`Font style set to ${font.label}`);
                      }}
                      aria-pressed={active}
                      className={`py-2 px-2 rounded-control border text-sm font-semibold transition-colors ${
                        active
                          ? 'border-accent bg-accent-soft text-accent-ink'
                          : 'border-rule bg-surface hover:bg-surface-2 text-ink'
                      }`}
                    >
                      {font.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Line Spacing */}
            <fieldset>
              <legend className="text-sm font-bold text-ink mb-2.5">
                Line spacing
              </legend>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'normal', label: 'Normal' },
                  { id: 'relaxed', label: 'Relaxed' },
                  { id: 'loose', label: 'Loose' },
                ].map((s) => {
                  const active = preferences.lineSpacing === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        updatePreference('lineSpacing', s.id);
                        announce(`Line spacing set to ${s.label}`);
                      }}
                      aria-pressed={active}
                      className={`py-2 px-2 rounded-control border text-sm font-semibold transition-colors ${
                        active
                          ? 'border-accent bg-accent-soft text-accent-ink'
                          : 'border-rule bg-surface hover:bg-surface-2 text-ink'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Assistive Tools */}
            <div className="pt-4 border-t border-rule space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  const next = !readingRulerActive;
                  setReadingRulerActive(next);
                  announce(next ? 'Reading ruler activated' : 'Reading ruler off');
                }}
                aria-pressed={readingRulerActive}
                className={`w-full py-2.5 px-3.5 rounded-control border text-sm font-semibold flex items-center justify-between transition-colors ${
                  readingRulerActive
                    ? 'border-accent bg-accent-soft text-accent-ink'
                    : 'border-rule bg-surface hover:bg-surface-2 text-ink'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  Focus reading ruler
                </span>
                <span className="text-sm font-bold">{readingRulerActive ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={handleReadPage}
                className="btn-primary w-full py-2.5 text-sm"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                Read this page aloud
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-expanded={isOpen}
          aria-controls="accessibility-panel"
          aria-label={isOpen ? 'Close reading preferences' : 'Open reading preferences'}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-accent text-accent-contrast font-bold text-sm shadow-overlay border border-surface/30 hover:bg-accent-hover transition-colors"
        >
          <Eye className="w-4 h-4" aria-hidden="true" />
          <span>Accessibility</span>
        </button>
      </div>
    </aside>
  );
};

export default AccessibilityBar;
