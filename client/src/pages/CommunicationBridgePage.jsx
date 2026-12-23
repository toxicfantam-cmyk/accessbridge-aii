import React, { useState } from 'react';
import api from '../services/api';
import { useAccessibility } from '../context/AccessibilityContext';
import { useToast } from '../components/Toast';
import stt from '../services/sttService';
import Waveform from '../components/Waveform';
import {
  Mic,
  MicOff,
  Volume2,
  Send,
  Brain,
} from 'lucide-react';

const DEMO_SCENARIOS = [
  {
    title: 'Clinic prescription',
    role: 'Doctor to patient',
    message:
      'Take 500mg amoxicillin clavulanate orally every twelve hours with meals for seven consecutive days. Discontinue if urticaria develops.',
    targetLang: 'es',
  },
  {
    title: 'Bank account fee',
    role: 'Advisor to client',
    message:
      'Failure to maintain an aggregate minimum daily ledger balance of $1,500 incurs a recurring monthly maintenance assessment of $12.',
    targetLang: 'fr',
  },
  {
    title: 'Lease quiet hours',
    role: 'Manager to tenant',
    message:
      'Quiet hours commence at 22:00 hours nightly. Any sound emission exceeding 55 decibels constitutes a contractual breach.',
    targetLang: 'de',
  },
];

