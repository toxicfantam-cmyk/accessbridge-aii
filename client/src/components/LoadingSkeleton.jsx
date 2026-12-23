import React from 'react';
import Waveform from './Waveform';

export const LoadingSkeleton = ({ label = 'Analyzing your document...' }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="p-8 sm:p-10 rounded-shell bg-surface border border-rule shadow-soft space-y-7"
    >
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-accent-soft text-accent-ink flex items-center justify-center shrink-0">
          <Waveform active />
        </div>
        <div className="space-y-1.5">
          <p className="font-display text-2xl font-medium text-ink">{label}</p>
          <p className="text-sm text-ink-muted">
            Extracting structure, plain-language summary, deadlines, and questions.
          </p>
        </div>
      </div>

      <div className="space-y-3 animate-pulse">
        <div className="h-4 bg-surface-2 rounded-full w-full" />
        <div className="h-4 bg-surface-2 rounded-full w-11/12" />
        <div className="h-4 bg-surface-2 rounded-full w-3/4" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-rule animate-pulse">
        <div className="h-24 bg-surface-2 rounded-control" />
        <div className="h-24 bg-surface-2 rounded-control" />
        <div className="h-24 bg-surface-2 rounded-control" />
      </div>
    </div>
  );
};

export default LoadingSkeleton;
