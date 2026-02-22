import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      <nav className="flex items-center justify-between p-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-purple-700">Portia Math Tutor</h1>
        <div className="flex gap-4">
          <Link href="/login" className="px-4 py-2 text-purple-700 hover:text-purple-900 font-medium">
            Log In
          </Link>
          <Link href="/signup" className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium">
            Sign Up
          </Link>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h2 className="text-5xl font-bold text-gray-900 mb-6">
          Make Math <span className="text-purple-600">Fun</span> Again
        </h2>
        <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
          Interactive lessons, practice problems, and progress tracking to help kids
          master math skills from addition to fractions.
        </p>

        <div className="flex gap-4 justify-center mb-16">
          <Link href="/signup" className="px-8 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-semibold text-lg">
            Get Started Free
          </Link>
          <Link href="/login" className="px-8 py-3 border-2 border-purple-300 text-purple-700 rounded-lg hover:border-purple-400 font-semibold text-lg">
            I Have an Account
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8 text-left">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="text-3xl mb-3">📚</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Step-by-Step Lessons</h3>
            <p className="text-gray-600">Learn at your own pace with clear explanations, examples, and helpful hints for every concept.</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="text-3xl mb-3">🎯</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Practice Problems</h3>
            <p className="text-gray-600">Build confidence with auto-generated problems at easy, medium, and hard difficulty levels.</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="text-3xl mb-3">📊</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Track Progress</h3>
            <p className="text-gray-600">See your mastery grow with streaks, achievements, and detailed topic-by-topic stats.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
