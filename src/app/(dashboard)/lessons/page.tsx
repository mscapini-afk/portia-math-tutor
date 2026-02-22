import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';

const TOPIC_EMOJIS: Record<string, string> = {
  addition: '➕',
  subtraction: '➖',
  multiplication: '✖️',
  division: '➗',
  fractions: '🍕',
};

export default async function LessonsPage() {
  const supabase = await createClient();

  const { data: topics } = await supabase
    .from('topics')
    .select('*, lessons(id, title, description, difficulty, sort_order)')
    .order('sort_order', { ascending: true });

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Lessons</h1>
      <p className="text-gray-600 mb-8">Choose a topic to start learning!</p>

      {(!topics || topics.length === 0) ? (
        <div className="bg-white p-8 rounded-xl shadow-sm text-center">
          <p className="text-gray-500 text-lg">No lessons available yet. Run the seed script to add lesson data.</p>
          <code className="text-sm bg-gray-100 px-3 py-1 rounded mt-2 inline-block">npx ts-node scripts/seed-lessons.ts</code>
        </div>
      ) : (
        <div className="space-y-8">
          {topics.map((topic) => (
            <div key={topic.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="p-6 border-b bg-gradient-to-r from-purple-50 to-blue-50">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{TOPIC_EMOJIS[topic.name] || '📖'}</span>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{topic.display_name}</h2>
                    <p className="text-gray-600 text-sm">{topic.description}</p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="grid md:grid-cols-3 gap-4">
                  {(topic.lessons || [])
                    .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)
                    .map((lesson: { id: string; title: string; description: string; difficulty: number }) => (
                      <Link
                        key={lesson.id}
                        href={`/lessons/${topic.name}/${lesson.id}`}
                        className="block p-4 rounded-lg border border-gray-200 hover:border-purple-300 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-gray-900">{lesson.title}</h3>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            lesson.difficulty === 1 ? 'bg-green-100 text-green-700' :
                            lesson.difficulty === 2 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {lesson.difficulty === 1 ? 'Easy' : lesson.difficulty === 2 ? 'Medium' : 'Hard'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{lesson.description}</p>
                      </Link>
                    ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
