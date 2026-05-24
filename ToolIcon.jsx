export default function BottomNav({ currentView, onViewChange }) {
  return (
    <div className="bottom-nav">
      <div className={`nav-item${currentView === 'home' ? ' active' : ''}`} onClick={() => onViewChange('home')}>
        <svg className="nav-svg" viewBox="0 0 24 24">
          <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
        <span className="nav-lbl">Home</span>
      </div>
      <div className={`nav-item${currentView === 'history' ? ' active' : ''}`} onClick={() => onViewChange('history')}>
        <svg className="nav-svg" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <span className="nav-lbl">Cronologia</span>
      </div>
    </div>
  );
}
