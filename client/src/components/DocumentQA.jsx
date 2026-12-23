import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useAccessibility } from '../context/AccessibilityContext';
import { useToast } from './Toast';
import stt from '../services/sttService';
import Waveform from './Waveform';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  ShieldCheck,
  Loader2,
  MessageSquare,
} from 'lucide-react';

export const DocumentQA = ({ transformationId, suggestedQuestions = [] }) => {
  const [messages, setMessages] = useState([]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const { speakText, announce } = useAccessibility();
  const { showToast } = useToast();
  const chatBottomRef = useRef(null);

  useEffect(() => {
    if (!transformationId) return;
    const fetchHistory = async () => {
      try {
        const response = await api.get(`/chat/${transformationId}`);
        if (response.data?.messages) {
          setMessages(response.data.messages);
        }
      } catch {
        // Silent fallback on empty history
      }
    };
    fetchHistory();
  }, [transformationId]);

  useEffect(() => {
    if (messages.length > 0) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleAsk = async (questionText = inputQuestion) => {
    const q = questionText.trim();
    if (!q || loading || !transformationId) return;

    setInputQuestion('');
    setLoading(true);
    announce(`Asking: ${q}`);

    setMessages((prev) => [...prev, { role: 'user', content: q, _id: `u-${Date.now()}` }]);

    try {
      const response = await api.post(`/chat/${transformationId}`, { question: q });
      if (response.data?.answer) {
        setMessages((prev) => [
          ...prev,
          { role: 'model', content: response.data.answer, _id: `m-${Date.now()}` },
        ]);
        announce(`Answer ready: ${response.data.answer.slice(0, 120)}`);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          content: 'Could not reach the assistant right now. Please try again in a moment.',
          _id: `e-${Date.now()}`,
        },
      ]);
      showToast('Could not retrieve answer', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      stt.stopListening();
      setIsListening(false);
      return;
    }

    if (!stt.isSupported()) {
      showToast('Voice input works in Chrome, Edge, or Safari', 'error');
      return;
    }

    setIsListening(true);
    announce('Listening for your question.');

    stt.startListening({
      lang: 'en-US',
      onResult: ({ fullText }) => setInputQuestion(fullText),
      onError: (err) => {
        setIsListening(false);
        showToast(err.message || 'Microphone unavailable', 'error');
      },
      onEnd: () => setIsListening(false),
    });
  };

  return (
    <section
      aria-label="Document question and answer"
      className="rounded-shell bg-surface border border-rule shadow-soft flex flex-col h-[600px] overflow-hidden"
    >
      <div className="px-6 py-5 border-b border-rule space-y-1">
        <h3 className="font-display text-2xl font-medium text-ink">Ask this document</h3>
        <p className="text-sm text-ink-muted inline-flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
          Answers stay grounded to your uploaded content.
        </p>
      </div>

      {suggestedQuestions.length > 0 && (
        <div className="px-6 py-3.5 border-b border-rule bg-surface-2/40 flex flex-wrap gap-2">
          {suggestedQuestions.slice(0, 3).map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleAsk(q)}
              disabled={loading}
              className="px-3 py-1.5 rounded-full text-sm font-medium border border-rule bg-surface text-ink hover:border-accent hover:text-accent-ink transition-colors text-left"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      <div
        className="flex-1 overflow-y-auto px-6 py-5 space-y-4"
        aria-live="polite"
        role="log"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center gap-3 text-ink-muted px-4">
            <MessageSquare className="w-6 h-6 text-accent-ink opacity-70" aria-hidden="true" />
            <p className="text-base max-w-xs">
              Ask about deadlines, required documents, contacts, or what to do first.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg._id || idx}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-base leading-relaxed ${
                    isUser
                      ? 'bg-accent text-accent-contrast rounded-br-sm'
                      : 'bg-surface-2 text-ink rounded-bl-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  {!isUser && (
                    <button
                      type="button"
                      onClick={() => speakText(msg.content)}
                      aria-label="Listen to answer"
                      className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink hover:opacity-80"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Listen
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}

        {loading && (
          <div className="inline-flex items-center gap-2 text-sm text-ink-muted px-3 py-2 rounded-full bg-surface-2">
            <Loader2 className="w-4 h-4 animate-spin text-accent" aria-hidden="true" />
            Checking the document...
          </div>
        )}
        <div ref={chatBottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk();
        }}
        className="p-4 border-t border-rule bg-surface"
      >
        {isListening && (
          <div className="flex items-center gap-2 text-sm font-semibold text-accent-ink mb-2 px-1">
            <Waveform active className="h-4" />
            <span>Listening to your question...</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <label htmlFor="qa-input" className="sr-only">
            Ask a question about this document
          </label>
          <input
            id="qa-input"
            type="text"
            value={inputQuestion}
            onChange={(e) => setInputQuestion(e.target.value)}
            placeholder={isListening ? 'Listening...' : 'Type or speak a question'}
            disabled={loading}
            className="input-field flex-1 rounded-full py-2.5"
          />
          <button
            type="button"
            onClick={handleVoiceInput}
            aria-label={isListening ? 'Stop voice input' : 'Ask using microphone'}
            aria-pressed={isListening}
            className={`p-3 rounded-full border transition-colors shrink-0 ${
              isListening
                ? 'bg-danger text-white border-danger'
                : 'bg-surface-2 text-ink border-rule hover:border-rule-strong'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            type="submit"
            disabled={loading || !inputQuestion.trim()}
            aria-label="Send question"
            className="btn-primary p-3 rounded-full shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </section>
  );
};

export default DocumentQA;
