export type VerbForm = 'am' | 'is' | 'are';

export type SentencePolarity = 'affirmative' | 'negative' | 'interrogative';

export type PracticeMode = 'complete' | 'order' | 'timed';

export type AppSection = 'welcome' | 'guide' | 'practice' | 'game';

export type GameDifficulty = 'relaxed' | 'normal' | 'turbo';

export interface GamePromptItem {
  id: string;
  beforeBlank: string;
  afterBlank: string;
  correctVerb: VerbForm;
  translationEs: string;
  tipEs: string;
  tier: 1 | 2 | 3;
}

export interface GuideCardItem {
  id: string;
  pronoun: string;
  pronounEs: string;
  verb: VerbForm;
  polarity: SentencePolarity;
  fullForm: string;
  contraction: string | null;
  altContraction?: string | null;
  exampleFull: string;
  exampleContracted: string;
  translationEs: string;
  grammarNoteEs: string;
}

export interface CompleteQuestion {
  id: string;
  beforeBlank: string;
  afterBlank: string;
  options: string[];
  correctAnswer: string;
  verbCategory: VerbForm;
  polarity: SentencePolarity;
  translationEs: string;
  explanationCorrectEs: string;
  explanationsByWrongOption: Record<string, string>;
}

export interface WordOrderQuestion {
  id: string;
  polarity: SentencePolarity;
  targetSentence: string;
  acceptedSentences?: string[];
  tokens: string[];
  translationEs: string;
  hintEs: string;
  explanationEs: string;
}

export interface TimedQuestion {
  id: string;
  prompt: string;
  options: [string, string, string];
  correctAnswer: string;
  translationEs: string;
  quickRuleEs: string;
}

export interface LevelInfo {
  level: number;
  titleEs: string;
  minXp: number;
  nextLevelXp: number;
}
