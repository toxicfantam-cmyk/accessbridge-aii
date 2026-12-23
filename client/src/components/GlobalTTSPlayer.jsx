import React from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { Play, Pause, Square } from 'lucide-react';
import Waveform from './Waveform';

export const GlobalTTSPlayer = () => {
  const {
    ttsState,
    pauseTTS,
    resumeTTS,
    stopTTS,
    preferences,
    updatePreference,
    announce,
  } = useAccessibility();

  if (!ttsState.isPlaying && !ttsState.isPaused) {
    return null;
  }

  const total = Math.max(1, ttsState.totalChunks || 1);
  const progressPct = Math.min(100, (((ttsState.chunkIndex || 0) + 1) / total) * 100);

  return (
    <div
      role="region"
      aria-label="Audio playback controls"
      className="fixed bottom-4 left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto sm:w-full sm:max-w-3xl z-50 rounded-shell bg-surface border border-rule-strong shadow-overlay overflow-hidden panel-enter"
    >
      <div className="h-1 bg-surface-2 w-full" aria-hidden="true">
        <div
          className="h-full bg-accent origin-left transition-transform duration-300"
          style={{ transform: `scaleX(${progressPct / 100})` }}
        />
      </div>

      <div className="px-4 py-3 sm:px-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span className="w-9 h-9 rounded-full bg-accent-soft text-accent-ink flex items-center justify-center shrink-0">
            <Waveform active={!ttsState.isPaused} className="h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink">
              {ttsState.isPaused ? 'Paused' : 'Reading aloud'} ({(ttsState.chunkIndex || 0) + 1} of {total})
            </p>
            <p className="text-sm text-ink-muted truncate">
              {ttsState.currentChunk || 'Preparing audio...'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {ttsState.isPaused ? (
            <button
              type="button"
              onClick={resumeTTS}
              aria-label="Resume reading"
              className="btn-primary py-1.5 px-3.5 text-sm"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Resume
            </button>
          ) : (
            <button
              type="button"
              onClick={pauseTTS}
              aria-label="Pause reading"
              className="btn-secondary py-1.5 px-3.5 text-sm"
            >
              <Pause className="w-4 h-4" aria-hidden="true" />
              Pause
            </button>
          )}

          <button
            type="button"
            onClick={stopTTS}
            aria-label="Stop reading"
            className="btn-quiet py-1.5 px-3 text-sm text-danger hover:bg-danger-soft"
          >
            <Square className="w-3.5 h-3.5" aria-hidden="true" />
            Stop
          </button>

          <div className="flex items-center gap-1 pl-2 border-l border-rule">
            {[0.75, 1.0, 1.25, 1.5].map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => {
                  updatePreference('speechRate', speed);
                  announce(`Speech speed set to ${speed}x`);
                }}
                aria-label={`Speech speed ${speed}x`}
                aria-pressed={preferences.speechRate === speed}
                className={`px-2 py-1 text-sm rounded-full font-semibold transition-colors ${
                  preferences.speechRate === speed
                    ? 'bg-accent text-accent-contrast'
                    : 'text-ink-muted hover:bg-surface-2 hover:text-ink'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalTTSPlayer;
