import { createClient } from '@/lib/supabase/server';
import { generate, generateMultipleChoice } from '@/lib/services/problemGenerator';
import { generateWordProblem } from '@/lib/services/wordProblemGenerator';
import { evaluateDifficulty } from '@/lib/services/adaptiveDifficulty';
import { NextResponse } from 'next/server';

function generateProblem(topicName: string, difficulty: string, format: string) {
  switch (format) {
    case 'multiple-choice':
      return generateMultipleChoice(topicName, difficulty);
    case 'word':
      return generateWordProblem(topicName, difficulty);
    default:
      return generate(topicName, difficulty);
  }
}

// POST /api/practice — Start a new practice session
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { topicName, difficulty = 'easy', totalProblems = 10, problemFormat = 'standard' } = body;

  // Look up topic by name
  const { data: topic } = await supabase
    .from('topics')
    .select('id, name')
    .eq('name', topicName)
    .single();

  if (!topic) {
    return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
  }

  // Check past performance for difficulty recommendation
  const { data: pastAttempts } = await supabase
    .from('practice_attempts')
    .select('is_correct, practice_sessions!inner(topic_id, user_id)')
    .eq('practice_sessions.user_id', user.id)
    .eq('practice_sessions.topic_id', topic.id)
    .order('attempted_at', { ascending: false })
    .limit(20);

  const recommendation = evaluateDifficulty(
    (pastAttempts || []).map((a) => ({ is_correct: a.is_correct ?? false })),
    difficulty,
    10
  );

  // Create session
  const { data: session, error } = await supabase
    .from('practice_sessions')
    .insert({
      user_id: user.id,
      topic_id: topic.id,
      difficulty,
      problem_format: problemFormat,
      total_problems: totalProblems,
      correct_count: 0,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Generate first problem
  const problem = generateProblem(topicName, difficulty, problemFormat);

  return NextResponse.json({
    session,
    problem,
    currentProblem: 1,
    totalProblems,
    difficultyRecommendation: recommendation.shouldChange ? recommendation : null,
  });
}