export const CommunicationBridgePage = () => {
  const { preferences, speakText, announce } = useAccessibility();
  const { showToast } = useToast();

  const [userAMessage, setUserAMessage] = useState('');
  const [userALang, setUserALang] = useState('en-US');
  const [isListeningA, setIsListeningA] = useState(false);

  const [userBLang, setUserBLang] = useState(preferences.preferredLanguage === 'en' ? 'es' : preferences.preferredLanguage);
  const [userBReply, setUserBReply] = useState('');
  const [isListeningB, setIsListeningB] = useState(false);

  const [bridgeMode, setBridgeMode] = useState('both');
  const [loading, setLoading] = useState(false);
  const [conversation, setConversation] = useState([
    {
      sender: 'Speaker A',
      original:
        'Please abstain from consuming non-steroidal anti-inflammatory medications for seven consecutive days.',
      simplified:
        'Please stop taking ibuprofen and similar anti-inflammatory pain relievers for 7 days in a row.',
      translated:
        'Por favor, evite tomar medicamentos antiinflamatorios durante siete dias seguidos.',
      timestamp: 'Sample',
    },
  ]);

  const toggleListening = (who) => {
    const isA = who === 'A';
    const currentlyListening = isA ? isListeningA : isListeningB;

    if (currentlyListening) {
      stt.stopListening();
      if (isA) setIsListeningA(false);
      else setIsListeningB(false);
      return;
    }

    if (!stt.isSupported()) {
      showToast('Speech recognition works in Chrome, Edge, or Safari', 'error');
      return;
    }

    if (isA) setIsListeningA(true);
    else setIsListeningB(true);
    announce(`Listening to speaker ${who}.`);

    stt.startListening({
      lang: isA ? userALang : userBLang.startsWith('es') ? 'es-ES' : 'en-US',
      onResult: ({ fullText }) => {
        if (isA) setUserAMessage(fullText);
        else setUserBReply(fullText);
      },
      onError: (err) => {
        if (isA) setIsListeningA(false);
        else setIsListeningB(false);
        showToast(err.message || 'Microphone error', 'error');
      },
      onEnd: () => {
        if (isA) setIsListeningA(false);
        else setIsListeningB(false);
      },
    });
  };

  const handleBridgeSend = async (senderName = 'Speaker A') => {
    const textToSend = senderName === 'Speaker A' ? userAMessage : userBReply;
    if (!textToSend.trim() || loading) return;

    setLoading(true);
    announce('Simplifying and translating message.');

    try {
      const response = await api.post('/communicate/bridge', {
        message: textToSend.trim(),
        sourceLanguage: senderName === 'Speaker A' ? userALang.slice(0, 2) : userBLang,
        targetLanguage: senderName === 'Speaker A' ? userBLang : userALang.slice(0, 2),
        mode: bridgeMode,
      });

      if (response.data?.data) {
        const result = response.data.data;
        setConversation((prev) => [
          ...prev,
          {
            sender: senderName,
            original: result.original,
            simplified: result.simplified,
            translated: result.translated,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);

        if (senderName === 'Speaker A') setUserAMessage('');
        else setUserBReply('');

        const spoken = userBLang !== 'en' && result.translated ? result.translated : result.simplified;
        speakText(spoken);
        showToast('Message bridged and read aloud', 'success', 2400);
      }
    } catch {
      showToast('Could not process message right now', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main id="main-content" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-14 space-y-10">
      {/* Editorial Header with Photography */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.02em] leading-[1.08] text-ink">
            Communication bridge
          </h1>
          <p className="text-lg text-ink-muted max-w-xl leading-relaxed">
            Speak or type complex language on the left. Receive plain wording, translation, and automatic speech playback on the right.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {DEMO_SCENARIOS.map((sc) => (
              <button
                key={sc.title}
                type="button"
                onClick={() => {
                  setUserAMessage(sc.message);
                  setUserBLang(sc.targetLang);
                  showToast(`Loaded "${sc.title}"`, 'info', 2000);
                }}
                className="px-3.5 py-2 rounded-full border border-rule bg-surface hover:border-accent hover:text-accent-ink text-sm font-semibold text-ink transition-colors"
              >
                {sc.title} ({sc.targetLang.toUpperCase()})
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 min-w-0">
          <div className="photo-frame aspect-[16/9] shadow-soft">
            <img
              src="/images/bridge-conversation.jpg"
              alt="Two people conversing calmly across a bright sunlit table"
              width="960"
              height="540"
            />
          </div>
        </div>
      </div>

      {/* Split Screen Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Speaker A */}
        <section
          aria-labelledby="speaker-a-heading"
          className="rounded-shell bg-surface border border-rule shadow-soft p-6 sm:p-7 flex flex-col gap-5 min-h-[540px]"
        >
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-rule">
            <div>
              <h2 id="speaker-a-heading" className="font-display text-2xl font-medium text-ink">
                Speaker A
              </h2>
              <p className="text-sm text-ink-muted">Speaks or types the original message</p>
            </div>
            <select
              aria-label="Speaker A language"
              value={userALang}
              onChange={(e) => setUserALang(e.target.value)}
              className="input-field w-auto py-2 px-3 text-sm font-semibold"
            >
              <option value="en-US">English</option>
              <option value="es-ES">Spanish</option>
              <option value="fr-FR">French</option>
            </select>
          </div>

          <div className="flex-1 flex flex-col gap-3">
            <label htmlFor="user-a-text" className="text-sm font-bold text-ink">
              Message input
            </label>
            <textarea
              id="user-a-text"
              value={userAMessage}
              onChange={(e) => setUserAMessage(e.target.value)}
              placeholder={isListeningA ? 'Listening to speech...' : 'Speak with the microphone or type here...'}
              className="input-field flex-1 min-h-[200px] resize-none text-base leading-relaxed"
            />
          </div>

          {isListeningA && (
            <div className="flex items-center gap-2.5 text-sm font-semibold text-accent-ink">
              <Waveform active />
              <span>Microphone listening live</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => toggleListening('A')}
              aria-pressed={isListeningA}
              className={isListeningA ? 'btn-secondary border-danger text-danger flex-1' : 'btn-secondary flex-1'}
            >
              {isListeningA ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {isListeningA ? 'Stop microphone' : 'Start speaking'}
            </button>
            <button
              type="button"
              onClick={() => handleBridgeSend('Speaker A')}
              disabled={!userAMessage.trim() || loading}
              className="btn-primary flex-1"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {loading ? 'Sending...' : 'Send to bridge'}
            </button>
          </div>

          <div className="pt-4 border-t border-rule flex items-center justify-between gap-3 flex-wrap">
            <span className="text-sm font-semibold text-ink-muted">Processing mode</span>
            <div className="flex gap-1 p-1 rounded-full bg-surface-2 border border-rule">
              {[
                { id: 'simplify', label: 'Simplify' },
                { id: 'translate', label: 'Translate' },
                { id: 'both', label: 'Both' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setBridgeMode(m.id)}
                  aria-pressed={bridgeMode === m.id}
                  className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors ${
                    bridgeMode === m.id
                      ? 'bg-accent text-accent-contrast'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Listener B */}
        <section
          aria-labelledby="speaker-b-heading"
          className="rounded-shell bg-surface border border-rule shadow-soft p-6 sm:p-7 flex flex-col gap-5 min-h-[540px]"
        >
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-rule">
            <div>
              <h2 id="speaker-b-heading" className="font-display text-2xl font-medium text-ink">
                Listener B
              </h2>
              <p className="text-sm text-ink-muted">Receives plain wording and audio</p>
            </div>
            <select
              aria-label="Listener B language"
              value={userBLang}
              onChange={(e) => setUserBLang(e.target.value)}
              className="input-field w-auto py-2 px-3 text-sm font-semibold"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="hi">Hindi</option>
              <option value="zh">Chinese</option>
            </select>
          </div>

          <div
            className="flex-1 overflow-y-auto space-y-5 pr-1 max-h-[340px]"
            aria-live="polite"
            role="log"
          >
            {conversation.map((item, idx) => (
              <div
                key={idx}
                className="pb-5 border-b border-rule last:border-b-0 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-accent-ink inline-flex items-center gap-1.5">
                    <Brain className="w-4 h-4" aria-hidden="true" />
                    {item.sender} ({item.timestamp})
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(userBLang !== 'en' && item.translated ? item.translated : item.simplified)}
                    aria-label="Read message aloud"
                    className="btn-quiet py-1 px-2.5 text-sm text-accent-ink"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    Listen
                  </button>
                </div>

                <p className="text-lg font-bold text-ink leading-snug">{item.simplified}</p>

                {userBLang !== 'en' && item.translated && (
                  <p className="text-base text-ink-muted leading-relaxed">
                    {userBLang.toUpperCase()}: {item.translated}
                  </p>
                )}

                <details className="text-sm text-ink-muted pt-1">
                  <summary className="cursor-pointer font-semibold hover:text-ink">
                    Original wording
                  </summary>
                  <p className="mt-1.5 text-sm leading-relaxed">{item.original}</p>
                </details>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-rule space-y-2">
            <label htmlFor="user-b-reply" className="text-sm font-bold text-ink">
              Reply from Listener B
            </label>
            <div className="flex items-center gap-2">
              <input
                id="user-b-reply"
                type="text"
                value={userBReply}
                onChange={(e) => setUserBReply(e.target.value)}
                placeholder={isListeningB ? 'Listening...' : 'Speak or type a reply...'}
                className="input-field flex-1 rounded-full py-2.5"
              />
              <button
                type="button"
                onClick={() => toggleListening('B')}
                aria-label={isListeningB ? 'Stop reply microphone' : 'Speak reply'}
                aria-pressed={isListeningB}
                className={`p-3 rounded-full border shrink-0 transition-colors ${
                  isListeningB
                    ? 'bg-danger text-white border-danger'
                    : 'bg-surface-2 text-ink border-rule hover:border-rule-strong'
                }`}
              >
                {isListeningB ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => handleBridgeSend('Speaker B')}
                disabled={!userBReply.trim() || loading}
                aria-label="Send reply"
                className="btn-primary p-3 rounded-full shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default CommunicationBridgePage;
