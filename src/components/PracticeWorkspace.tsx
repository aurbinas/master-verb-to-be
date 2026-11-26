import { BookOpen, CheckCircle2, Clock, Puzzle } from 'lucide-react';
import { PracticeMode } from '../types/grammar';
import { CompleteSentenceMode } from './CompleteSentenceMode';
import { TimedChallengeMode } from './TimedChallengeMode';
import { WordOrderMode } from './WordOrderMode';

interface PracticeWorkspaceProps {
  activeMode: PracticeMode;
  onSelectMode: (mode: PracticeMode) => void;
  onAnswer: (isCorrect: boolean, xpAward: number) => void;
  bestTimedScore: number;
  onUpdateBestScore: (score: number) => void;
  onOpenGuide: () => void;
}

const MODE_TABS: { id: PracticeMode; label: string; shortDesc: string }[] = [
  {
    id: 'complete',
    label: 'Completa la oración',
    shortDesc: 'Elige am, is o are y lee la explicación en español.',
  },
  {
    id: 'order',
    label: 'Ordena las palabras',
    shortDesc: 'Arma afirmaciones, negaciones y preguntas ficha por ficha.',
  },
  {
    id: 'timed',
    label: 'Desafío Contrarreloj',
    shortDesc: 'Responde el máximo posible en 60 segundos.',
  },
];

export function PracticeWorkspace({
  activeMode,
  onSelectMode,
  onAnswer,
  bestTimedScore,
  onUpdateBestScore,
  onOpenGuide,
}: PracticeWorkspaceProps) {
  const currentTab = MODE_TABS.find((m) => m.id === activeMode)!;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Section Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Zona de Práctica
          </h1>
          <p className="mt-1 text-sm text-slate-600">{currentTab.shortDesc}</p>
        </div>

        <button
          type="button"
          onClick={onOpenGuide}
          className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-blue-700 hover:text-blue-800 sm:self-auto"
        >
          <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Consultar Guía Rápida</span>
        </button>
      </div>

      {/* Mode Tabs */}
      <div
        role="tablist"
        aria-label="Modos de práctica"
        className="mt-6 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5"
      >
        {MODE_TABS.map((tab) => {
          const isActive = tab.id === activeMode;
          const Icon =
            tab.id === 'complete' ? CheckCircle2 : tab.id === 'order' ? Puzzle : Clock;

          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => onSelectMode(tab.id)}
              className={`inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 sm:text-sm ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Mode Stage */}
      <div className="mt-6">
        {activeMode === 'complete' && <CompleteSentenceMode onAnswer={onAnswer} />}
        {activeMode === 'order' && <WordOrderMode onAnswer={onAnswer} />}
        {activeMode === 'timed' && (
          <TimedChallengeMode
            onAnswer={onAnswer}
            bestScore={bestTimedScore}
            onUpdateBestScore={onUpdateBestScore}
          />
        )}
      </div>
    </div>
  );
}
