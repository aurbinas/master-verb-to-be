import { ArrowRight, BookOpen, CheckCircle2, Clock, Gamepad2, Puzzle } from 'lucide-react';
import { AppSection, PracticeMode } from '../types/grammar';
import { AudioButton } from './AudioButton';

interface WelcomeScreenProps {
  onStartPractice: (mode?: PracticeMode) => void;
  onNavigate: (section: AppSection) => void;
  xp: number;
  bestTimedScore: number;
  bestGameScore: number;
}

const VERB_PILLARS = [
  {
    verb: 'am',
    pronouns: 'I',
    example: 'I am happy to learn.',
    translation: 'Yo estoy feliz de aprender.',
    accentText: 'text-sky-700',
    accentBg: 'bg-sky-50',
    accentBorder: 'border-sky-200',
  },
  {
    verb: 'is',
    pronouns: 'He · She · It',
    example: 'She is a great engineer.',
    translation: 'Ella es una gran ingeniera.',
    accentText: 'text-emerald-700',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-200',
  },
  {
    verb: 'are',
    pronouns: 'You · We · They',
    example: 'We are ready for the challenge.',
    translation: 'Estamos listos para el desafío.',
    accentText: 'text-indigo-700',
    accentBg: 'bg-indigo-50',
    accentBorder: 'border-indigo-200',
  },
];

export function WelcomeScreen({
  onStartPractice,
  onNavigate,
  xp,
  bestTimedScore,
  bestGameScore,
}: WelcomeScreenProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Hero section */}
      <section className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-sm font-medium text-blue-700">
            Inglés para hispanohablantes · Ser y Estar
          </p>

          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-slate-900 text-balance sm:text-5xl lg:text-6xl">
            Master the Verb To Be
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Domina <strong className="font-semibold text-slate-900">am</strong>,{' '}
            <strong className="font-semibold text-slate-900">is</strong> y{' '}
            <strong className="font-semibold text-slate-900">are</strong> en sus formas afirmativa,
            negativa e interrogativa. Escucha la pronunciación real y entrena con práctica
            interactiva y un juego arcade.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onStartPractice('complete')}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-blue-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 sm:text-base"
            >
              <span>{xp > 0 ? 'Seguir practicando' : 'Empezar ahora'}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('game')}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 sm:text-base"
            >
              <Gamepad2 className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
              <span>Jugar To Be Defense</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('guide')}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 sm:text-base"
            >
              <BookOpen className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <span>Ver Guía Rápida</span>
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 sm:text-sm">
            <span>7 pronombres esenciales</span>
            <span aria-hidden="true">·</span>
            <span>Pronunciación nativa con audio</span>
            <span aria-hidden="true">·</span>
            <span>Explicaciones claras en español</span>
          </div>
        </div>

        {/* Right visual interactive triad */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Las 3 formas del presente
              </h2>
              <span className="text-xs font-medium text-slate-500">Haz clic para escuchar</span>
            </div>

            <div className="mt-4 space-y-3">
              {VERB_PILLARS.map((item) => (
                <div
                  key={item.verb}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 ${item.accentBg} ${item.accentBorder}`}
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5">
                      <span className={`font-display text-2xl font-extrabold ${item.accentText}`}>
                        {item.verb}
                      </span>
                      <span className="text-xs font-semibold text-slate-600">{item.pronouns}</span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-900">{item.example}</p>
                    <p className="text-xs text-slate-600">{item.translation}</p>
                  </div>
                  <AudioButton text={item.example} compact label={`Escuchar ejemplo con ${item.verb}`} />
                </div>
              ))}
            </div>
          </div>

          <p className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500">
            En español usamos dos verbos (<strong className="text-slate-700">ser</strong> y{' '}
            <strong className="text-slate-700">estar</strong>), pero en inglés ambos se expresan
            con <strong className="text-slate-700">To Be</strong>.
          </p>
        </div>
      </section>

      {/* Practice Modes Preview Strip */}
      <section className="mt-12 border-t border-slate-200 pt-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              Modos de entrenamiento y juego
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Elige un modo de práctica o defiende el escudo en el juego arcade para ganar XP.
            </p>
          </div>
          {(bestTimedScore > 0 || bestGameScore > 0) && (
            <div className="flex flex-wrap gap-3 font-mono text-xs font-semibold text-slate-600 tabular-nums">
              {bestTimedScore > 0 && <span>Récord 60s: {bestTimedScore}</span>}
              {bestGameScore > 0 && <span>Récord Arcade: {bestGameScore} pts</span>}
            </div>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onStartPractice('complete')}
            className="group flex flex-col items-start rounded-xl border border-slate-200 bg-white p-5 text-left transition-all duration-150 hover:border-blue-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-slate-900 group-hover:text-blue-700">
              1. Completa la oración
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Elige la forma correcta y recibe explicaciones inmediatas en español.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
              Practicar ahora <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onStartPractice('order')}
            className="group flex flex-col items-start rounded-xl border border-slate-200 bg-white p-5 text-left transition-all duration-150 hover:border-emerald-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Puzzle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-slate-900 group-hover:text-emerald-700">
              2. Ordena las palabras
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Toca las fichas desordenadas para formar oraciones y preguntas.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              Practicar ahora <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onStartPractice('timed')}
            className="group flex flex-col items-start rounded-xl border border-slate-200 bg-white p-5 text-left transition-all duration-150 hover:border-amber-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-slate-900 group-hover:text-amber-700">
              3. Contrarreloj 60s
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Responde tantas oraciones como puedas antes de que acabe el minuto.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
              Iniciar reto <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('game')}
            className="group flex flex-col items-start rounded-xl border border-slate-200 bg-white p-5 text-left transition-all duration-150 hover:border-indigo-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
              <Gamepad2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-slate-900 group-hover:text-indigo-700">
              4. To Be Defense
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Juego arcade: dispara AM, IS o ARE antes de que las frases caigan.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700">
              Jugar ahora <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
