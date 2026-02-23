import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { code } = await request.json();

  if (!code || typeof code !== 'string') {
    return NextResponse.json({ error: 'Invalid code' }, { status: 400 });
  }

  // Look up the invite code
  const { data: invite } = await supabase
    .from('invite_codes')
    .select('*')
    .eq('code', code.trim().toUpperCase())
    .is('used_by', null)
    .single();

  if (!invite) {
    return NextResponse.json({ error: 'Invalid or already used code' }, { status: 404 });
  }

  // Check expiration
  if (new Date(invite.expires_at) < new Date()) {
    return NextResponse.json({ error: 'This code has expired' }, { status: 400 });
  }

  // Determine who is the parent and who is the child
  // If the current user is the parent who generated the code, they need to provide a child
  // If the current user is NOT the parent, they are the child claiming the code
  let parentId: string;
  let childId: string;

  if (user.id === invite.parent_id) {
    // Parent is entering a code — this flow doesn't apply here
    return NextResponse.json({ error: 'You cannot link yourself' }, { status: 400 });
  }

  // Current user is the child
  parentId = invite.parent_id;
  childId = user.id;

  // Check if already linked
  const { data: existing } = await supabase
    .from('parent_child')
    .select('id')
    .eq('parent_id', parentId)
    .eq('child_id', childId)
    .single();

  if (existing) {
    return NextResponse.json({ error: 'Already linked to this parent' }, { status: 400 });
  }

  // Create the link
  const { error: linkError } = await supabase.from('parent_child').insert({
    parent_id: parentId,
    child_id: childId,
  });

  if (linkError) {
    return NextResponse.json({ error: linkError.message }, { status: 500 });
  }

  // Mark the code as used
  await supabase
    .from('invite_codes')
    .update({ used_by: childId })
    .eq('id', invite.id);

  return NextResponse.json({ success: true });
}
