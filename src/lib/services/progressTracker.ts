import type { SupabaseClient } from '@supabase/supabase-js';
import type { UserProgress } from '../types';

function calculateAccuracy(correctCount: number, totalProblems: number): number {
  if (totalProblems === 0) return 0;
  return Math.round((correctCount / totalProblems) * 100);
}

export async function updateProgressAfterSession(
  supabase: SupabaseClient,
  userId: string,
  sessionData: {
    topicId: string;
    totalProblems: number;
    correctCount: number;
    score: number;
  }
) {
  const { topicId, totalProblems, correctCount, score } = sessionData;

  // Check for existing progress
  const { data: existing } = await supabase
    .from('topic_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('topic_id', topicId)
    .single();

  if (existing) {
    const newTotalAttempts = existing.total_attempts + totalProblems;
    const newCorrectAttempts = existing.correct_attempts + correctCount;
    const newMastery = calculateAccuracy(newCorrectAttempts, newTotalAttempts);
    const newStreak = score >= 70 ? existing.current_streak + 1 : 0;
    const newBestStreak = Math.max(existing.best_streak, newStreak);

    const { data, error } = await supabase
      .from('topic_progress')
      .update({
        total_attempts: newTotalAttempts,
        correct_attempts: newCorrectAttempts,
        mastery_level: newMastery,
        current_streak: newStreak,
        best_streak: newBestStreak,
        last_practiced_at: new Date().toISOString(),
      })
      .eq('id', existing.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } else {
    const mastery = calculateAccuracy(correctCount, totalProblems);
    const streak = score >= 70 ? 1 : 0;

    const { data, error } = await supabase
      .from('topic_progress')
      .insert({
        user_id: userId,
        topic_id: topicId,
        total_attempts: totalProblems,
        correct_attempts: correctCount,
        mastery_level: mastery,
        current_streak: streak,
        best_streak: streak,
        last_practiced_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

export async function getUserProgress(
  supabase: SupabaseClient,
  userId: string
): Promise<UserProgress> {
  // Get topic progress with topic info
  const { data: topicProgress } = await supabase
    .from('topic_progress')
    .select('*, topics(name, display_name, sort_order)')
    .eq('user_id', userId)
    .order('topics(sort_order)', { ascending: true });

  // Get all topics
  const { data: allTopics } = await supabase
    .from('topics')
    .select('*')
    .order('sort_order', { ascending: true });

  // Get recent sessions
  const { data: recentSessions } = await supabase
    .from('practice_sessions')
    .select('*, topics(name, display_name)')
    .eq('user_id', userId)
    .not('completed_at', 'is', null)
    .order('completed_at', { ascending: false })
    .limit(10);

  // Get time stats for all user's attempts
  const { data: allAttempts } = await supabase
    .from('practice_attempts')
    .select('time_spent_seconds, practice_session_id, practice_sessions!inner(user_id, topic_id)')
    .eq('practice_sessions.user_id', userId)
    .not('time_spent_seconds', 'is', null);

  const tp = topicProgress || [];
  const at = allTopics || [];
  const rs = recentSessions || [];
  const attempts = allAttempts || [];

  // Calculate overall stats
  const totalAttempts = tp.reduce((sum, t) => sum + t.total_attempts, 0);
  const totalCorrect = tp.reduce((sum, t) => sum + t.correct_attempts, 0);
  const overallAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const overallMastery =
    tp.length > 0
      ? Math.round(tp.reduce((sum, t) => sum + t.mastery_level, 0) / at.length)
      : 0;

  const bestStreak = tp.reduce((max, t) => Math.max(max, t.best_streak), 0);
  const currentStreak = tp.reduce((max, t) => Math.max(max, t.current_streak), 0);

  // Calculate time stats
  const totalTime = attempts.reduce((sum, a) => sum + (a.time_spent_seconds || 0), 0);
  const averageTimePerProblem = attempts.length > 0
    ? Math.round((totalTime / attempts.length) * 10) / 10
    : null;

  // Build per-topic time averages
  const topicTimeMap = new Map<string, { total: number; count: number }>();
  for (const attempt of attempts) {
    const sessions = attempt.practice_sessions as unknown as { topic_id: string };
    const topicId = sessions.topic_id;
    const existing = topicTimeMap.get(topicId) || { total: 0, count: 0 };
    existing.total += attempt.time_spent_seconds || 0;
    existing.count += 1;
    topicTimeMap.set(topicId, existing);
  }

  // Build per-session time averages
  const sessionTimeMap = new Map<string, { total: number; count: number }>();
  for (const attempt of attempts) {
    const sessionId = attempt.practice_session_id;
    const existing = sessionTimeMap.get(sessionId) || { total: 0, count: 0 };
    existing.total += attempt.time_spent_seconds || 0;
    existing.count += 1;
    sessionTimeMap.set(sessionId, existing);
  }

  // Build topics array with progress (including unstarted topics)
  const topics = at.map((topic) => {
    const progress = tp.find((t) => t.topic_id === topic.id);
    const timeData = topicTimeMap.get(topic.id);
    return {
      id: topic.id,
      name: topic.display_name,
      slug: topic.name,
      masteryPercentage: progress ? progress.mastery_level : 0,
      totalAttempts: progress ? progress.total_attempts : 0,
      correctAttempts: progress ? progress.correct_attempts : 0,
      currentStreak: progress ? progress.current_streak : 0,
      bestStreak: progress ? progress.best_streak : 0,
      lastPracticedAt: progress ? progress.last_practiced_at : null,
      averageTimePerProblem: timeData
        ? Math.round((timeData.total / timeData.count) * 10) / 10
        : null,
    };
  });

  const achievements = generateAchievements(totalAttempts, totalCorrect, overallAccuracy, bestStreak, tp);

  return {
    overallPercentage: overallMastery,
    problemsSolved: totalAttempts,
    accuracy: overallAccuracy,
    streak: currentStreak,
    longestStreak: bestStreak,
    averageTimePerProblem,
    topics,
    recentSessions: rs.map((s) => {
      const sessionTime = sessionTimeMap.get(s.id);
      return {
        id: s.id,
        topic: s.topics?.display_name || 'Unknown',
        score: s.score,
        correctCount: s.correct_count,
        totalProblems: s.total_problems,
        completedAt: s.completed_at,
        averageTimePerProblem: sessionTime
          ? Math.round((sessionTime.total / sessionTime.count) * 10) / 10
          : null,
      };
    }),
    achievements,
  };
}

function generateAchievements(
  totalAttempts: number,
  totalCorrect: number,
  accuracy: number,
  bestStreak: number,
  topicProgress: Array<{ mastery_level: number }>
): string[] {
  const achievements: string[] = [];

  if (totalAttempts >= 1) achievements.push('First Steps - Solved your first problem!');
  if (totalAttempts >= 10) achievements.push('Getting Started - Solved 10 problems');
  if (totalAttempts >= 50) achievements.push('Problem Solver - Solved 50 problems');
  if (totalAttempts >= 100) achievements.push('Century Club - Solved 100 problems');
  if (totalAttempts >= 500) achievements.push('Math Warrior - Solved 500 problems');

  if (accuracy >= 90 && totalAttempts >= 10) achievements.push('Sharp Mind - 90%+ accuracy');
  if (accuracy >= 95 && totalAttempts >= 20) achievements.push('Near Perfect - 95%+ accuracy');

  if (bestStreak >= 3) achievements.push('On a Roll - 3 session streak');
  if (bestStreak >= 7) achievements.push('Week Warrior - 7 session streak');
  if (bestStreak >= 30) achievements.push('Monthly Master - 30 session streak');

  const masteredTopics = topicProgress.filter((tp) => tp.mastery_level >= 80).length;
  if (masteredTopics >= 1) achievements.push('Topic Expert - Mastered a topic');
  if (masteredTopics >= 3) achievements.push('Multi-Talented - Mastered 3 topics');
  if (masteredTopics >= 5) achievements.push('Math Genius - Mastered all topics');

  return achievements;
}
