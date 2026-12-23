import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { useToast } from '../components/Toast';
import { LogOut, Check, BookOpen, Volume2 } from 'lucide-react';

export const ProfileSettingsPage = () => {
  const { user, logout, updateProfilePreferences } = useAuth();
  const {
    preferences,
    updatePreference,
    readingRulerActive,
    setReadingRulerActive,
    speakText,
    announce,
  } = useAccessibility();
  const { showToast } = useToast();

  const handleSave = async () => {
    await updateProfilePreferences(preferences);
    announce('Preferences saved.');
    showToast('Preferences saved', 'success');
  };

  return (
    <main id="main-content" className="max-w-4xl mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-14 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-rule pb-8">
        <div>
          <h1 className="font-display text-4xl font-medium text-ink">Account and preferences</h1>
          <p className="text-base text-ink-muted mt-1">
            {user?.name || 'Guest profile'} — {user?.email || 'Local browser session'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            showToast('Signed out', 'info');
          }}
          className="btn-secondary text-danger border-danger/50 hover:bg-danger-soft shrink-0"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          Sign out
        </button>
      </div>

      <section className="rounded-shell bg-surface border border-rule shadow-soft p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-rule pb-4">
          <h2 className="font-display text-2xl font-medium text-ink">Reading settings</h2>
          <button type="button" onClick={handleSave} className="btn-primary py-2 px-4 text-sm">
            <Check className="w-4 h-4" aria-hidden="true" />
            Save
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label htmlFor="settings-contrast" className="text-sm font-bold text-ink block">
              Contrast theme
            </label>
            <select
              id="settings-contrast"
              value={preferences.contrast}
              onChange={(e) => updatePreference('contrast', e.target.value)}
              className="input-field"
            >
              <option value="standard">Archival Paper</option>
              <option value="soft-warm">Dyslexia Warm</option>
              <option value="high-contrast-dark">Dark AAA</option>
              <option value="high-contrast-light">Light AAA</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="settings-text-size" className="text-sm font-bold text-ink block">
              Text size
            </label>
            <select
              id="settings-text-size"
              value={preferences.textSize}
              onChange={(e) => updatePreference('textSize', e.target.value)}
              className="input-field"
            >
              <option value="small">Small</option>
              <option value="medium">Default</option>
              <option value="large">Large</option>
              <option value="xlarge">Extra large</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="settings-font" className="text-sm font-bold text-ink block">
              Font family
            </label>
            <select
              id="settings-font"
              value={preferences.fontFamily}
              onChange={(e) => updatePreference('fontFamily', e.target.value)}
              className="input-field"
            >
              <option value="system">Editorial (Newsreader + Atkinson)</option>
              <option value="dyslexic">Dyslexia legible</option>
              <option value="sans">Geometric sans</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="settings-cognitive" className="text-sm font-bold text-ink block">
              Simplification level
            </label>
            <select
              id="settings-cognitive"
              value={preferences.cognitiveSupport}
              onChange={(e) => updatePreference('cognitiveSupport', e.target.value)}
              className="input-field"
            >
              <option value="standard">Standard synthesis</option>
              <option value="simplified">Easy Read (B1/B2)</option>
              <option value="maximum">Maximum clarity</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-rule flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={readingRulerActive}
              onChange={(e) => setReadingRulerActive(e.target.checked)}
              className="w-5 h-5 accent-[var(--accent)]"
            />
            <span className="text-sm font-bold text-ink inline-flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-accent-ink" aria-hidden="true" />
              Focus reading ruler
            </span>
          </label>

          <button
            type="button"
            onClick={() => speakText(`Audio playback is set to ${preferences.speechRate} times speed.`)}
            className="btn-secondary py-2 px-4 text-sm"
          >
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            Test voice
          </button>
        </div>
      </section>
    </main>
  );
};

export default ProfileSettingsPage;
