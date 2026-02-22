import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';

export default async function LessonDetailPage({
  params,
}: {
  params: Promise<{ topic: string; lessonId: string }>;
}) {
  const { topic, lessonId } = await params;
  const supabase = await createClient();

  const { data: lesson } = await supabase
    .from('lessons')
    .select('*, topics(name, display_name), lesson_steps(*)')
    .eq('id', lessonId)
    .single();

  if (!lesson) {
    notFound();
  }

  const steps = (lesson.lesson_steps || []).sort(
    (a: { step_number: number }, b: { step_number: number }) => a.step_number - b.step_number
  );

  return (
    <div className="max-w-3xl mx-auto">
      <Link href="/lessons" className="text-purple-600 hover:underline text-sm mb-4 inline-block">
        &larr; Back to Lessons
      </Link>

      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm text-purple-600 font-medium">{lesson.topics?.display_name}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            lesson.difficulty === 1 ? 'bg-green-100 text-green-700' :
            lesson.difficulty === 2 ? 'bg-yellow-100 text-yellow-700' :
            'bg-red-100 text-red-700'
          }`}>
            {lesson.difficulty === 1 ? 'Easy' : lesson.difficulty === 2 ? 'Medium' : 'Hard'}
          </span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">{lesson.title}</h1>
        <p className="text-gray-600 mt-2">{lesson.description}</p>
      </div>

      <div className="space-y-6">
        {steps.map((step: { id: string; step_number: number; title: string; content: string; example: string | null; hint: string | null }) => (
          <div key={step.id} className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-sm">
                {step.step_number}
              </span>
              <h2 className="text-lg font-semibold text-gray-900">{step.title}</h2>
            </div>

            <p className="text-gray-700 mb-4 leading-relaxed">{step.content}</p>

            {step.example && (
              <div className="bg-blue-50 p-4 rounded-lg mb-3">
                <p className="text-sm font-medium text-blue-800 mb-1">Example</p>
                <p className="text-blue-700">{step.example}</p>
              </div>
            )}

            {step.hint && (
              <div className="bg-amber-50 p-4 rounded-lg">
                <p className="text-sm font-medium text-amber-800 mb-1">💡 Hint</p>
                <p className="text-amber-700">{step.hint}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-between items-center">
        <Link href="/lessons" className="text-purple-600 hover:underline">
          &larr; All Lessons
        </Link>
        <Link
          href={`/practice?topic=${topic}`}
          className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
        >
          Practice {lesson.topics?.display_name} &rarr;
        </Link>
      </div>
    </div>
  );
}
