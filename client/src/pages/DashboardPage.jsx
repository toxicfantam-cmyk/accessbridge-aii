import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { useToast } from '../components/Toast';
import TransformationResult from '../components/TransformationResult';
import DocumentQA from '../components/DocumentQA';
import {
  FileText,
  Trash2,
  Plus,
  Radio,
  Search,
} from 'lucide-react';

export const DashboardPage = () => {
  const { user } = useAuth();
  const { preferences, announce } = useAccessibility();
  const { showToast } = useToast();
  const [transformations, setTransformations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/transform');
        if (response.data?.transformations) {
          setTransformations(response.data.transformations);
          if (response.data.transformations.length > 0) {
            setSelectedDoc(response.data.transformations[0]);
          }
        }
      } catch {
        // Guest session or offline
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this transformed document?')) return;

    try {
      await api.delete(`/transform/${id}`);
      const remaining = transformations.filter((t) => t._id !== id);
      setTransformations(remaining);
      if (selectedDoc?._id === id) setSelectedDoc(remaining[0] || null);
      announce('Document deleted.');
      showToast('Document removed', 'info', 2200);
    } catch {
      showToast('Could not delete document', 'error');
    }
  };

  const filteredDocs = transformations.filter(
    (t) =>
      t.originalFileName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.summary?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main id="main-content" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-14 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-rule pb-8">
        <div className="space-y-2">
          <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.02em] text-ink">
            Document library
          </h1>
          <p className="text-base text-ink-muted">
            {user?.name ? `Signed in as ${user.name}.` : 'Your saved transformations and reading profile.'}{' '}
            Active theme: {preferences.contrast.replace(/-/g, ' ')}.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link to="/transform" className="no-underline-hc btn-primary">
            <Plus className="w-4 h-4" aria-hidden="true" />
            New document
          </Link>
          <Link to="/bridge" className="no-underline-hc btn-secondary">
            <Radio className="w-4 h-4" aria-hidden="true" />
            Speech bridge
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-4 rounded-shell bg-surface border border-rule shadow-soft p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-medium text-ink">Saved items</h2>
            <span className="text-sm text-ink-muted tabular-nums">{filteredDocs.length}</span>
          </div>

          <div className="relative">
            <label htmlFor="library-search" className="sr-only">Filter documents</label>
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              id="library-search"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search documents"
              className="input-field pl-10 py-2.5 rounded-full text-sm"
            />
          </div>

          <div className="divide-y divide-rule max-h-[520px] overflow-y-auto">
            {loading ? (
              <p className="py-8 text-center text-sm text-ink-muted">Loading library...</p>
            ) : filteredDocs.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-ink-muted">No transformed documents saved yet.</p>
                <Link to="/transform" className="no-underline-hc btn-secondary py-2 px-4 text-sm">
                  Transform your first file
                </Link>
              </div>
            ) : (
              filteredDocs.map((doc) => {
                const selected = selectedDoc?._id === doc._id;
                return (
                  <div
                    key={doc._id}
                    onClick={() => {
                      setSelectedDoc(doc);
                      announce(`Opened ${doc.originalFileName}`);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setSelectedDoc(doc);
                    }}
                    className={`py-3.5 px-3 -mx-2 rounded-control cursor-pointer transition-colors ${
                      selected ? 'bg-accent-soft' : 'hover:bg-surface-2'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-ink truncate">
                        {doc.originalFileName || 'Untitled document'}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleDelete(doc._id, e)}
                        aria-label={`Delete ${doc.originalFileName}`}
                        className="p-1.5 rounded-full text-ink-muted hover:text-danger hover:bg-danger-soft shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-sm text-ink-muted line-clamp-2 mt-1">{doc.summary}</p>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        <div className="lg:col-span-8 space-y-8 min-w-0">
          {selectedDoc ? (
            <>
              <TransformationResult transformation={selectedDoc} />
              <DocumentQA
                transformationId={selectedDoc._id}
                suggestedQuestions={selectedDoc.suggestedQuestions}
              />
            </>
          ) : (
            <div className="rounded-shell border border-dashed border-rule-strong bg-surface p-10 sm:p-14 text-center space-y-5">
              <div className="photo-frame aspect-[16/9] max-w-md mx-auto">
                <img
                  src="/images/hero-desk.jpg"
                  alt="Printed letter and reading glasses on a warm sunlit oak desk"
                  loading="lazy"
                />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h2 className="font-display text-2xl font-medium text-ink">
                  Your shelf is ready
                </h2>
                <p className="text-base text-ink-muted">
                  Transform a PDF, letter photo, or text excerpt to inspect Easy Read summaries and ask follow-up questions here.
                </p>
              </div>
              <Link to="/transform" className="no-underline-hc btn-primary">
                <FileText className="w-4 h-4" aria-hidden="true" />
                Open transform studio
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default DashboardPage;
