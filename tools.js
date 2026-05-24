import { useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useHistory, useHistoryStats, useDeleteHistory, HISTORY_KEY } from '../api/hooks.js';
import { findTool } from '../data/tools.js';
import ToolIcon from './ToolIcon.jsx';

const SAVED_KEY = 'promptLabSaved';

function readSaved() {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    try { localStorage.removeItem(SAVED_KEY); } catch {}
    return [];
  }
}

function writeSaved(items) {
  try { localStorage.setItem(SAVED_KEY, JSON.stringify(items)); } catch {}
}

function isAlreadySaved(id) {
  return readSaved().some((i) => i.id === id);
}

function saveItem(item) {
  if (isAlreadySaved(item.id)) return false;
  const saved = readSaved();
  writeSaved([item, ...saved]);
  return true;
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('it-IT', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
    });
  } catch { return ''; }
}

function buildFullPrompt(item) {
  let text = item.prompt ?? '';
  if (item.negativePrompt && item.negativePrompt.trim()) {
    text += `\n\nNEGATIVE PROMPT:\n${item.negativePrompt.trim()}`;
  }
  return text;
}

// Toasts map: id → message
function useToasts() {
  const [toasts, setToasts] = useState({});
  const show = useCallback((id, msg) => {
    setToasts((prev) => ({ ...prev, [id]: msg }));
    setTimeout(() => setToasts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    }), 2200);
  }, []);
  return { toasts, show };
}

// Per tracciare quali id sono già salvati nella sessione
function useSavedIds() {
  const [savedIds, setSavedIds] = useState(() => new Set(readSaved().map((i) => i.id)));
  const markSaved = (id) => setSavedIds((prev) => new Set([...prev, id]));
  return { savedIds, markSaved };
}

export default function HistoryView() {
  const { data: items = [], isLoading } = useHistory();
  const { data: stats } = useHistoryStats();
  const deleteItem = useDeleteHistory();
  const queryClient = useQueryClient();
  const { toasts, show } = useToasts();
  const { savedIds, markSaved } = useSavedIds();

  const safeStats = stats
    ? { ...stats, byMode: stats.byMode ?? { image: 0, video: 0 } }
    : null;
  const safeItems = Array.isArray(items) ? items : [];

  const handleDelete = async (id) => {
    await deleteItem.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: HISTORY_KEY });
  };

  const handleCopy = (item) => {
    const text = buildFullPrompt(item);
    navigator.clipboard.writeText(text)
      .then(() => show(item.id + '_copy', 'Prompt copiato'))
      .catch(() => show(item.id + '_copy', 'Prompt copiato'));
  };

  const handleSave = (item) => {
    if (savedIds.has(item.id)) {
      show(item.id + '_save', 'Già salvato');
      return;
    }
    const entry = {
      id: item.id,
      createdAt: item.createdAt,
      tool: item.tool,
      mode: item.mode,
      preset: item.preset ?? null,
      language: item.language ?? 'it',
      prompt: item.prompt ?? '',
      negativePrompt: item.negativePrompt ?? '',
    };
    saveItem(entry);
    markSaved(item.id);
    show(item.id + '_save', 'Salvato nei preferiti ⭐');
  };

  const handleShare = (item) => {
    const text = buildFullPrompt(item);
    if (navigator.share) {
      navigator.share({ title: 'The Prompt Lab', text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text)
        .then(() => show(item.id + '_share', 'Prompt copiato. Ora puoi condividerlo dove vuoi.'))
        .catch(() => show(item.id + '_share', 'Prompt copiato. Ora puoi condividerlo dove vuoi.'));
    }
  };

  return (
    <div className="view active" id="historyView">
      <div className="home-inner">
        <div className="topbar">
          <div>
            <div className="logo-the">The</div>
            <div className="logo-main" style={{ fontSize: 36 }}>CRONOLOGIA</div>
          </div>
        </div>

        {safeStats && safeStats.total > 0 && (
          <div className="hist-stats">
            <div className="stat-card">
              <div className="stat-num">{safeStats.total}</div>
              <div className="stat-lbl">Totale</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">{safeStats.byMode.image}</div>
              <div className="stat-lbl">Immagini</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">{safeStats.byMode.video}</div>
              <div className="stat-lbl">Video</div>
            </div>
          </div>
        )}

        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--t3)' }}>
            <div style={{ width: 32, height: 32, border: '2px solid var(--bo)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto' }} />
          </div>
        ) : safeItems.length === 0 ? (
          <div className="hist-empty">
            <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="var(--t3)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 16px', display: 'block', opacity: 0.4 }}>
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <div className="hist-empty-icon">Cronologia</div>
            <div className="hist-empty-sub">
              Nessun prompt salvato.<br />
              I tuoi prompt generati appariranno qui.
            </div>
          </div>
        ) : (
          <div className="hist-list">
            {safeItems.map((item) => {
              if (!item || typeof item !== 'object') return null;
              const tool = findTool(item.tool, item.mode);
              const toastCopy = toasts[item.id + '_copy'];
              const toastSave = toasts[item.id + '_save'];
              const toastShare = toasts[item.id + '_share'];
              const activeToast = toastCopy || toastSave || toastShare;
              const isSaved = savedIds.has(item.id);

              return (
                <div key={item.id ?? Math.random()} className="hist-item">
                  <div className="hist-logo">
                    <ToolIcon toolKey={tool.k} />
                  </div>
                  <div className="hist-body">
                    <div>
                      <span className="hist-tool">{tool.n}</span>
                      <span className="hist-mode">{item.mode}</span>
                    </div>
                    <div className="hist-prompt">{item.prompt ?? ''}</div>
                    <div className="hist-date">{formatDate(item.createdAt)}</div>

                    {/* Azioni */}
                    <div className="hist-actions">
                      {/* Copia */}
                      <button
                        className={`hist-action-btn${toastCopy ? ' hist-action-ok' : ''}`}
                        type="button"
                        onClick={() => handleCopy(item)}
                        title="Copia prompt"
                      >
                        {toastCopy ? (
                          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                          </svg>
                        )}
                        <span>{toastCopy ? 'Copiato' : 'Copia'}</span>
                      </button>

                      {/* Salva */}
                      <button
                        className={`hist-action-btn${isSaved ? ' hist-action-saved' : ''}`}
                        type="button"
                        onClick={() => handleSave(item)}
                        title="Salva nei preferiti"
                      >
                        <svg viewBox="0 0 24 24" width="13" height="13" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                        <span>{isSaved ? 'Salvato' : 'Salva'}</span>
                      </button>

                      {/* Condividi */}
                      <button
                        className={`hist-action-btn${toastShare ? ' hist-action-ok' : ''}`}
                        type="button"
                        onClick={() => handleShare(item)}
                        title="Condividi prompt"
                      >
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="18" cy="5" r="3" />
                          <circle cx="6" cy="12" r="3" />
                          <circle cx="18" cy="19" r="3" />
                          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                        </svg>
                        <span>Condividi</span>
                      </button>

                      {/* Elimina */}
                      <button
                        className="hist-action-btn hist-action-del"
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        title="Elimina"
                      >
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                          <path d="M10 11v6M14 11v6" />
                        </svg>
                      </button>
                    </div>

                    {/* Toast feedback */}
                    {activeToast && (
                      <div className="hist-toast">{activeToast}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
