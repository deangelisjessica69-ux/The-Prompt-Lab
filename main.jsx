import { useState } from 'react';
import { findTool } from '../data/tools.js';
import ToolIcon from './ToolIcon.jsx';

function cleanParams(p) {
  if (!p) return '';
  return p.replace(/^(empty|null|undefined)$/i, '').trim();
}

function isJunk(s) {
  if (!s || s.length <= 3) return true;
  return ['empty', 'null', 'undefined'].includes(s.toLowerCase().trim());
}

function ParamsLine({ text }) {
  return text.split('|').map((part, i) => {
    const colon = part.indexOf(':');
    if (colon > 0) {
      const k = part.slice(0, colon).trim();
      const v = part.slice(colon + 1).trim();
      return (
        <span key={i}>
          {i > 0 && <span style={{ color: 'var(--t3)' }}> | </span>}
          <b>{k}:</b> {v}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function ResultView({ result, toolId, mode, onBack, onNew }) {
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedNeg, setCopiedNeg] = useState(false);
  const [copiedParams, setCopiedParams] = useState(false);
  const [isFav, setIsFav] = useState(false);

  const tool = findTool(toolId, mode);
  const negPrompt = result?.negativePrompt?.trim() ?? '';
  const hasNeg = !!negPrompt && !isJunk(negPrompt);
  const paramsRaw = cleanParams(result?.params);
  const hasParams = paramsRaw.length > 3 && !isJunk(paramsRaw);

  const copy = (text, setter) => {
    navigator.clipboard.writeText(text).then(() => {
      setter(true);
      setTimeout(() => setter(false), 2000);
    });
  };

  const copyAll = () => {
    let text = result.prompt ?? '';
    if (hasNeg) text += `\n\nNEGATIVE PROMPT:\n${negPrompt}`;
    if (hasParams) text += `\n\nPARAMETRI:\n${paramsRaw}`;
    copy(text, setCopiedAll);
  };

  const handleFav = () => {
    setIsFav(!isFav);
  };

  return (
    <div className="view active" id="resultView">
      <div className="result-inner fade-in">
        <div className="result-topbar">
          <div className="back-btn" onClick={onBack}>←</div>
          <div className="result-title-wrap">
            <span className="result-title">Prompt Generato</span>
            <span className="result-star">✦</span>
          </div>
          <button className="nuovo-btn" type="button" onClick={onNew}>Nuovo</button>
        </div>

        <div className="rc">
          <div className="rc-head">
            <span className="rc-label">Stile Rilevato</span>
            <span className="rc-plus">+</span>
          </div>
          <div className="tags-row">
            {(result?.tags ?? []).map((tag, i) => (
              <span key={i} className="tag">{tag}</span>
            ))}
          </div>
        </div>

        <div className="tool-used-card">
          <div className="tuc-left">
            <div className="tuc-logo">
              <ToolIcon toolKey={tool.k} />
            </div>
            <div>
              <div className="tuc-name">{tool.n}</div>
              <div className="tuc-sub">{tool.sub}</div>
            </div>
          </div>
          <div className="tuc-badge">{tool.badge}</div>
        </div>

        <div className="prompt-card">
          <div className="pc-head">
            <span className="pc-label">Prompt Generato</span>
            <button className={`copy-btn-sm${copiedPrompt ? ' ok' : ''}`} type="button" onClick={() => copy(result.prompt ?? '', setCopiedPrompt)}>
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
              </svg>
              {copiedPrompt ? '✓ Copiato' : 'Copia'}
            </button>
          </div>
          <div className="prompt-txt">{result?.prompt ?? ''}</div>
        </div>

        {hasNeg && (
          <div className="prompt-card">
            <div className="pc-head">
              <span className="pc-label">Negative Prompt</span>
              <button className={`copy-btn-sm${copiedNeg ? ' ok' : ''}`} type="button" onClick={() => copy(negPrompt, setCopiedNeg)}>
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </svg>
                {copiedNeg ? '✓ Copiato' : 'Copia'}
              </button>
            </div>
            <div className="neg-txt">{negPrompt}</div>
          </div>
        )}

        {hasParams && (
          <div className="prompt-card">
            <div className="pc-head">
              <span className="pc-label">Parametri Suggeriti</span>
              <button className={`copy-btn-sm${copiedParams ? ' ok' : ''}`} type="button" onClick={() => copy(paramsRaw, setCopiedParams)}>
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </svg>
                {copiedParams ? '✓ Copiato' : 'Copia'}
              </button>
            </div>
            <div className="params-txt">
              <ParamsLine text={paramsRaw} />
            </div>
          </div>
        )}

        <div className="copia-row">
          <button className={`copia-tutto-btn${copiedAll ? ' ok' : ''}`} type="button" onClick={copyAll}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
            </svg>
            {copiedAll ? '✓ Copiato!' : 'COPIA TUTTO'}
          </button>
          <div className={`heart-btn${isFav ? ' fav' : ''}`} onClick={handleFav}>
            {isFav ? '❤️' : '🤍'}
          </div>
        </div>

        <div className="sec" style={{ marginBottom: 10 }}>
          <div className="sec-dot" />
          <span className="sec-txt">Azioni rapide</span>
        </div>

        <div className="azioni-grid">
          <div className="azione" onClick={onBack}>
            <svg className="az-icon" viewBox="0 0 24 24">
              <path d="M23 4v6h-6M1 20v-6h6" />
              <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
            </svg>
            <span className="az-lbl">Rigenera</span>
          </div>
          <div className="azione">
            <svg className="az-icon" viewBox="0 0 24 24">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <span className="az-lbl">Salva stile</span>
          </div>
          <div className="azione" onClick={() => {
            if (navigator.share) {
              navigator.share({ title: 'The Prompt Lab', text: result?.prompt ?? '' });
            } else {
              navigator.clipboard.writeText(result?.prompt ?? '');
            }
          }}>
            <svg className="az-icon" viewBox="0 0 24 24">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <span className="az-lbl">Condividi</span>
          </div>
        </div>
      </div>
    </div>
  );
}
