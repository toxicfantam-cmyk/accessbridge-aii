import React, { useState, useRef } from 'react';
import api from '../services/api';
import { useAccessibility } from '../context/AccessibilityContext';
import { useToast } from '../components/Toast';
import TransformationResult from '../components/TransformationResult';
import DocumentQA from '../components/DocumentQA';
import LoadingSkeleton from '../components/LoadingSkeleton';
import {
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Globe2,
  Brain,
  RotateCcw,
  FileText,
  ArrowRight,
  X,
} from 'lucide-react';

const SAMPLE_TEMPLATES = [
  {
    title: 'Housing notice',
    summary: 'Tenancy re-certification & deadline',
    content:
      'Notice of Mandatory Tenancy Re-Certification: In accordance with Subsection 4.8 of Municipal Directive 109, all residing tenants must provide certified verification of household gross revenue within twenty-one (21) calendar days of notice receipt. Failure to supply certified documentation shall result in forfeiture of subsidy allocations and immediate initiation of tenancy review proceedings at the Municipal Housing Arbitration Tribunal, 450 Commerce Plaza, Room 302.',
  },
  {
    title: 'Medical discharge',
    summary: 'Post-procedure care & clinic date',
    content:
      'Patient Post-Procedure Protocol: Cease non-steroidal anti-inflammatory medication (NSAIDs) for a duration of seven days post-arthroscopy. Dressing must remain desiccated and sterilized until clinical inspection on October 24th at St. Jude Ambulatory Clinic, Suite 410. In the event of acute pyrexia exceeding 101.5F or peripheral erythema, present forthwith to the emergency evaluation department.',
  },
  {
    title: 'Loan term sheet',
    summary: 'Variable APR & payment schedule',
    content:
      'Variable Rate Consumer Credit Facility: The introductory annual percentage rate (APR) of 4.25% will amortize into a prime-adjusted floating tier calculated at WSJ Prime plus 3.85% effective on the second anniversary of origination. Minimum monthly remittances are due punctually by 5:00 PM EST on the 1st day of each billing cycle to avoid incurring a $39 delinquency surcharge.',
  },
];

