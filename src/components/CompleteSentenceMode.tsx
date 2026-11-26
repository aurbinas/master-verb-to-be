import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { COMPLETE_QUESTIONS } from '../data/toBeData';
import { CompleteQuestion } from '../types/grammar';
import { AudioButton } from './AudioButton';

interface CompleteSentenceModeProps {
  onAnswer: (isCorrect: boolean, xpAward: number) => void;
}

function shuffleQuestions(list: CompleteQuestion[]): CompleteQuestion[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const POLARITY_LABEL: Record<CompleteQuestion['polarity'], string> = {
  affirmative: 'Forma afirmativa',
  negative: 'Forma negativa',
  interrogative: 'Forma interrogativa',
};

export function CompleteSentenceMode({ onAnswer }: CompleteSentenceModeProps) {
  const [roundSeed, setRoundSeed] = useState(0);
  const questions = useMemo(() => {
    void roundSeed;
    return shuffleQuestions(COMPLETE_QUESTIONS).slice(0, 8);
  }, [roundSeed]);

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = questions[index];
  const isAnswered = selected !== null;
  const isCorrect = selected === current.correctAnswer;

  const fullSentence = `${current.beforeBlank ? `${current.beforeBlank} ` : ''}${
    isAnswered ? current.correctAnswer : '___'
  } ${current.afterBlank}`.trim();

  const completedSentence = `${current.beforeBlank ? `${current.beforeBlank} ` : ''}${
    current.correctAnswer
  } ${current.afterBlank}`.trim();

  const handleSelect = (option: string) => {
    if (isAnswered) return;
    setSelected(option);
    const right = option === current.correctAnswer;
    if (right) {
      setCorrectCount((c) => c + 1);
      onAnswer(true, 15);
    } else {
      onAnswer(false, 0);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  const handleRestart = () => {
    setRoundSeed((s) => s + 1);
    setIndex(0);
    setSelected(null);
    setCorrectCount(0);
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
          Ronda completada
        </h2>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Respondiste correctamente{' '}
          <strong className="font-mono font-bold text-slate-900 tabular-nums">
            {correctCount} de {questions.length}
          </strong>{' '}
          oraciones ({accuracy}% de precisión).
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Nueva ronda</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
      {/* Progress & Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="font-mono font-semibold text-slate-800 tabular-nums">
            Pregunta {index + 1} / {questions.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>{POLARITY_LABEL[current.polarity]}</span>
        </div>

        <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
          Aciertos: {correctCount}
        </span>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-200"
          style={{ width: `${((index + (isAnswered ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      {/* Prompt Card */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Elige la forma correcta del verbo To Be:
            </p>
            <p className="mt-2 font-display text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
              {current.beforeBlank && <span>{current.beforeBlank} </span>}
              <span
                className={`inline-block min-w-[76px] rounded-lg border px-3 py-0.5 text-center transition-colors ${
                  !isAnswered
                    ? 'border-dashed border-blue-400 bg-white text-blue-700'
                    : isCorrect
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                      : 'border-rose-300 bg-rose-50 text-rose-700'
                }`}
              >
                {isAnswered ? selected : '___'}
              </span>
              <span> {current.afterBlank}</span>
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Traducción: <span className="italic">{current.translationEs}</span>
            </p>
          </div>

          <AudioButton
            text={completedSentence}
            label="Escuchar oración completa"
            className="self-start sm:self-center"
          />
        </div>
      </div>

      {/* Options */}
      <div
        className={`mt-6 grid gap-3 sm:grid-cols-3 ${isAnswered && !isCorrect ? 'animate-shake' : ''}`}
      >
        {current.options.map((option) => {
          const isThisSelected = selected === option;
          const isThisCorrect = option === current.correctAnswer;

          let btnStyle =
            'border-slate-200 bg-white text-slate-900 hover:border-blue-400 hover:bg-blue-50';
          if (isAnswered) {
            if (isThisCorrect) {
              btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-800';
            } else if (isThisSelected && !isThisCorrect) {
              btnStyle = 'border-rose-400 bg-rose-50 text-rose-800';
            } else {
              btnStyle = 'border-slate-200 bg-slate-50 text-slate-400';
            }
          }

          return (
            <button
              key={option}
              type="button"
              disabled={isAnswered}
              onClick={() => handleSelect(option)}
              className={`min-h-[52px] rounded-xl border-2 px-5 py-3 font-display text-lg font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${btnStyle}`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {/* Immediate Feedback in Spanish */}
      {isAnswered && (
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-base font-bold">
                  {isCorrect ? '¡Correcto! (+15 XP)' : `Respuesta correcta: "${current.correctAnswer}"`}
                </p>
              </div>
              <p className="mt-1 text-sm leading-relaxed">
                {isCorrect
                  ? current.explanationCorrectEs
                  : current.explanationsByWrongOption[selected] || current.explanationCorrectEs}
              </p>

              {!isCorrect && (
                <p className="mt-2 text-xs font-medium text-slate-700">
                  Oración completa: <strong className="font-semibold">{completedSentence}</strong>
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span>{index + 1 >= questions.length ? 'Ver resultado' : 'Siguiente oración'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <AudioButton text={completedSentence} label="Escuchar de nuevo" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden accessible description of current state */}
      <span className="sr-only">{fullSentence}</span>
    </div>
  );
}
