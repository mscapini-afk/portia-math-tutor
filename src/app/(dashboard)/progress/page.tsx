import { createClient } from '@/lib/supabase/server';
import { getUserProgress } from '@/lib/services/progressTracker';
import Link from 'next/link';

export default async function ProgressPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const progress = await getUserProgress(supabase, user.id);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">My Progress</h1>
      <p className="text-gray-600 mb-8">Track your learning journey!</p>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-purple-600">{progress.overallPercentage}%</div>
          <div className="text-sm text-gray-500 mt-1">Overall Mastery</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-blue-600">{progress.problemsSolved}</div>
          <div className="text-sm text-gray-500 mt-1">Problems Solved</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-green-600">{progress.accuracy}%</div>
          <div className="text-sm text-gray-500 mt-1">Accuracy</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-orange-600">{progress.streak}</div>
          <div className="text-sm text-gray-500 mt-1">Current Streak</div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-indigo-600">
            {progress.averageTimePerProblem ? `${progress.averageTimePerProblem}s` : '--'}
          </div>
          <div className="text-sm text-gray-500 mt-1">Avg Time/Problem</div>
        </div>
      </div>

      {/* Topic Mastery */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Topic Mastery</h2>
        {progress.topics.length === 0 ? (
          <p className="text-gray-500">Start practicing to see your topic progress!</p>
        ) : (
          <div className="space-y-4">
            {progress.topics.map((topic) => (
              <div key={topic.id}>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-medium text-gray-700">{topic.name}</span>
                  <span className="text-sm text-gray-500">{topic.masteryPercentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`rounded-full h-3 transition-all ${
                      topic.masteryPercentage >= 80 ? 'bg-green-500' :
                      topic.masteryPercentage >= 50 ? 'bg-yellow-500' :
                      topic.masteryPercentage > 0 ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                    style={{ width: `${Math.max(topic.masteryPercentage, 2)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>
                    {topic.totalAttempts} problems
                    {topic.averageTimePerProblem ? ` · ${topic.averageTimePerProblem}s avg` : ''}
                  </span>
                  {topic.lastPracticedAt && (
                    <span>Last: {new Date(topic.lastPracticedAt).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Achievements */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Achievements</h2>
        {progress.achievements.length === 0 ? (
          <p className="text-gray-500">Keep practicing to earn achievements!</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {progress.achievements.map((achievement, i) => (
              <div key={i} className="flex items-center gap-3 bg-yellow-50 p-3 rounded-lg">
                <span className="text-2xl">🏆</span>
                <span className="text-gray-700 font-medium">{achievement}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Sessions */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Sessions</h2>
        {progress.recentSessions.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-gray-500 mb-3">No practice sessions yet!</p>
            <Link href="/practice" className="text-purple-600 hover:underline font-medium">
              Start practicing &rarr;
            </Link>
          </div>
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
                  {session.averageTimePerProblem && (
                    <span className="text-xs text-gray-400">{session.averageTimePerProblem}s/q</span>
                  )}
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
