import { ArrowRight, CheckCircle2, Eraser, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { WORD_ORDER_QUESTIONS } from '../data/toBeData';
import { WordOrderQuestion } from '../types/grammar';
import { soundEngine } from '../utils/sound';
import { AudioButton } from './AudioButton';

interface WordOrderModeProps {
  onAnswer: (isCorrect: boolean, xpAward: number) => void;
}

interface IndexedToken {
  id: number;
  text: string;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const POLARITY_LABEL: Record<WordOrderQuestion['polarity'], string> = {
  affirmative: 'Oración afirmativa',
  negative: 'Oración negativa',
  interrogative: 'Pregunta',
};

export function WordOrderMode({ onAnswer }: WordOrderModeProps) {
  const [roundSeed, setRoundSeed] = useState(0);
  const questions = useMemo(() => {
    void roundSeed;
    return shuffleArray(WORD_ORDER_QUESTIONS).slice(0, 7);
  }, [roundSeed]);

  const [index, setIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [checked, setChecked] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);

  const current = questions[index];

  const indexedTokens: IndexedToken[] = useMemo(
    () =>
      shuffleArray(current.tokens).map((text, idx) => ({
        id: idx,
        text,
      })),
    [current]
  );

  const selectedTokens = selectedIds
    .map((id) => indexedTokens.find((t) => t.id === id))
    .filter((t): t is IndexedToken => Boolean(t));

  const builtSentence = selectedTokens.map((t) => t.text).join(' ');
  const allPlaced = selectedIds.length === indexedTokens.length;

  const handlePickToken = (tokenId: number) => {
    if (checked) return;
    soundEngine.playTileTap();
    setSelectedIds((prev) => [...prev, tokenId]);
  };

  const handleRemoveToken = (tokenId: number) => {
    if (checked) return;
    soundEngine.playTileTap();
    setSelectedIds((prev) => prev.filter((id) => id !== tokenId));
  };

  const handleClear = () => {
    if (checked) return;
    setSelectedIds([]);
  };

  const handleCheck = () => {
    if (!allPlaced || checked) return;
    const normalizedBuilt = builtSentence.trim();
    const validTargets = [current.targetSentence, ...(current.acceptedSentences ?? [])];
    const right = validTargets.includes(normalizedBuilt);

    setChecked(true);
    setIsCorrect(right);

    if (right) {
      setCorrectCount((c) => c + 1);
      onAnswer(true, 20);
    } else {
      onAnswer(false, 0);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelectedIds([]);
      setChecked(false);
      setIsCorrect(false);
      setShowHint(false);
    }
  };

  const handleRestart = () => {
    setRoundSeed((s) => s + 1);
    setIndex(0);
    setSelectedIds([]);
    setChecked(false);
    setIsCorrect(false);
    setCorrectCount(0);
    setShowHint(false);
    setFinished(false);
  };

  if (finished) {
    const accuracy = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="animate-pop rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-extrabold text-slate-900">
          ¡Construcción completada!
        </h2>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Ordenaste correctamente{' '}
          <strong className="font-mono font-bold text-slate-900 tabular-nums">
            {correctCount} de {questions.length}
          </strong>{' '}
          oraciones ({accuracy}% de precisión).
        </p>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Practicar otra ronda</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
      {/* Header & progress */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="font-mono font-semibold text-slate-800 tabular-nums">
            Ejercicio {index + 1} / {questions.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>{POLARITY_LABEL[current.polarity]}</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
          >
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            <span>{showHint ? 'Ocultar pista' : 'Ver pista'}</span>
          </button>
          <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
            Aciertos: {correctCount}
          </span>
        </div>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-emerald-600 transition-all duration-200"
          style={{ width: `${((index + (checked ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      {/* Spanish target prompt */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500">Ordena las fichas para decir en inglés:</p>
          <p className="mt-1 font-display text-xl font-bold text-slate-900 sm:text-2xl">
            "{current.translationEs}"
          </p>
        </div>
        <AudioButton text={current.targetSentence} label="Escuchar pronunciación objetivo" />
      </div>

      {showHint && (
        <p className="animate-pop mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900 sm:text-sm">
          Pista: {current.hintEs}
        </p>
      )}

      {/* Answer Drop / Construction Zone */}
      <div
        className={`mt-5 min-h-[84px] rounded-xl border-2 border-dashed p-4 transition-colors ${
          checked
            ? isCorrect
              ? 'border-emerald-400 bg-emerald-50/70'
              : 'animate-shake border-rose-400 bg-rose-50/70'
            : 'border-slate-300 bg-slate-50'
        }`}
      >
        {selectedTokens.length === 0 ? (
          <p className="py-3 text-center text-sm text-slate-400">
            Haz clic en las palabras de abajo en el orden correcto...
          </p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {selectedTokens.map((token) => (
              <button
                key={token.id}
                type="button"
                disabled={checked}
                onClick={() => handleRemoveToken(token.id)}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 font-display text-base font-bold text-slate-900 shadow-xs transition-all hover:border-rose-300 hover:bg-rose-50 disabled:hover:border-slate-300 disabled:hover:bg-white"
              >
                {token.text}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Word Bank */}
      <div className="mt-5">
        <p className="text-xs font-semibold text-slate-500">Fichas disponibles:</p>
        <div className="mt-2.5 flex flex-wrap gap-2.5">
          {indexedTokens.map((token) => {
            const isUsed = selectedIds.includes(token.id);
            return (
              <button
                key={token.id}
                type="button"
                disabled={isUsed || checked}
                onClick={() => handlePickToken(token.id)}
                className={`min-h-[44px] rounded-lg border px-4 py-2 font-display text-base font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isUsed
                    ? 'border-slate-200 bg-slate-100 text-transparent select-none'
                    : 'border-slate-300 bg-white text-slate-800 shadow-xs hover:border-blue-400 hover:bg-blue-50 hover:text-blue-800'
                }`}
              >
                {token.text}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      {!checked && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!allPlaced}
            onClick={handleCheck}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Comprobar oración
          </button>

          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleClear}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Eraser className="h-4 w-4" aria-hidden="true" />
            <span>Limpiar</span>
          </button>
        </div>
      )}

      {/* Feedback */}
      {checked && (
        <div
          role="status"
          className={`animate-pop mt-6 rounded-xl border p-4 sm:p-5 ${
            isCorrect
              ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
              : 'border-rose-200 bg-rose-50/80 text-rose-950'
          }`}
        >
          <div className="flex items-start gap-3">
            {isCorrect ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            ) : (
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
            )}

            <div className="min-w-0 flex-1">
              <p className="font-display text-base font-bold">
                {isCorrect ? '¡Orden perfecto! (+20 XP)' : `Orden correcto: "${current.targetSentence}"`}
              </p>
              <p className="mt-1 text-sm leading-relaxed">{current.explanationEs}</p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span>{index + 1 >= questions.length ? 'Ver resultado' : 'Siguiente'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <AudioButton text={current.targetSentence} label="Escuchar oración correcta" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
