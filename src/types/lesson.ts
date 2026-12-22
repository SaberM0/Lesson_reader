import type {
  CategoryGroup,
  CategoryItem,
  FillBlankQuestion,
  MatchingPair,
  MultipleChoiceQuestion,
  TrueFalseQuestion,
  UnjumbleItem,
} from './activity';

export interface BaseSlide {
  id: string;
  slideNumber: number;
  title: string;
  sidebarLabel: string;
  sectionTag?: string;
  isInteractive?: boolean;
}

export interface CoverSlide extends BaseSlide {
  type: 'cover';
  level: string;
  unit: string;
  lessonLabel: string;
  mainTitle: string;
}

export interface ObjectivesSlide extends BaseSlide {
  type: 'objectives';
  leadIn: string;
  objectives: string[];
}

export interface MatchingSlide extends BaseSlide {
  type: 'matching';
  heading: string;
  subheading?: string;
  instructions: string;
  leftColumnTitle: string;
  rightColumnTitle: string;
  pairs: MatchingPair[];
}

export interface DiscussionSlide extends BaseSlide {
  type: 'discussion';
  topic: string;
  questions: string[];
}

export interface DialogueLine {
  id: string;
  speaker: 'Customer' | 'Waiter';
  text: string;
}

export interface DialogueSlide extends BaseSlide {
  type: 'dialogue';
  promptText: string;
  videoTitle: string;
  videoSubtitle?: string;
  videoUrl?: string;
  instructionNote?: string;
  enableRolePlay?: boolean;
  lines: DialogueLine[];
}

export interface VocabularyItem {
  id: string;
  word: string;
  meaning: string;
}

export interface VocabularySlide extends BaseSlide {
  type: 'vocabulary';
  items: VocabularyItem[];
}

export interface MixedQuizSlide extends BaseSlide {
  type: 'mixed-quiz';
  instructions: string;
  multipleChoice: MultipleChoiceQuestion[];
  fillInTheBlank: FillBlankQuestion[];
  trueOrFalse: TrueFalseQuestion[];
}

export interface ListeningQuizSlide extends BaseSlide {
  type: 'listening-quiz';
  instructions: string;
  dialogueTitle: string;
  dialogueLines: DialogueLine[];
  questions: MultipleChoiceQuestion[];
}

export interface LanguageColumn {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  speechBubble: string;
  tone: 'apologizing' | 'accepting' | 'refusing';
  expressions: string[];
}

export interface LanguageChartSlide extends BaseSlide {
  type: 'language-chart';
  chartTitle: string;
  chartSubtitle: string;
  columns: LanguageColumn[];
}

export interface UnjumbleSlide extends BaseSlide {
  type: 'unjumble';
  activityTitle: string;
  instructions: string;
  items: UnjumbleItem[];
}

export interface CategorySortSlide extends BaseSlide {
  type: 'category-sort';
  instructions: string;
  groups: CategoryGroup[];
  items: CategoryItem[];
  columnsCount?: 2 | 3;
}

export interface WritingSlide extends BaseSlide {
  type: 'writing';
  prompt: string;
  requirements: string[];
  minWords: number;
  maxWords: number;
  helpfulExpressions: string[];
}

export interface ReflectionSlide extends BaseSlide {
  type: 'reflection';
  question: string;
  closingText: string;
}

export type LessonSlide =
  | CoverSlide
  | ObjectivesSlide
  | MatchingSlide
  | DiscussionSlide
  | DialogueSlide
  | VocabularySlide
  | MixedQuizSlide
  | ListeningQuizSlide
  | LanguageChartSlide
  | UnjumbleSlide
  | CategorySortSlide
  | WritingSlide
  | ReflectionSlide;

export interface LessonMeta {
  id: string;
  brandName: string;
  level: string;
  unit: string;
  lessonTitle: string;
  breadcrumb: string[];
  totalSlides: number;
}
