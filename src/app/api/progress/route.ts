import { createClient } from '@/lib/supabase/server';
import { getUserProgress } from '@/lib/services/progressTracker';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const progress = await getUserProgress(supabase, user.id);
  return NextResponse.json(progress);
}
