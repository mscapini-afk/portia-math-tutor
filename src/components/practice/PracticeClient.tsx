'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import type { Problem, DifficultyRecommendation } from '@/lib/types';

interface PracticeClientProps {
  topics: Array<{ id: string; name: string; display_name: string }>;
}

type Phase = 'setup' | 'playing' | 'feedback' | 'results';
type ProblemFormat = 'standard' | 'multiple-choice' | 'word';

export default function PracticeClient({ topics }: PracticeClientProps) {
  const searchParams = useSearchParams();
  const preselectedTopic = searchParams.get('topic') || '';

  const [phase, setPhase] = useState<Phase>('setup');
  const [selectedTopic, setSelectedTopic] = useState(preselectedTopic);
  const [difficulty, setDifficulty] = useState('easy');
  const [problemFormat, setProblemFormat] = useState<ProblemFormat>('standard');
  const [sessionId, setSessionId] = useState('');
  const [problem, setProblem] = useState<Problem | null>(null);
  const [answer, setAnswer] = useState('');
  const [currentProblem, setCurrentProblem] = useState(1);
  const [totalProblems, setTotalProblems] = useState(10);
  const [correctCount, setCorrectCount] = useState(0);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [lastCorrectAnswer, setLastCorrectAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [difficultyRecommendation, setDifficultyRecommendation] = useState<DifficultyRecommendation | null>(null);
  const [setupRecommendation, setSetupRecommendation] = useState<DifficultyRecommendation | null>(null);

  const startSession = async () => {
    if (!selectedTopic) return;
    setLoading(true);

    const res = await fetch('/api/practice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topicName: selectedTopic, difficulty, totalProblems: 10, problemFormat }),
    });

    const data = await res.json();
    setSessionId(data.session.id);
    setProblem(data.problem);
    setCurrentProblem(1);
    setTotalProblems(data.totalProblems);
    setCorrectCount(0);
    setHintsUsed(0);
    setShowHint(false);
    setDifficultyRecommendation(null);
    setSetupRecommendation(data.difficultyRecommendation || null);
    setPhase('playing');
    setLoading(false);
    setStartTime(Date.now());
  };

  const submitAnswer = async () => {
    if (!answer.trim() || !problem) return;
    setLoading(true);

    const timeSpent = Math.round((Date.now() - startTime) / 1000);

    const res = await fetch(`/api/practice/${sessionId}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userAnswer: answer,
        problemText: problem.question,
        correctAnswer: String(problem.answer),
        timeSpentSeconds: timeSpent,
        hintsUsed,
      }),
    });

    const data = await res.json();
    setLastCorrect(data.isCorrect);
    setLastCorrectAnswer(String(data.correctAnswer));
    setCorrectCount(data.correctCount);

    if (data.isComplete) {
      setScore(data.score);
      setDifficultyRecommendation(data.difficultyRecommendation || null);
      setPhase('results');
    } else {
      setPhase('feedback');
      setTimeout(() => {
        setProblem(data.nextProblem);
        setCurrentProblem(data.currentProblem);
        setAnswer('');
        setShowHint(false);
        setHintsUsed(0);
        setPhase('playing');
        setStartTime(Date.now());
      }, 1500);
    }

    setLoading(false);
  };

  // --- Setup Phase ---
  if (phase === 'setup') {
    return (
      <div className="max-w-lg mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Practice</h1>
        <p className="text-gray-600 mb-8">Choose a topic, difficulty, and format to start practicing!</p>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Topic</label>
            <div className="grid grid-cols-2 gap-2">
              {topics.map((t) => (
                <button
                  key={t.name}
                  onClick={() => setSelectedTopic(t.name)}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    selectedTopic === t.name
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {t.display_name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
            <div className="flex gap-2">
              {['easy', 'medium', 'hard'].map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`flex-1 py-2 rounded-lg border font-medium capitalize transition-all ${
                    difficulty === d
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            {setupRecommendation && setupRecommendation.suggestedDifficulty !== difficulty && (
              <button
                onClick={() => setDifficulty(setupRecommendation.suggestedDifficulty)}
                className="mt-2 text-sm text-blue-600 hover:underline"
              >
                Suggested: {setupRecommendation.suggestedDifficulty} — {setupRecommendation.reason}
              </button>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Problem Format</label>
            <div className="flex gap-2">
              {([
                { value: 'standard', label: 'Standard' },
                { value: 'multiple-choice', label: 'Choice' },
                { value: 'word', label: 'Word' },
              ] as const).map((f) => (
                <button
                  key={f.value}
                  onClick={() => setProblemFormat(f.value)}
                  className={`flex-1 py-2 rounded-lg border font-medium transition-all ${
                    problemFormat === f.value
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={startSession}
            disabled={!selectedTopic || loading}
            className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-semibold disabled:opacity-50"
          >
            {loading ? 'Starting...' : 'Start Practice'}
          </button>
        </div>
      </div>
    );
  }

  // --- Results Phase ---
  if (phase === 'results') {
    return (
      <div className="max-w-lg mx-auto text-center">
        <div className="bg-white rounded-xl shadow-sm p-8">
          <div className="text-6xl mb-4">{score >= 80 ? '🎉' : score >= 60 ? '👍' : '💪'}</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Practice Complete!</h1>
          <div className="text-5xl font-bold text-purple-600 my-4">{score}%</div>
          <p className="text-gray-600 mb-6">
            You got {correctCount} out of {totalProblems} problems correct.
          </p>

          {difficultyRecommendation && (
            <div className="bg-blue-50 p-4 rounded-lg mb-6 text-left">
              <p className="text-blue-800 font-medium">{difficultyRecommendation.reason}</p>
              <button
                onClick={() => {
                  setDifficulty(difficultyRecommendation.suggestedDifficulty);
                  setDifficultyRecommendation(null);
                  setPhase('setup');
                  setAnswer('');
                }}
                className="mt-2 text-blue-600 hover:underline font-medium text-sm"
              >
                Switch to {difficultyRecommendation.suggestedDifficulty} difficulty
              </button>
            </div>
          )}

          <div className="flex gap-3 justify-center">
            <button
              onClick={() => { setPhase('setup'); setAnswer(''); }}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
            >
              Practice Again
            </button>
            <Link href="/progress" className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium">
              View Progress
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // --- Playing / Feedback Phase ---
  return (
    <div className="max-w-lg mx-auto">
      <div className="flex justify-between items-center mb-6">
        <span className="text-sm text-gray-500">
          Problem {currentProblem} of {totalProblems}
        </span>
        <span className="text-sm text-gray-500">
          {correctCount} correct
        </span>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
        <div
          className="bg-purple-600 rounded-full h-2 transition-all"
          style={{ width: `${(currentProblem / totalProblems) * 100}%` }}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        {phase === 'feedback' ? (
          <div className={`text-2xl font-bold ${lastCorrect ? 'text-green-600' : 'text-red-600'}`}>
            {lastCorrect ? '✓ Correct!' : `✗ The answer was ${lastCorrectAnswer}`}
          </div>
        ) : (
          <>
            <p className={`font-bold text-gray-900 mb-6 ${problem?.answerType === 'multiple-choice' || problemFormat === 'word' ? 'text-xl' : 'text-3xl'}`}>
              {problem?.question}
            </p>

            {/* Hint */}
            {problem?.hint && (
              <div className="mb-4">
                {showHint ? (
                  <div className="bg-amber-50 p-4 rounded-lg text-left">
                    <p className="text-sm font-medium text-amber-800 mb-1">Hint</p>
                    <p className="text-amber-700">{problem.hint}</p>
                  </div>
                ) : (
                  <button
                    onClick={() => { setShowHint(true); setHintsUsed((h) => h + 1); }}
                    className="text-amber-600 hover:text-amber-700 text-sm font-medium"
                  >
                    Show Hint
                  </button>
                )}
              </div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); submitAnswer(); }} className="space-y-4">
              {/* Multiple choice buttons */}
              {problem?.answerType === 'multiple-choice' && problem.choices ? (
                <div className="grid grid-cols-2 gap-3">
                  {problem.choices.map((choice, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setAnswer(choice)}
                      className={`p-4 text-xl font-medium rounded-lg border-2 transition-all ${
                        answer === choice
                          ? 'border-purple-500 bg-purple-50 text-purple-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {choice}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  type={problem?.answerType === 'fraction' ? 'text' : 'number'}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className="w-full text-center text-2xl py-3 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:ring-0"
                  placeholder={problem?.answerType === 'fraction' ? 'e.g. 3/4' : 'Your answer'}
                  autoFocus
                />
              )}
              <button
                type="submit"
                disabled={!answer.trim() || loading}
                className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-semibold disabled:opacity-50"
              >
                {loading ? 'Checking...' : 'Submit Answer'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
