import { Flame, Trophy, Volume2, VolumeX } from 'lucide-react';
import { AppSection, LevelInfo } from '../types/grammar';

interface TopBarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  streak: number;
  xp: number;
  levelInfo: LevelInfo;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function TopBar({
  activeSection,
  onNavigate,
  streak,
  xp,
  levelInfo,
  soundEnabled,
  onToggleSound,
}: TopBarProps) {
  const span = Math.max(1, levelInfo.nextLevelXp - levelInfo.minXp);
  const progressPct = Math.min(100, Math.round(((xp - levelInfo.minXp) / span) * 100));

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-6 sm:px-6">
        {/* Zone 1: Brand mark */}
        <button
          type="button"
          onClick={() => onNavigate('welcome')}
          className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-blue-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md sm:text-lg"
        >
          Master To Be
        </button>

        {/* Zone 2: Clean navigation links */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => onNavigate('welcome')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              activeSection === 'welcome'
                ? 'border-blue-600 text-slate-900 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Inicio
          </button>
          <button
            type="button"
            onClick={() => onNavigate('guide')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              activeSection === 'guide'
                ? 'border-blue-600 text-slate-900 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Guía Rápida
          </button>
          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              activeSection === 'practice'
                ? 'border-blue-600 text-slate-900 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Practicar
          </button>
          <button
            type="button"
            onClick={() => onNavigate('game')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              activeSection === 'game'
                ? 'border-blue-600 text-slate-900 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Juego
          </button>
        </nav>

        {/* Zone 3: Gamified HUD (Streak, XP, Level Progress) + Sound toggle */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm font-mono tabular-nums">
            <div
              className="flex items-center gap-1.5 text-amber-700 font-semibold whitespace-nowrap shrink-0"
              title="Racha de aciertos consecutivos"
            >
              <Flame
                className={`h-4 w-4 shrink-0 ${streak > 0 ? 'text-amber-500 fill-amber-500' : 'text-slate-400'}`}
                aria-hidden="true"
              />
              <span>{streak}</span>
              <span className="hidden sm:inline font-sans text-xs font-medium text-slate-500">racha</span>
            </div>

            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>

            <div
              className="flex items-center gap-1.5 text-blue-700 font-semibold whitespace-nowrap shrink-0"
              title="Puntos de experiencia ganados"
            >
              <Trophy className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
              <span>{xp} XP</span>
            </div>
          </div>

          {/* Progress indicator */}
          <div
            className="hidden sm:flex items-center gap-2.5 pl-1"
            title={`Nivel ${levelInfo.level}: ${levelInfo.titleEs} (${progressPct}%)`}
          >
            <div className="flex flex-col items-end">
              <span className="text-[11px] font-semibold leading-none text-slate-700 whitespace-nowrap">
                Nvl {levelInfo.level} · {levelInfo.titleEs}
              </span>
              <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Silenciar efectos de sonido' : 'Activar efectos de sonido'}
            title={soundEnabled ? 'Sonido activado' : 'Sonido silenciado'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile bottom-of-header compact progress hairline */}
      <div className="h-1 w-full bg-slate-100 sm:hidden" aria-hidden="true">
        <div
          className="h-full bg-blue-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </header>
  );
}
