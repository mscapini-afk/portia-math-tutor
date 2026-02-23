import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'ADMIN') {
    redirect('/lessons');
  }

  // Get all users with their stats
  const { data: users } = await supabase
    .from('profiles')
    .select('id, display_name, role, created_at')
    .order('created_at', { ascending: false });

  // Get practice stats per user
  const { data: sessionStats } = await supabase
    .from('practice_sessions')
    .select('user_id, total_problems, correct_count, completed_at')
    .not('completed_at', 'is', null);

  // Build per-user stats
  const userStatsMap = new Map<string, { sessions: number; problems: number; correct: number }>();
  for (const s of sessionStats || []) {
    const existing = userStatsMap.get(s.user_id) || { sessions: 0, problems: 0, correct: 0 };
    existing.sessions += 1;
    existing.problems += s.total_problems;
    existing.correct += s.correct_count;
    userStatsMap.set(s.user_id, existing);
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
      <p className="text-gray-600 mb-8">Manage users and view platform stats.</p>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-purple-600">{(users || []).length}</div>
          <div className="text-sm text-gray-500 mt-1">Total Users</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-blue-600">
            {Array.from(userStatsMap.values()).reduce((sum, s) => sum + s.sessions, 0)}
          </div>
          <div className="text-sm text-gray-500 mt-1">Total Sessions</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-green-600">
            {Array.from(userStatsMap.values()).reduce((sum, s) => sum + s.problems, 0)}
          </div>
          <div className="text-sm text-gray-500 mt-1">Problems Solved</div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Name</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Role</th>
              <th className="text-right px-6 py-3 text-sm font-medium text-gray-500">Sessions</th>
              <th className="text-right px-6 py-3 text-sm font-medium text-gray-500">Problems</th>
              <th className="text-right px-6 py-3 text-sm font-medium text-gray-500">Accuracy</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Joined</th>
              <th className="px-6 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {(users || []).map((u) => {
              const stats = userStatsMap.get(u.id);
              const accuracy = stats && stats.problems > 0
                ? Math.round((stats.correct / stats.problems) * 100)
                : null;

              return (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{u.display_name}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      u.role === 'ADMIN' ? 'bg-red-100 text-red-700' :
                      u.role === 'PARENT' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-gray-600">{stats?.sessions || 0}</td>
                  <td className="px-6 py-4 text-right text-gray-600">{stats?.problems || 0}</td>
                  <td className="px-6 py-4 text-right text-gray-600">
                    {accuracy !== null ? `${accuracy}%` : '--'}
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      href={`/admin/users/${u.id}`}
                      className="text-purple-600 hover:underline text-sm"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
