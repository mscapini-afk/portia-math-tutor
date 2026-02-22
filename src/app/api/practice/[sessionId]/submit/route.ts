import { createClient } from '@/lib/supabase/server';
import { generate } from '@/lib/services/problemGenerator';
import { updateProgressAfterSession } from '@/lib/services/progressTracker';
import { NextResponse } from 'next/server';

// POST /api/practice/[sessionId]/submit — Submit an answer
export async function POST(
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { userAnswer, problemText, correctAnswer, timeSpentSeconds } = body;

  // Get session
  const { data: session } = await supabase
    .from('practice_sessions')
    .select('*, topics(name)')
    .eq('id', sessionId)
    .eq('user_id', user.id)
    .single();

  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  if (session.completed_at) {
    return NextResponse.json({ error: 'Session already completed' }, { status: 400 });
  }

  // Check answer
  const isCorrect = parseFloat(userAnswer) === parseFloat(correctAnswer);

  // Save attempt
  await supabase.from('practice_attempts').insert({
    practice_session_id: sessionId,
    problem_text: problemText,
    correct_answer: String(correctAnswer),
    user_answer: String(userAnswer),
    is_correct: isCorrect,
    time_spent_seconds: timeSpentSeconds || null,
  });

  // Update session correct count
  const newCorrectCount = session.correct_count + (isCorrect ? 1 : 0);

  // Count total attempts so far
  const { count } = await supabase
    .from('practice_attempts')
    .select('*', { count: 'exact', head: true })
    .eq('practice_session_id', sessionId);

  const attemptNumber = count || 0;
  const isComplete = attemptNumber >= session.total_problems;

  if (isComplete) {
    const score = Math.round((newCorrectCount / session.total_problems) * 100);

    await supabase
      .from('practice_sessions')
      .update({
        correct_count: newCorrectCount,
        score,
        completed_at: new Date().toISOString(),
      })
      .eq('id', sessionId);

    // Update topic progress
    await updateProgressAfterSession(supabase, user.id, {
      topicId: session.topic_id,
      totalProblems: session.total_problems,
      correctCount: newCorrectCount,
      score,
    });

    return NextResponse.json({
      isCorrect,
      correctAnswer,
      isComplete: true,
      score,
      correctCount: newCorrectCount,
      totalProblems: session.total_problems,
    });
  }

  // Update correct count and generate next problem
  await supabase
    .from('practice_sessions')
    .update({ correct_count: newCorrectCount })
    .eq('id', sessionId);

  const nextProblem = generate(session.topics?.name || 'addition', session.difficulty);

  return NextResponse.json({
    isCorrect,
    correctAnswer,
    isComplete: false,
    nextProblem,
    currentProblem: attemptNumber + 1,
    totalProblems: session.total_problems,
    correctCount: newCorrectCount,
  });
}
