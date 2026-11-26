import { CheckCircle2, Clock, Flame, Play, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { TIMED_QUESTIONS } from '../data/toBeData';
import { TimedQuestion } from '../types/grammar';
import { soundEngine } from '../utils/sound';
import { AudioButton } from './AudioButton';

interface TimedChallengeModeProps {
  onAnswer: (isCorrect: boolean, xpAward: number) => void;
  bestScore: number;
  onUpdateBestScore: (score: number) => void;
}

interface AnsweredRecord {
  question: TimedQuestion;
  chosen: string;
  isCorrect: boolean;
}

const ROUND_SECONDS = 60;

function shuffleTimed(items: TimedQuestion[]): TimedQuestion[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function TimedChallengeMode({
  onAnswer,
  bestScore,
  onUpdateBestScore,
}: TimedChallengeModeProps) {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'summary'>('ready');
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [deck, setDeck] = useState<TimedQuestion[]>(() => shuffleTimed(TIMED_QUESTIONS));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [history, setHistory] = useState<AnsweredRecord[]>([]);
  const [flashState, setFlashState] = useState<'none' | 'correct' | 'wrong'>('none');

  const scoreRef = useRef(0);
  scoreRef.current = score;

  useEffect(() => {
    if (phase !== 'playing') return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setPhase('summary');
          onUpdateBestScore(scoreRef.current);
          return 0;
        }
        if (prev <= 6) {
          soundEngine.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, onUpdateBestScore]);

  const startChallenge = () => {
    setDeck(shuffleTimed(TIMED_QUESTIONS));
    setIdx(0);
    setTimeLeft(ROUND_SECONDS);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setHistory([]);
    setFlashState('none');
    setPhase('playing');
  };

  const currentQuestion = deck[idx % deck.length];

  const handleChoose = (option: string) => {
    if (phase !== 'playing') return;
    const isRight = option === currentQuestion.correctAnswer;

    setHistory((prev) => [...prev, { question: currentQuestion, chosen: option, isCorrect: isRight }]);

    if (isRight) {
      const nextCombo = combo + 1;
      const xpGain = nextCombo >= 5 ? 15 : 10;
      setScore((s) => s + 1);
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setFlashState('correct');
      onAnswer(true, xpGain);
    } else {
      setCombo(0);
      setFlashState('wrong');
      onAnswer(false, 0);
    }

    window.setTimeout(() => {
      setFlashState('none');
    }, 180);

    if (idx + 1 >= deck.length) {
      setDeck((prev) => [...prev, ...shuffleTimed(TIMED_QUESTIONS)]);
    }
    setIdx((i) => i + 1);
  };

  if (phase === 'ready') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <Clock className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Desafío Contrarreloj · 60 segundos
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
          Responde tantas preguntas sobre <strong className="text-slate-900">am / is / are</strong>{' '}
          como puedas antes de que el reloj llegue a cero. Consigue rachas de 5+ para ganar XP
          extra.
        </p>

        {bestScore > 0 && (
          <p className="mt-4 font-mono text-sm font-semibold text-amber-700 tabular-nums">
            Tu mejor marca: {bestScore} aciertos en 60s
          </p>
        )}

        <div className="mt-7">
          <button
            type="button"
            onClick={startChallenge}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-600 px-7 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>Comenzar 60 segundos</span>
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const totalAnswered = history.length;
    const accuracy = totalAnswered > 0 ? Math.round((score / totalAnswered) * 100) : 0;
    const mistakes = history.filter((item) => !item.isCorrect);

    return (
      <div className="animate-pop rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Trophy className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-900">
            ¡Tiempo terminado!
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Aquí tienes el resumen de tu desempeño en 60 segundos.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono tabular-nums">
            <div>
              <p className="text-2xl font-bold text-slate-900 sm:text-3xl">{score}</p>
              <p className="font-sans text-xs font-medium text-slate-500">Aciertos</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 sm:text-3xl">{accuracy}%</p>
              <p className="font-sans text-xs font-medium text-slate-500">Precisión</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600 sm:text-3xl">{bestCombo}</p>
              <p className="font-sans text-xs font-medium text-slate-500">Mejor combo</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={startChallenge}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Intentar de nuevo</span>
            </button>
          </div>
        </div>

        {/* Review missed questions if any */}
        {mistakes.length > 0 && (
          <div className="mt-8 border-t border-slate-200 pt-6">
            <h3 className="font-display text-base font-bold text-slate-900">
              Repaso rápido de errores ({mistakes.length})
            </h3>
            <div className="mt-3 space-y-2.5">
              {mistakes.map((m, i) => {
                const completed = m.question.prompt.replace('___', m.question.correctAnswer);
                return (
                  <div
                    key={`${m.question.id}-${i}`}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{completed}</p>
                      <p className="text-xs text-slate-600">
                        Elegiste <span className="font-semibold text-rose-700">{m.chosen}</span> ·{' '}
                        {m.question.quickRuleEs}
                      </p>
                    </div>
                    <AudioButton text={completed} compact label="Escuchar oración correcta" />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Playing phase
  const isUrgent = timeLeft <= 10;

  return (
    <div
      className={`rounded-2xl border bg-white p-5 transition-colors duration-150 sm:p-8 ${
        flashState === 'correct'
          ? 'border-emerald-400'
          : flashState === 'wrong'
            ? 'border-rose-400'
            : 'border-slate-200'
      }`}
    >
      {/* Live Countdown & Score Strip */}
      <div className="flex items-center justify-between gap-4">
        <div
          className={`flex items-center gap-2 font-mono text-xl font-bold tabular-nums sm:text-2xl ${
            isUrgent ? 'text-rose-600' : 'text-slate-900'
          }`}
        >
          <Clock className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{timeLeft}s</span>
        </div>

        <div className="flex items-center gap-4 font-mono text-sm font-semibold tabular-nums">
          <span className="flex items-center gap-1 text-amber-600">
            <Flame className="h-4 w-4" aria-hidden="true" />
            Combo x{combo}
          </span>
          <span className="flex items-center gap-1 text-emerald-700">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {score}
          </span>
        </div>
      </div>

      {/* Timer Bar */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isUrgent ? 'bg-rose-500' : 'bg-amber-500'
          }`}
          style={{ width: `${(timeLeft / ROUND_SECONDS) * 100}%` }}
        />
      </div>

      {/* Question Prompt */}
      <div className="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center sm:p-8">
        <p className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {currentQuestion.prompt}
        </p>
        <p className="mt-2 text-sm text-slate-600">{currentQuestion.translationEs}</p>
      </div>

      {/* Quick-Tap Option Buttons */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {currentQuestion.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => handleChoose(opt)}
            className="min-h-[56px] rounded-xl border-2 border-slate-200 bg-white px-5 py-3 font-display text-xl font-bold text-slate-900 transition-all duration-100 hover:border-blue-500 hover:bg-blue-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Instant mini feedback of last answer */}
      {history.length > 0 && (
        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
          {history[history.length - 1].isCorrect ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span className="text-emerald-700 font-medium">
                ¡Bien! {history[history.length - 1].question.quickRuleEs}
              </span>
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 text-rose-600" aria-hidden="true" />
              <span className="text-rose-700 font-medium">
                Era "{history[history.length - 1].question.correctAnswer}" —{' '}
                {history[history.length - 1].question.quickRuleEs}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
