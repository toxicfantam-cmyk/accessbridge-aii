import React, { useState, useRef, useCallback } from 'react';
import { GripVertical, Volume2, CheckCircle2, FileText } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';

const BEFORE_TEXT =
  'Pursuant to Municipal Directive 47.B, all residing recipients must furnish notarized documentation verifying residential compliance prior to the 15th of the ensuing month, failing which benefit allocations shall be administratively terminated.';

const AFTER_POINTS = [
  'Send proof that you live at your address.',
  'The deadline is the 15th of next month.',
  'If you do not send it, your support stops.',
];

export const BeforeAfterSlider = () => {
  const [split, setSplit] = useState(64);
  const trackRef = useRef(null);
  const draggingRef = useRef(false);
  const { speakText, announce } = useAccessibility();

  const updateFromClientX = useCallback((clientX) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(8, Math.min(92, pct)));
  }, []);

  const onPointerDown = (e) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const onPointerMove = (e) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const onPointerUp = (e) => {
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplit((s) => Math.max(8, s - 6));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplit((s) => Math.min(92, s + 6));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 text-sm font-semibold text-ink-muted">
          <span className="inline-flex items-center gap-1.5 text-ink">
            <FileText className="w-4 h-4 text-warm" aria-hidden="true" />
            Original notice
          </span>
          <span className="text-rule-strong" aria-hidden="true">/</span>
          <span className="inline-flex items-center gap-1.5 text-accent-ink">
            <CheckCircle2 className="w-4 h-4 text-accent" aria-hidden="true" />
            Easy Read
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            speakText(AFTER_POINTS.join(' '));
            announce('Reading Easy Read version aloud.');
          }}
          className="btn-quiet text-accent-ink border border-rule bg-surface hover:bg-accent-soft"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          Listen
        </button>
      </div>

      {/* Interactive Wipe Container */}
      <div
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative select-none touch-none rounded-shell border border-rule-strong bg-surface shadow-lifted overflow-hidden cursor-ew-resize min-h-[290px] sm:min-h-[310px]"
      >
        {/* Base Layer: Original Dense Notice */}
        <div className="p-7 sm:p-10 h-full flex flex-col justify-between bg-surface-2 min-h-[290px] sm:min-h-[310px]">
          <span className="text-sm font-semibold text-warm">
            Original bureaucratic letter
          </span>
          <p className="font-display text-xl sm:text-2xl leading-relaxed text-ink max-w-2xl">
            {BEFORE_TEXT}
          </p>
          <span className="text-sm text-ink-muted">
            Reading level: dense legal jargon, 36 words in one sentence
          </span>
        </div>

        {/* Top Clipped Layer: Easy Read Clarity */}
        <div
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          className="absolute inset-0 p-7 sm:p-10 flex flex-col justify-between bg-surface"
          aria-hidden={split < 15}
        >
          <span className="text-sm font-semibold text-accent-ink">
            Transformed Easy Read (B1/B2 English)
          </span>
          <ul className="space-y-4 max-w-2xl">
            {AFTER_POINTS.map((point, idx) => (
              <li key={idx} className="flex items-start gap-3 text-lg sm:text-xl font-bold text-ink leading-snug">
                <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-1" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <span className="text-sm text-ink-muted">
            3 short sentences, active voice, clear deadline
          </span>
        </div>

        {/* Divider Line & Draggable Handle */}
        <div
          style={{ transform: `translateX(${split}%)` }}
          className="absolute inset-y-0 left-0 w-full pointer-events-none"
        >
          <div className="absolute inset-y-0 -left-px w-[2px] bg-accent" />
          <div
            role="slider"
            tabIndex={0}
            aria-label="Compare original notice and Easy Read version"
            aria-valuemin={8}
            aria-valuemax={92}
            aria-valuenow={Math.round(split)}
            onKeyDown={onKeyDown}
            className="pointer-events-auto absolute top-1/2 -left-5 -translate-y-1/2 w-10 h-10 rounded-full bg-accent text-accent-contrast shadow-overlay flex items-center justify-center border-2 border-surface cursor-ew-resize"
          >
            <GripVertical className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Quick jump pills for effortless interaction */}
      <div className="flex items-center justify-between gap-3 text-sm text-ink-muted flex-wrap">
        <span>Drag the handle or use arrow keys to compare.</span>
        <div className="flex items-center gap-1.5">
          {[
            { label: 'Original', val: 10 },
            { label: 'Split', val: 50 },
            { label: 'Easy Read', val: 92 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setSplit(preset.val)}
              className={`px-3 py-1 rounded-full border text-sm font-semibold transition-colors ${
                Math.abs(split - preset.val) < 12
                  ? 'bg-accent text-accent-contrast border-accent'
                  : 'bg-surface border-rule text-ink-muted hover:text-ink hover:border-rule-strong'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BeforeAfterSlider;
