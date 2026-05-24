import { useState } from 'react';
import HomeView from './components/HomeView.jsx';
import HistoryView from './components/HistoryView.jsx';
import ResultView from './components/ResultView.jsx';
import BottomNav from './components/BottomNav.jsx';

export default function App() {
  const [view, setView] = useState('home');
  const [result, setResult] = useState(null);
  const [toolId, setToolId] = useState(null);
  const [mode, setMode] = useState('image');

  const navView = view === 'result' ? 'home' : view;

  const handleGenerateSuccess = (res, tid, m) => {
    setResult(res);
    setToolId(tid);
    setMode(m);
    setView('result');
  };

  return (
    <>
      {view === 'home' && (
        <HomeView onGenerateSuccess={handleGenerateSuccess} />
      )}
      {view === 'result' && result && toolId && (
        <ResultView
          result={result}
          toolId={toolId}
          mode={mode}
          onBack={() => setView('home')}
          onNew={() => { setResult(null); setView('home'); }}
        />
      )}
      {view === 'history' && <HistoryView />}
      {view !== 'result' && (
        <BottomNav currentView={navView} onViewChange={setView} />
      )}
    </>
  );
}
