import React, { useState } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { useToast } from './Toast';
import {
  FileText,
  CheckCircle2,
  Calendar,
  MapPin,
  Globe2,
  Volume2,
  Copy,
  Check,
  Download,
} from 'lucide-react';

export const TransformationResult = ({ transformation }) => {
  const [activeTab, setActiveTab] = useState('easyRead');
  const [copied, setCopied] = useState(false);
  const [activeBullet, setActiveBullet] = useState(null);
  const { speakText, announce } = useAccessibility();
  const { showToast } = useToast();

  if (!transformation) return null;

  const {
    originalType = 'text',
    originalFileName = 'Document',
    originalText = '',
    summary = '',
    easyRead = [],
    keyInfo = { deadlines: [], locations: [], actions: [] },
    translation = '',
    targetLanguage = 'en',
  } = transformation;

  const tabs = [
    { id: 'easyRead', label: 'Easy Read', icon: CheckCircle2 },
    { id: 'keyInfo', label: 'Key info', icon: Calendar },
    { id: 'translation', label: 'Translation', icon: Globe2 },
    { id: 'original', label: 'Original', icon: FileText },
  ];

  const activeTabIndex = Math.max(0, tabs.findIndex((t) => t.id === activeTab));

  const handleCopyCurrent = async () => {
    let contentToCopy = '';
    if (activeTab === 'easyRead') {
      contentToCopy = `${summary}\n\n${easyRead.map((p) => `- ${p}`).join('\n')}`;
    } else if (activeTab === 'keyInfo') {
      contentToCopy = `Deadlines:\n${keyInfo.deadlines?.join('\n')}\n\nActions:\n${keyInfo.actions?.join('\n')}\n\nLocations:\n${keyInfo.locations?.join('\n')}`;
    } else if (activeTab === 'translation') {
      contentToCopy = translation || 'No translation available.';
    } else {
      contentToCopy = originalText || summary;
    }

    try {
      await navigator.clipboard.writeText(contentToCopy);
      setCopied(true);
      announce('Content copied to clipboard.');
      showToast('Copied to clipboard', 'success', 2200);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Could not access clipboard', 'error');
    }
  };

  const handleListenTab = () => {
    let textToSpeak = '';
    if (activeTab === 'easyRead') {
      textToSpeak = `${summary}. Easy Read points: ${easyRead.join('. ')}`;
    } else if (activeTab === 'keyInfo') {
      const d = keyInfo.deadlines?.length ? `Deadlines: ${keyInfo.deadlines.join(', ')}.` : '';
      const a = keyInfo.actions?.length ? `Actions: ${keyInfo.actions.join(', ')}.` : '';
      const l = keyInfo.locations?.length ? `Locations: ${keyInfo.locations.join(', ')}.` : '';
      textToSpeak = `${d} ${a} ${l}` || summary;
    } else if (activeTab === 'translation') {
      textToSpeak = translation || summary;
    } else {
      textToSpeak = originalText?.slice(0, 1500) || summary;
    }

    speakText(textToSpeak);
    showToast('Reading active view aloud', 'info', 2200);
  };

  const handleDownloadSummary = () => {
    const textBlob = new Blob(
      [
        `AccessBridge AI — Accessible Report\n\n`,
        `Document: ${originalFileName} (${originalType.toUpperCase()})\n\n`,
        `Summary:\n${summary}\n\n`,
        `Easy Read:\n${easyRead.map((b, i) => `${i + 1}. ${b}`).join('\n')}\n\n`,
        `Deadlines:\n${keyInfo.deadlines?.map((d) => `- ${d}`).join('\n') || 'None'}\n\n`,
        `Actions:\n${keyInfo.actions?.map((a) => `- ${a}`).join('\n') || 'None'}\n\n`,
        `Locations:\n${keyInfo.locations?.map((l) => `- ${l}`).join('\n') || 'None'}\n\n`,
        translation ? `Translation (${targetLanguage}):\n${translation}\n\n` : '',
      ],
      { type: 'text/plain;charset=utf-8' }
    );

    const url = URL.createObjectURL(textBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AccessBridge_${originalFileName.replace(/\.[^/.]+$/, '')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    announce('Accessible report downloaded.');
    showToast('Report exported', 'success', 2400);
  };

  const onTabKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = tabs[(idx + 1) % tabs.length];
      setActiveTab(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
      setActiveTab(prev.id);
    }
  };

  return (
    <article
      aria-label="Transformed document results"
      className="rounded-shell bg-surface border border-rule shadow-soft overflow-hidden panel-enter"
    >
      {/* Header & Summary */}
      <div className="p-6 sm:p-8 border-b border-rule bg-surface-2/40 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-accent-ink truncate">
              {originalType.toUpperCase()} transformed — {originalFileName}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-ink mt-1">
              Accessible summary
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleListenTab}
              className="btn-primary py-2 px-4 text-sm"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              Listen
            </button>
            <button
              type="button"
              onClick={handleCopyCurrent}
              aria-label="Copy active view"
              className="btn-secondary py-2 px-3.5 text-sm"
            >
              {copied ? <Check className="w-4 h-4 text-accent-ink" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={handleDownloadSummary}
              aria-label="Download text report"
              className="btn-secondary py-2 px-3.5 text-sm"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Export
            </button>
          </div>
        </div>

        <p className="font-display text-xl sm:text-2xl leading-relaxed text-ink max-w-3xl">
          {summary}
        </p>
      </div>

      {/* Sliding Pill Tab Bar */}
      <div className="px-6 sm:px-8 pt-5">
        <div
          role="tablist"
          aria-label="Transformation views"
          className="relative grid grid-cols-2 sm:grid-cols-4 p-1 rounded-full bg-surface-2 border border-rule"
        >
          <div
            aria-hidden="true"
            className="hidden sm:block absolute top-1 bottom-1 left-1 w-[calc(25%-2px)] rounded-full bg-surface border border-rule shadow-sm transition-transform duration-250 ease-out"
            style={{ transform: `translateX(${activeTabIndex * 100}%)` }}
          />
          {tabs.map((tab, idx) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onKeyDown={(e) => onTabKeyDown(e, idx)}
                onClick={() => {
                  setActiveTab(tab.id);
                  announce(`Switched to ${tab.label}`);
                }}
                className={`relative z-10 flex items-center justify-center gap-2 py-2.5 px-3 rounded-full text-sm font-bold transition-colors ${
                  selected
                    ? 'text-accent-ink bg-surface sm:bg-transparent border sm:border-0 border-rule'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab Panel */}
      <div className="p-6 sm:p-8">
        {activeTab === 'easyRead' && (
          <div id="panel-easyRead" role="tabpanel" aria-labelledby="tab-easyRead" className="panel-enter">
            <p className="text-sm text-ink-muted mb-5">
              Short sentences in active voice. Select the speaker icon beside any line to hear it alone.
            </p>
            <ol className="divide-y divide-rule border-t border-b border-rule">
              {easyRead.map((bullet, idx) => {
                const isActive = activeBullet === idx;
                return (
                  <li
                    key={idx}
                    className={`flex items-start gap-4 py-4 px-2 -mx-2 rounded-control transition-colors ${
                      isActive ? 'bg-accent-soft/70' : 'hover:bg-surface-2/60'
                    }`}
                  >
                    <span className="font-display text-xl font-medium text-accent-ink tabular-nums w-7 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p className="text-base sm:text-lg text-ink leading-relaxed flex-1">
                      {bullet}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveBullet(idx);
                        speakText(bullet);
                      }}
                      aria-label={`Read point ${idx + 1} aloud`}
                      className="p-2 rounded-full text-ink-muted hover:text-accent-ink hover:bg-surface transition-colors shrink-0"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {activeTab === 'keyInfo' && (
          <div id="panel-keyInfo" role="tabpanel" aria-labelledby="tab-keyInfo" className="panel-enter">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-rule border-t border-b border-rule">
              <div className="py-5 md:pr-6 space-y-3">
                <h3 className="text-base font-bold text-warm flex items-center gap-2">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  Deadlines
                </h3>
                {keyInfo.deadlines?.length ? (
                  <ul className="space-y-2.5 text-base text-ink">
                    {keyInfo.deadlines.map((item, i) => (
                      <li key={i} className="leading-snug">{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-ink-muted">No deadlines found.</p>
                )}
              </div>

              <div className="py-5 md:px-6 space-y-3">
                <h3 className="text-base font-bold text-accent-ink flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Required actions
                </h3>
                {keyInfo.actions?.length ? (
                  <ul className="space-y-2.5 text-base text-ink">
                    {keyInfo.actions.map((item, i) => (
                      <li key={i} className="leading-snug">{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-ink-muted">No actions required.</p>
                )}
              </div>

              <div className="py-5 md:pl-6 space-y-3">
                <h3 className="text-base font-bold text-ink flex items-center gap-2">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  Locations and portals
                </h3>
                {keyInfo.locations?.length ? (
                  <ul className="space-y-2.5 text-base text-ink">
                    {keyInfo.locations.map((item, i) => (
                      <li key={i} className="leading-snug">{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-ink-muted">No locations listed.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'translation' && (
          <div id="panel-translation" role="tabpanel" aria-labelledby="tab-translation" className="panel-enter space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-ink flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-accent-ink" aria-hidden="true" />
                Translation ({targetLanguage.toUpperCase()})
              </h3>
              {translation && (
                <button
                  type="button"
                  onClick={() => speakText(translation)}
                  className="btn-quiet text-accent-ink"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  Listen
                </button>
              )}
            </div>
            {translation ? (
              <p className="text-lg leading-relaxed text-ink whitespace-pre-wrap border-t border-rule pt-5">
                {translation}
              </p>
            ) : (
              <p className="text-base text-ink-muted border-t border-rule pt-5">
                English is selected. Choose another target language in the transform form to generate a translated summary.
              </p>
            )}
          </div>
        )}

        {activeTab === 'original' && (
          <div id="panel-original" role="tabpanel" aria-labelledby="tab-original" className="panel-enter space-y-4">
            <h3 className="text-base font-bold text-ink">Extracted source text</h3>
            <div className="p-5 rounded-control bg-surface-2 text-sm text-ink max-h-96 overflow-y-auto whitespace-pre-wrap leading-relaxed">
              {originalText || summary || 'Raw source text unavailable.'}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

export default TransformationResult;
