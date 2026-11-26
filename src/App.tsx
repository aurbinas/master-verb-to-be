import { useCallback, useEffect, useState } from 'react';
import { LevelUpToast } from './components/LevelUpToast';
import { PracticeWorkspace } from './components/PracticeWorkspace';
import { QuickGuide } from './components/QuickGuide';
import { ToBeGame } from './components/ToBeGame';
import { TopBar } from './components/TopBar';
import { WelcomeScreen } from './components/WelcomeScreen';
import { getLevelInfo } from './data/toBeData';
import { AppSection, LevelInfo, PracticeMode } from './types/grammar';
import { soundEngine } from './utils/sound';

const STORAGE_KEY = 'master_to_be_progress_v1';

interface SavedProgress {
  xp: number;
  streak: number;
  bestTimedScore: number;
  bestGameScore: number;
  soundEnabled: boolean;
}

function loadSavedProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { xp: 0, streak: 0, bestTimedScore: 0, bestGameScore: 0, soundEnabled: true };
    }
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      bestTimedScore: typeof parsed.bestTimedScore === 'number' ? parsed.bestTimedScore : 0,
      bestGameScore: typeof parsed.bestGameScore === 'number' ? parsed.bestGameScore : 0,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return { xp: 0, streak: 0, bestTimedScore: 0, bestGameScore: 0, soundEnabled: true };
  }
}

export default function App() {
  const [initial] = useState<SavedProgress>(() => loadSavedProgress());
  const [activeSection, setActiveSection] = useState<AppSection>('welcome');
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('complete');

  const [xp, setXp] = useState<number>(initial.xp);
  const [streak, setStreak] = useState<number>(initial.streak);
  const [bestTimedScore, setBestTimedScore] = useState<number>(initial.bestTimedScore);
  const [bestGameScore, setBestGameScore] = useState<number>(initial.bestGameScore);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initial.soundEnabled);
  const [levelUpBanner, setLevelUpBanner] = useState<LevelInfo | null>(null);

  const levelInfo = getLevelInfo(xp);

  useEffect(() => {
    soundEngine.setMuted(!soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    try {
      const payload: SavedProgress = {
        xp,
        streak,
        bestTimedScore,
        bestGameScore,
        soundEnabled,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [xp, streak, bestTimedScore, bestGameScore, soundEnabled]);

  useEffect(() => {
    if (!levelUpBanner) return;
    const timer = window.setTimeout(() => setLevelUpBanner(null), 4500);
    return () => window.clearTimeout(timer);
  }, [levelUpBanner]);

  const handleNavigate = useCallback((section: AppSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStartPractice = useCallback((mode: PracticeMode = 'complete') => {
    setPracticeMode(mode);
    setActiveSection('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAnswer = useCallback((isCorrect: boolean, xpAward: number) => {
    if (isCorrect) {
      setStreak((s) => s + 1);
      setXp((prevXp) => {
        const nextXp = prevXp + xpAward;
        const prevLevel = getLevelInfo(prevXp).level;
        const nextLevelInfo = getLevelInfo(nextXp);

        if (nextLevelInfo.level > prevLevel) {
          soundEngine.playLevelUp();
          setLevelUpBanner(nextLevelInfo);
        } else {
          soundEngine.playSuccess();
        }
        return nextXp;
      });
    } else {
      setStreak(0);
      soundEngine.playError();
    }
  }, []);

  const handleUpdateBestScore = useCallback((score: number) => {
    setBestTimedScore((prev) => Math.max(prev, score));
  }, []);

  const handleUpdateBestGameScore = useCallback((score: number) => {
    setBestGameScore((prev) => Math.max(prev, score));
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        streak={streak}
        xp={xp}
        levelInfo={levelInfo}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />

      {/* Non-sticky compact mobile navigation bar (keeps mobile sticky header <= 56px) */}
      <nav
        aria-label="Navegación móvil"
        className="flex items-center justify-around border-b border-slate-200 bg-white px-2 py-2 md:hidden"
      >
        <button
          type="button"
          onClick={() => handleNavigate('welcome')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
            activeSection === 'welcome' ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
          }`}
        >
          Inicio
        </button>
        <button
          type="button"
          onClick={() => handleNavigate('guide')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
            activeSection === 'guide' ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
          }`}
        >
          Guía Rápida
        </button>
        <button
          type="button"
          onClick={() => handleNavigate('practice')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
            activeSection === 'practice' ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
          }`}
        >
          Practicar
        </button>
        <button
          type="button"
          onClick={() => handleNavigate('game')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
            activeSection === 'game' ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
          }`}
        >
          Juego
        </button>
      </nav>

      <main className="flex-1">
        {activeSection === 'welcome' && (
          <WelcomeScreen
            onStartPractice={handleStartPractice}
            onNavigate={handleNavigate}
            xp={xp}
            bestTimedScore={bestTimedScore}
            bestGameScore={bestGameScore}
          />
        )}

        {activeSection === 'guide' && (
          <QuickGuide onGoToPractice={() => handleStartPractice(practiceMode)} />
        )}

        {activeSection === 'practice' && (
          <PracticeWorkspace
            activeMode={practiceMode}
            onSelectMode={setPracticeMode}
            onAnswer={handleAnswer}
            bestTimedScore={bestTimedScore}
            onUpdateBestScore={handleUpdateBestScore}
            onOpenGuide={() => handleNavigate('guide')}
          />
        )}

        {activeSection === 'game' && (
          <ToBeGame
            onAnswer={handleAnswer}
            bestGameScore={bestGameScore}
            onUpdateBestGameScore={handleUpdateBestGameScore}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-6xl px-4">
          Master the Verb To Be · Práctica interactiva de inglés (am, is, are)
        </div>
      </footer>

      <LevelUpToast levelInfo={levelUpBanner} onDismiss={() => setLevelUpBanner(null)} />
    </div>
  );
}
