'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function LinkChildPage() {
  const [generatedCode, setGeneratedCode] = useState('');
  const [childCode, setChildCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const generateCode = async () => {
    setLoading(true);
    setError('');
    const res = await fetch('/api/parent/generate-code', { method: 'POST' });
    const data = await res.json();
    if (data.error) {
      setError(data.error);
    } else {
      setGeneratedCode(data.code);
    }
    setLoading(false);
  };

  const linkChild = async () => {
    if (!childCode.trim()) return;
    setLoading(true);
    setError('');
    setMessage('');

    const res = await fetch('/api/parent/link-child', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: childCode.trim() }),
    });

    const data = await res.json();
    if (data.error) {
      setError(data.error);
    } else {
      setMessage('Child account linked successfully!');
      setChildCode('');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-lg mx-auto">
      <Link href="/parent" className="text-purple-600 hover:underline text-sm mb-4 block">
        &larr; Back to Parent Dashboard
      </Link>

      <h1 className="text-3xl font-bold text-gray-900 mb-2">Link a Child Account</h1>
      <p className="text-gray-600 mb-8">Connect your child&apos;s account to view their progress.</p>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4">{error}</div>
      )}
      {message && (
        <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4">{message}</div>
      )}

      {/* Option 1: Generate a code for your child */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Step 1: Generate an Invite Code</h2>
        <p className="text-gray-600 text-sm mb-4">
          Generate a code and share it with your child. They can enter it after signing up.
        </p>
        <button
          onClick={generateCode}
          disabled={loading}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium disabled:opacity-50"
        >
          Generate Code
        </button>
        {generatedCode && (
          <div className="mt-4 bg-purple-50 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-600 mb-1">Share this code with your child:</p>
            <p className="text-3xl font-mono font-bold text-purple-700 tracking-wider">{generatedCode}</p>
            <p className="text-xs text-gray-500 mt-2">Expires in 24 hours</p>
          </div>
        )}
      </div>

      {/* Option 2: Child enters their code here */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Or: Enter a Child&apos;s Code</h2>
        <p className="text-gray-600 text-sm mb-4">
          If your child already has a code from signup, enter it here.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={childCode}
            onChange={(e) => setChildCode(e.target.value.toUpperCase())}
            placeholder="Enter code"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:border-purple-500 focus:ring-0 font-mono text-lg tracking-wider"
            maxLength={6}
          />
          <button
            onClick={linkChild}
            disabled={!childCode.trim() || loading}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium disabled:opacity-50"
          >
            Link
          </button>
        </div>
      </div>
    </div>
  );
}
