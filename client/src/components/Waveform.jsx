import React from 'react';

export const Waveform = ({ active = true, className = '' }) => {
  if (!active) return null;
  return (
    <span className={`inline-flex items-center gap-[3px] h-5 ${className}`} aria-hidden="true">
      <span className="waveform-bar" />
      <span className="waveform-bar" />
      <span className="waveform-bar" />
      <span className="waveform-bar" />
      <span className="waveform-bar" />
    </span>
  );
};

export default Waveform;
