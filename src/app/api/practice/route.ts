import { createClient } from '@/lib/supabase/server';
import { generate } from '@/lib/services/problemGenerator';
import { NextResponse } from 'next/server';

// POST /api/practice — Start a new practice session
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { topicName, difficulty = 'easy', totalProblems = 10 } = body;

  // Look up topic by name
  const { data: topic } = await supabase
    .from('topics')
    .select('id, name')
    .eq('name', topicName)
    .single();

  if (!topic) {
    return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
  }

  // Create session
  const { data: session, error } = await supabase
    .from('practice_sessions')
    .insert({
      user_id: user.id,
      topic_id: topic.id,
      difficulty,
      total_problems: totalProblems,
      correct_count: 0,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Generate first problem
  const problem = generate(topicName, difficulty);

  return NextResponse.json({
    session,
    problem,
    currentProblem: 1,
    totalProblems,
  });
}
