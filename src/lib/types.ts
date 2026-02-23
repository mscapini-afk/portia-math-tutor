export interface Profile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  role: 'STUDENT' | 'PARENT' | 'ADMIN';
  created_at: string;
}

export interface Topic {
  id: string;
  name: string;
  display_name: string;
  description: string;
  sort_order: number;
  icon_url: string | null;
}

export interface Lesson {
  id: string;
  topic_id: string;
  title: string;
  description: string;
  difficulty: number;
  sort_order: number;
  topics?: Topic;
}

export interface LessonStep {
  id: string;
  lesson_id: string;
  step_number: number;
  title: string;
  content: string;
  example: string | null;
  hint: string | null;
  image_url: string | null;
}

export interface PracticeSession {
  id: string;
  user_id: string;
  topic_id: string;
  difficulty: string;
  problem_format: string;
  started_at: string;
  completed_at: string | null;
  score: number | null;
  total_problems: number;
  correct_count: number;
  topics?: Topic;
}

export interface PracticeAttempt {
  id: string;
  practice_session_id: string;
  problem_text: string;
  correct_answer: string;
  user_answer: string | null;
  is_correct: boolean | null;
  hints_used: number;
  time_spent_seconds: number | null;
  attempted_at: string;
}

export interface TopicProgress {
  id: string;
  user_id: string;
  topic_id: string;
  mastery_level: number;
  total_attempts: number;
  correct_attempts: number;
  current_streak: number;
  best_streak: number;
  last_practiced_at: string | null;
  topics?: Topic;
}

export interface Problem {
  question: string;
  answer: number | string;
  answerType: 'number' | 'fraction' | 'multiple-choice';
  topic: string;
  hint?: string;
  choices?: string[];
}

export interface DifficultyRecommendation {
  currentDifficulty: string;
  suggestedDifficulty: string;
  reason: string;
  shouldChange: boolean;
}

export interface UserProgress {
  overallPercentage: number;
  problemsSolved: number;
  accuracy: number;
  streak: number;
  longestStreak: number;
  averageTimePerProblem: number | null;
  topics: TopicProgressSummary[];
  recentSessions: RecentSession[];
  achievements: string[];
}

export interface TopicProgressSummary {
  id: string;
  name: string;
  slug: string;
  masteryPercentage: number;
  totalAttempts: number;
  correctAttempts: number;
  currentStreak: number;
  bestStreak: number;
  lastPracticedAt: string | null;
  averageTimePerProblem: number | null;
}

export interface RecentSession {
  id: string;
  topic: string;
  score: number | null;
  correctCount: number;
  totalProblems: number;
  completedAt: string | null;
  averageTimePerProblem: number | null;
}

export interface ParentChild {
  id: string;
  parent_id: string;
  child_id: string;
  created_at: string;
}

export interface ChildSummary {
  id: string;
  displayName: string;
  progress: UserProgress;
}
