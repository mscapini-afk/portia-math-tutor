import { createClient } from '@/lib/supabase/server';
import { getUserProgress } from '@/lib/services/progressTracker';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AdminUserDetail({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Verify admin
  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (adminProfile?.role !== 'ADMIN') {
    redirect('/lessons');
  }

  // Get target user's profile
  const { data: targetProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (!targetProfile) {
    redirect('/admin');
  }

  const progress = await getUserProgress(supabase, userId);

  return (
    <div>
      <Link href="/admin" className="text-purple-600 hover:underline text-sm mb-4 block">
        &larr; Back to Admin Dashboard
      </Link>

      <div className="flex items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold text-gray-900">{targetProfile.display_name}</h1>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
          targetProfile.role === 'ADMIN' ? 'bg-red-100 text-red-700' :
          targetProfile.role === 'PARENT' ? 'bg-blue-100 text-blue-700' :
          'bg-gray-100 text-gray-700'
        }`}>
          {targetProfile.role}
        </span>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-purple-600">{progress.overallPercentage}%</div>
          <div className="text-sm text-gray-500 mt-1">Mastery</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-blue-600">{progress.problemsSolved}</div>
          <div className="text-sm text-gray-500 mt-1">Problems</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-green-600">{progress.accuracy}%</div>
          <div className="text-sm text-gray-500 mt-1">Accuracy</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-orange-600">{progress.streak}</div>
          <div className="text-sm text-gray-500 mt-1">Streak</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-indigo-600">
            {progress.averageTimePerProblem ? `${progress.averageTimePerProblem}s` : '--'}
          </div>
          <div className="text-sm text-gray-500 mt-1">Avg Time</div>
        </div>
      </div>

      {/* Topic Mastery */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Topic Progress</h2>
        <div className="space-y-3">
          {progress.topics.map((topic) => (
            <div key={topic.id} className="flex items-center gap-3">
              <span className="text-sm text-gray-600 w-28 shrink-0">{topic.name}</span>
              <div className="flex-1 bg-gray-200 rounded-full h-3">
                <div
                  className={`rounded-full h-3 ${
                    topic.masteryPercentage >= 80 ? 'bg-green-500' :
                    topic.masteryPercentage >= 50 ? 'bg-yellow-500' :
                    topic.masteryPercentage > 0 ? 'bg-blue-500' : 'bg-gray-300'
                  }`}
                  style={{ width: `${Math.max(topic.masteryPercentage, 2)}%` }}
                />
              </div>
              <span className="text-sm text-gray-500 w-16 text-right">
                {topic.masteryPercentage}% ({topic.totalAttempts})
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Sessions</h2>
        {progress.recentSessions.length === 0 ? (
          <p className="text-gray-500">No sessions yet.</p>
        ) : (
          <div className="space-y-2">
            {progress.recentSessions.map((session) => (
              <div key={session.id} className="flex items-center justify-between py-3 border-b last:border-0">
                <div>
                  <span className="font-medium text-gray-700">{session.topic}</span>
                  <span className="text-sm text-gray-400 ml-2">
                    {session.completedAt ? new Date(session.completedAt).toLocaleDateString() : ''}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-500">
                    {session.correctCount}/{session.totalProblems}
                  </span>
                  <span className={`font-bold ${
                    (session.score || 0) >= 80 ? 'text-green-600' :
                    (session.score || 0) >= 60 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {session.score}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
