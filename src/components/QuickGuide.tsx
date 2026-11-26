import { ArrowRight, BookOpen, HelpCircle, Lightbulb, MinusCircle, PlusCircle } from 'lucide-react';
import { useState } from 'react';
import { GUIDE_CARDS } from '../data/toBeData';
import { SentencePolarity, VerbForm } from '../types/grammar';
import { AudioButton } from './AudioButton';

interface QuickGuideProps {
  onGoToPractice: () => void;
}

const POLARITY_TABS: {
  id: SentencePolarity;
  label: string;
  formula: string;
  description: string;
}[] = [
  {
    id: 'affirmative',
    label: 'Afirmativa',
    formula: 'Sujeto + am / is / are + complemento',
    description: 'Para describir quién eres, cómo estás, dónde estás o cómo es algo.',
  },
  {
    id: 'negative',
    label: 'Negativa',
    formula: 'Sujeto + am / is / are + not + complemento',
    description: 'Solo agrega "not" después del verbo To Be, o usa una contracción.',
  },
  {
    id: 'interrogative',
    label: 'Interrogativa',
    formula: 'Am / Is / Are + sujeto + complemento + ?',
    description: 'Invierte el orden: el verbo To Be siempre pasa al inicio de la pregunta.',
  },
];

function getVerbStyle(verb: VerbForm) {
  switch (verb) {
    case 'am':
      return {
        text: 'text-sky-700',
        surface: 'bg-sky-50 border-sky-200',
        label: 'Verbo: am',
      };
    case 'is':
      return {
        text: 'text-emerald-700',
        surface: 'bg-emerald-50 border-emerald-200',
        label: 'Verbo: is',
      };
    case 'are':
      return {
        text: 'text-indigo-700',
        surface: 'bg-indigo-50 border-indigo-200',
        label: 'Verbo: are',
      };
  }
}

export function QuickGuide({ onGoToPractice }: QuickGuideProps) {
  const [polarity, setPolarity] = useState<SentencePolarity>('affirmative');
  const [useContraction, setUseContraction] = useState(true);
  const [slowAudio, setSlowAudio] = useState(false);

  const activeTabInfo = POLARITY_TABS.find((t) => t.id === polarity)!;
  const cards = GUIDE_CARDS.filter((c) => c.polarity === polarity);
  const audioRate = slowAudio ? 0.72 : 0.95;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header row */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Guía Rápida Interactiva</span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Cómo funciona el verbo To Be
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 sm:text-base">
            Explora los 7 pronombres en forma afirmativa, negativa e interrogativa y escucha cada
            ejemplo en inglés.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToPractice}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <span>Ir a practicar</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Controls bar: Polarity tabs + Contraction & Speed toggles */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Segmented Polarity Tabs */}
        <div
          role="tablist"
          aria-label="Forma gramatical"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 self-start"
        >
          {POLARITY_TABS.map((tab) => {
            const isActive = tab.id === polarity;
            const Icon =
              tab.id === 'affirmative'
                ? PlusCircle
                : tab.id === 'negative'
                  ? MinusCircle
                  : HelpCircle;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setPolarity(tab.id)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Utility Toggles */}
        <div className="flex flex-wrap items-center gap-3">
          {polarity !== 'interrogative' && (
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setUseContraction(false)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  !useContraction
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Forma completa
              </button>
              <button
                type="button"
                onClick={() => setUseContraction(true)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  useContraction
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Contracciones
              </button>
            </div>
          )}

          <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setSlowAudio(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                !slowAudio ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Voz normal
            </button>
            <button
              type="button"
              onClick={() => setSlowAudio(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                slowAudio ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Voz lenta (0.7x)
            </button>
          </div>
        </div>
      </div>

      {/* Formula strip */}
      <div className="mt-5 flex flex-col gap-2 rounded-xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500">Fórmula · {activeTabInfo.label}</p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 sm:text-base">
            {activeTabInfo.formula}
          </p>
        </div>
        <p className="text-xs leading-relaxed text-slate-600 sm:max-w-md sm:text-right sm:text-sm">
          {activeTabInfo.description}
        </p>
      </div>

      {/* Cards Grid */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const verbStyle = getVerbStyle(card.verb);
          const displayedExample =
            useContraction && card.contraction ? card.exampleContracted : card.exampleFull;
          const displayedForm =
            useContraction && card.contraction ? card.contraction : card.fullForm;

          return (
            <article
              key={card.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
            >
              <div>
                {/* Top metadata line: unboxed clean text */}
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    <strong className="font-semibold text-slate-800">{card.pronoun}</strong> ·{' '}
                    {card.pronounEs}
                  </span>
                  <span className={`font-semibold ${verbStyle.text}`}>{verbStyle.label}</span>
                </div>

                {/* Main Conjugation Display */}
                <div className={`mt-3 rounded-lg border px-3.5 py-2.5 ${verbStyle.surface}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={`font-display text-2xl font-extrabold ${verbStyle.text}`}>
                      {displayedForm}
                    </span>
                    {card.contraction && (
                      <span className="text-xs font-medium text-slate-600">
                        {useContraction ? `(= ${card.fullForm})` : `Contracción: ${card.contraction}`}
                      </span>
                    )}
                  </div>
                  {card.altContraction && useContraction && (
                    <p className="mt-0.5 text-xs text-slate-600">
                      También válido: <strong className="font-semibold">{card.altContraction}</strong>
                    </p>
                  )}
                </div>

                {/* Example Sentence + Audio Button */}
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-base font-semibold leading-snug text-slate-900">
                      {displayedExample}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">{card.translationEs}</p>
                  </div>
                  <AudioButton
                    text={displayedExample}
                    rate={audioRate}
                    compact
                    label="Pronunciar oración"
                  />
                </div>
              </div>

              {/* Grammar Note */}
              <p className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500">
                {card.grammarNoteEs}
              </p>
            </article>
          );
        })}
      </div>

      {/* Tips for Spanish Speakers */}
      <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2 text-slate-900">
          <Lightbulb className="h-5 w-5 text-amber-500 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold">
            3 errores comunes de hispanohablantes (y cómo evitarlos)
          </h2>
        </div>

        <div className="mt-4 grid gap-6 md:grid-cols-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">1. Edad y sensaciones usan To Be</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              En español decimos <em>"Tengo 20 años"</em> o <em>"Tengo hambre"</em>, pero en inglés
              no se usa <em>have</em>: di <strong className="text-slate-900">"I am 20"</strong> y{' '}
              <strong className="text-slate-900">"I am hungry"</strong>.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-900">2. Nunca omitas el sujeto</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              En español decimos <em>"Es genial"</em> o <em>"Hace frío"</em> sin sujeto. En inglés
              siempre debes incluir <strong className="text-slate-900">It</strong>:{' '}
              <strong className="text-slate-900">"It is great"</strong>,{' '}
              <strong className="text-slate-900">"It is cold"</strong>.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-900">3. No existe "amn't"</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Para negar con <strong className="text-slate-900">I</strong>, contrae el pronombre
              con el verbo: <strong className="text-slate-900">I'm not</strong> (o forma completa{' '}
              <strong className="text-slate-900">I am not</strong>).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
