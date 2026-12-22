export type ActivityStatus = 'idle' | 'in_progress' | 'completed';

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
  leftLabel?: string;
  rightLabel?: string;
}

export interface MultipleChoiceQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string; text: string }[];
  correctOptionId: string;
}

export interface FillBlankQuestion {
  id: string;
  before: string;
  after: string;
  correctAnswer: string;
  acceptedAnswers?: string[];
}

export interface TrueFalseQuestion {
  id: string;
  statement: string;
  correctAnswer: boolean;
}

export interface CategoryGroup {
  id: string;
  title: string;
  subtitle?: string;
}

export interface CategoryItem {
  id: string;
  text: string;
  correctGroupId: string;
}

export interface UnjumbleItem {
  id: string;
  sentence: string;
  words: string[];
}

export interface ActivityCompletionMap {
  [slideId: string]: boolean;
}
