import { DIFFICULTY_RANGES, type DifficultyRange } from '../constants/difficulty';
import type { Problem } from '../types';

export function generate(topic: string, difficulty: string = 'easy'): Problem {
  const range = DIFFICULTY_RANGES[difficulty] || DIFFICULTY_RANGES.easy;

  switch (topic) {
    case 'addition':
      return generateAddition(range);
    case 'subtraction':
      return generateSubtraction(range);
    case 'multiplication':
      return generateMultiplication(range);
    case 'division':
      return generateDivision(range);
    default:
      return generateAddition(range);
  }
}

function generateAddition(range: DifficultyRange): Problem {
  const a = Math.floor(Math.random() * range.max) + range.min;
  const b = Math.floor(Math.random() * range.max) + range.min;
  return { question: `${a} + ${b} = ?`, answer: a + b, topic: 'addition' };
}

function generateSubtraction(range: DifficultyRange): Problem {
  const a = Math.floor(Math.random() * range.max) + range.min;
  const b = Math.floor(Math.random() * Math.min(a, range.max)) + range.min;
  // Ensure a >= b for non-negative results
  const [big, small] = a >= b ? [a, b] : [b, a];
  return { question: `${big} - ${small} = ?`, answer: big - small, topic: 'subtraction' };
}

function generateMultiplication(range: DifficultyRange): Problem {
  const a = Math.floor(Math.random() * Math.min(range.max, 12)) + 1;
  const b = Math.floor(Math.random() * Math.min(range.max, 12)) + 1;
  return { question: `${a} × ${b} = ?`, answer: a * b, topic: 'multiplication' };
}

function generateDivision(range: DifficultyRange): Problem {
  const divisor = Math.floor(Math.random() * 10) + 2;
  const quotient = Math.floor(Math.random() * range.max) + 1;
  const dividend = divisor * quotient;
  return { question: `${dividend} ÷ ${divisor} = ?`, answer: quotient, topic: 'division' };
}
