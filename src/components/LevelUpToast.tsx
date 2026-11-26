import { Award, X } from 'lucide-react';
import { LevelInfo } from '../types/grammar';

interface LevelUpToastProps {
  levelInfo: LevelInfo | null;
  onDismiss: () => void;
}

export function LevelUpToast({ levelInfo, onDismiss }: LevelUpToastProps) {
  if (!levelInfo) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-pop fixed right-4 bottom-4 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-blue-200 bg-white p-4 shadow-lg"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
        <Award className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-display text-sm font-bold text-slate-900">
          ¡Subiste al Nivel {levelInfo.level}!
        </p>
        <p className="text-xs text-slate-600">Nuevo rango: {levelInfo.titleEs}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Cerrar aviso de nivel"
        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
