import { createClient } from '@/lib/supabase/server';
import PracticeClient from '@/components/practice/PracticeClient';

export default async function PracticePage() {
  const supabase = await createClient();

  const { data: topics } = await supabase
    .from('topics')
    .select('id, name, display_name')
    .order('sort_order', { ascending: true });

  return <PracticeClient topics={topics || []} />;
}