export const TransformWizardPage = () => {
  const { preferences, announce, speakText } = useAccessibility();
  const { showToast } = useToast();
  const [selectedFile, setSelectedFile] = useState(null);
  const [pastedText, setPastedText] = useState('');
  const [targetLanguage, setTargetLanguage] = useState(preferences.preferredLanguage || 'en');
  const [cognitiveSupport, setCognitiveSupport] = useState(preferences.cognitiveSupport || 'simplified');
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [transformation, setTransformation] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (file) => {
    setError('');
    setSelectedFile(file);
    setPastedText('');
    announce(`File selected: ${file.name}`);
    showToast(`Ready to transform ${file.name}`, 'info', 2400);
  };

  const handleSampleClick = (template) => {
    setError('');
    setSelectedFile(null);
    setPastedText(template.content);
    announce(`Loaded sample: ${template.title}`);
    showToast(`Loaded "${template.title}" sample`, 'info', 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile && !pastedText.trim()) {
      const msg = 'Upload a PDF, image, or text file, or paste document text below.';
      setError(msg);
      announce(msg);
      return;
    }

    setError('');
    setLoading(true);
    setTransformation(null);
    announce('Transforming document now.');

    try {
      const formData = new FormData();
      if (selectedFile) formData.append('file', selectedFile);
      if (pastedText.trim()) formData.append('text', pastedText.trim());
      formData.append('targetLanguage', targetLanguage);
      formData.append('cognitiveSupport', cognitiveSupport);

      const response = await api.post('/transform', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data?.transformation) {
        setTransformation(response.data.transformation);
        announce('Transformation complete.');
        showToast('Document transformed', 'success');
        if (preferences.autoTTS) {
          speakText(response.data.transformation.summary);
        }
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to transform document. Please try again.';
      setError(msg);
      announce(`Error: ${msg}`);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPastedText('');
    setTransformation(null);
    setError('');
    announce('Ready for a new document.');
  };

  return (
    <main id="main-content" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-14">
      {/* Page Header */}
      {!transformation && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Studio Form */}
          <div className="lg:col-span-8 space-y-8 min-w-0">
            <div className="space-y-3">
              <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.02em] leading-[1.08] text-ink">
                Transform a document
              </h1>
              <p className="text-lg text-ink-muted max-w-2xl">
                Drop a PDF, letter photo, or plain text. Receive a two-sentence summary, Easy Read points, deadlines, and grounded Q&A.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="rounded-shell bg-surface border border-rule shadow-soft p-6 sm:p-8 space-y-7"
            >
              {/* Drag & Drop Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files?.[0]) handleFileSelect(e.dataTransfer.files[0]);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                aria-label="Upload PDF, image, or text document. Press Enter or Space to browse."
                className={`rounded-shell border-2 border-dashed p-8 sm:p-10 text-center cursor-pointer transition-[border-color,background-color,transform] duration-200 ${
                  isDragging
                    ? 'border-accent bg-accent-soft scale-[1.01]'
                    : selectedFile
                    ? 'border-accent bg-accent-soft/50'
                    : 'border-rule-strong bg-surface-2/40 hover:border-accent hover:bg-surface-2'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  id="file-upload-input"
                  accept=".pdf,image/png,image/jpeg,image/webp,text/plain"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleFileSelect(e.target.files[0]);
                  }}
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="max-w-sm mx-auto space-y-3">
                  <div className="w-12 h-12 rounded-full bg-surface border border-rule text-accent-ink mx-auto flex items-center justify-center">
                    {selectedFile ? (
                      <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                    ) : (
                      <UploadCloud className="w-6 h-6" aria-hidden="true" />
                    )}
                  </div>

                  {selectedFile ? (
                    <div className="space-y-1">
                      <p className="font-bold text-base text-ink truncate">{selectedFile.name}</p>
                      <p className="text-sm text-ink-muted">
                        {(selectedFile.size / 1024).toFixed(1)} KB — click to replace
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                        }}
                        className="btn-quiet text-sm text-danger mx-auto mt-1"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                        Remove file
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="font-bold text-base text-ink">
                        Drop a file here, or click to browse
                      </p>
                      <p className="text-sm text-ink-muted">
                        PDF, PNG, JPG, WEBP, or TXT up to 15 MB
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Paste Text */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="pasted-text-input" className="text-sm font-bold text-ink">
                    Or paste text directly
                  </label>
                  {pastedText && (
                    <span className="text-sm text-ink-muted tabular-nums">
                      {pastedText.trim().split(/\s+/).length} words
                    </span>
                  )}
                </div>
                <textarea
                  id="pasted-text-input"
                  rows={5}
                  value={pastedText}
                  onChange={(e) => {
                    setPastedText(e.target.value);
                    if (e.target.value.trim()) setSelectedFile(null);
                  }}
                  placeholder="Paste a housing letter, discharge note, policy clause, or form text..."
                  className="input-field resize-y leading-relaxed"
                />
              </div>

              {/* Sample Templates */}
              <div className="space-y-2.5">
                <p className="text-sm font-bold text-ink">Try a sample document</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {SAMPLE_TEMPLATES.map((tpl) => {
                    const active = pastedText === tpl.content;
                    return (
                      <button
                        key={tpl.title}
                        type="button"
                        onClick={() => handleSampleClick(tpl)}
                        className={`p-3.5 rounded-control border text-left transition-colors ${
                          active
                            ? 'border-accent bg-accent-soft text-accent-ink'
                            : 'border-rule bg-surface hover:bg-surface-2 hover:border-rule-strong text-ink'
                        }`}
                      >
                        <span className="font-bold text-sm flex items-center gap-1.5">
                          <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                          {tpl.title}
                        </span>
                        <span className="text-sm text-ink-muted block mt-1">{tpl.summary}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Output Preferences */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-rule">
                <div className="space-y-1.5 pt-2">
                  <label htmlFor="wizard-target-language" className="text-sm font-bold text-ink flex items-center gap-1.5">
                    <Globe2 className="w-4 h-4 text-accent-ink" aria-hidden="true" />
                    Translation language
                  </label>
                  <select
                    id="wizard-target-language"
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    className="input-field font-medium"
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish (Espanol)</option>
                    <option value="fr">French (Francais)</option>
                    <option value="de">German (Deutsch)</option>
                    <option value="hi">Hindi</option>
                    <option value="zh">Chinese (Simplified)</option>
                    <option value="ar">Arabic</option>
                    <option value="pt">Portuguese</option>
                    <option value="tl">Tagalog</option>
                    <option value="vi">Vietnamese</option>
                  </select>
                </div>

                <div className="space-y-1.5 pt-2">
                  <label htmlFor="wizard-cognitive-level" className="text-sm font-bold text-ink flex items-center gap-1.5">
                    <Brain className="w-4 h-4 text-accent-ink" aria-hidden="true" />
                    Reading support level
                  </label>
                  <select
                    id="wizard-cognitive-level"
                    value={cognitiveSupport}
                    onChange={(e) => setCognitiveSupport(e.target.value)}
                    className="input-field font-medium"
                  >
                    <option value="standard">Standard summary</option>
                    <option value="simplified">Easy Read (B1/B2 English)</option>
                    <option value="maximum">Maximum clarity</option>
                  </select>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="p-4 rounded-control bg-danger-soft border border-danger text-danger text-sm font-semibold flex items-center gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 text-base"
              >
                Transform document
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          {/* Right Editorial Guide Column */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 min-w-0">
            <div className="photo-frame aspect-[4/3] shadow-soft">
              <img
                src="/images/focus-reading.jpg"
                alt="A young adult reading peacefully with a tablet and notebook at a sunlit timber desk"
                width="800"
                height="600"
              />
            </div>

            <div className="space-y-4 border-t border-rule pt-5">
              <h2 className="font-display text-2xl font-medium text-ink">
                What you get back
              </h2>
              <ol className="space-y-3 text-sm text-ink-muted">
                <li className="flex gap-3">
                  <span className="font-display text-base text-accent-ink tabular-nums">01</span>
                  <span>A two-sentence summary in plain language you can listen to immediately.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-display text-base text-accent-ink tabular-nums">02</span>
                  <span>Short Easy Read bullets plus extracted deadlines, actions, and locations.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-display text-base text-accent-ink tabular-nums">03</span>
                  <span>A grounded Q&A panel that answers strictly from the uploaded text.</span>
                </li>
              </ol>
            </div>
          </aside>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="max-w-4xl mx-auto py-8">
          <LoadingSkeleton label="Preparing your accessible view" />
        </div>
      )}

      {/* Results + Attached Q&A */}
      {transformation && (
        <div className="space-y-8 panel-enter">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-rule pb-6">
            <div>
              <p className="text-sm font-semibold text-accent-ink">Transformation ready</p>
              <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink mt-1">
                {transformation.originalFileName || 'Transformed document'}
              </h1>
            </div>
            <button type="button" onClick={handleReset} className="btn-secondary shrink-0">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Transform another
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 min-w-0">
              <TransformationResult transformation={transformation} />
            </div>
            <div className="lg:col-span-5 lg:sticky lg:top-24 min-w-0">
              <DocumentQA
                transformationId={transformation._id}
                suggestedQuestions={transformation.suggestedQuestions}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default TransformWizardPage;
