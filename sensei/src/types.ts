export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  estimatedDays: number;
  concepts: string[];
  status: "locked" | "active" | "completed";
}

export interface LessonPage {
  title: string;
  explanation: string[];
  codeSnippet?: {
    code: string;
    language: string;
    caption: string;
    mockOutput?: string;
  };
}

export interface DailyLesson {
  dayNumber: number;
  title: string;
  content: string[];
  examples: string[];
  pages?: LessonPage[];
  quiz: QuizQuestion[];
  tomorrowPreview: string;
  resource: string;
  resourceUrl: string;
  resourceWhy: string;
}

export interface MiniAgent {
  id: string;
  name: string;
  specialty: string;
  active: boolean;
  explanation: string;
}

export interface TimeTheme {
  label: string;
  en: string;
  accent: string;
  glow: string;
}
