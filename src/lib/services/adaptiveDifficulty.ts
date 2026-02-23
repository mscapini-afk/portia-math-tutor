import type { DifficultyRecommendation } from '../types';

const DIFFICULTY_LEVELS = ['easy', 'medium', 'hard'];

export function evaluateDifficulty(
  recentAttempts: Array<{ is_correct: boolean }>,
  currentDifficulty: string,
  windowSize: number = 10
): DifficultyRecommendation {
  if (recentAttempts.length < windowSize) {
    return {
      currentDifficulty,
      suggestedDifficulty: currentDifficulty,
      reason: '',
      shouldChange: false,
    };
  }

  const window = recentAttempts.slice(-windowSize);
  const correctCount = window.filter((a) => a.is_correct).length;
  const accuracy = (correctCount / window.length) * 100;
  const currentIndex = DIFFICULTY_LEVELS.indexOf(currentDifficulty);

  if (accuracy > 85 && currentIndex < DIFFICULTY_LEVELS.length - 1) {
    return {
      currentDifficulty,
      suggestedDifficulty: DIFFICULTY_LEVELS[currentIndex + 1],
      reason: `Great job! You got ${Math.round(accuracy)}% correct. Ready for a challenge?`,
      shouldChange: true,
    };
  }

  if (accuracy < 50 && currentIndex > 0) {
    return {
      currentDifficulty,
      suggestedDifficulty: DIFFICULTY_LEVELS[currentIndex - 1],
      reason: "Let's practice more at an easier level to build confidence.",
      shouldChange: true,
    };
  }

  return {
    currentDifficulty,
    suggestedDifficulty: currentDifficulty,
    reason: '',
    shouldChange: false,
  };
}
