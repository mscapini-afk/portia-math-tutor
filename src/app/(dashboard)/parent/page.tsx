import { createClient } from '@/lib/supabase/server';
import { getUserProgress } from '@/lib/services/progressTracker';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function ParentDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'PARENT') {
    redirect('/lessons');
  }

  // Get linked children
  const { data: links } = await supabase
    .from('parent_child')
    .select('child_id')
    .eq('parent_id', user.id);

  // Get each child's profile and progress
  const children = await Promise.all(
    (links || []).map(async (link) => {
      const { data: childProfile } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', link.child_id)
        .single();

      const progress = await getUserProgress(supabase, link.child_id);

      return {
        id: link.child_id,
        displayName: childProfile?.display_name || 'Student',
        progress,
      };
    })
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Parent Dashboard</h1>
          <p className="text-gray-600">Monitor your children&apos;s learning progress.</p>
        </div>
        <Link
          href="/parent/link"
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
        >
          Link a Child
        </Link>
      </div>

      {children.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <p className="text-gray-500 mb-4">No children linked yet.</p>
          <Link href="/parent/link" className="text-purple-600 hover:underline font-medium">
            Link a child account to get started &rarr;
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {children.map((child) => (
            <div key={child.id} className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">{child.displayName}</h2>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div className="bg-purple-50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-purple-600">{child.progress.overallPercentage}%</div>
                  <div className="text-xs text-gray-500">Mastery</div>
                </div>
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-blue-600">{child.progress.problemsSolved}</div>
                  <div className="text-xs text-gray-500">Problems</div>
                </div>
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-green-600">{child.progress.accuracy}%</div>
                  <div className="text-xs text-gray-500">Accuracy</div>
                </div>
                <div className="bg-orange-50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-orange-600">{child.progress.streak}</div>
                  <div className="text-xs text-gray-500">Streak</div>
                </div>
              </div>

              {/* Topic progress bars */}
              <div className="space-y-2">
                {child.progress.topics.map((topic) => (
                  <div key={topic.id} className="flex items-center gap-3">
                    <span className="text-sm text-gray-600 w-28 shrink-0">{topic.name}</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className={`rounded-full h-2 ${
                          topic.masteryPercentage >= 80 ? 'bg-green-500' :
                          topic.masteryPercentage >= 50 ? 'bg-yellow-500' :
                          topic.masteryPercentage > 0 ? 'bg-blue-500' : 'bg-gray-300'
                        }`}
                        style={{ width: `${Math.max(topic.masteryPercentage, 2)}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-500 w-10 text-right">{topic.masteryPercentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
