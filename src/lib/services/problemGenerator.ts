import { DIFFICULTY_RANGES, type DifficultyRange } from '../constants/difficulty';
import type { Problem } from '../types';

// --- Helpers ---

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    [a, b] = [b, a % b];
  }
  return a;
}

function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}

function pickFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function simplifyFraction(num: number, den: number): string {
  if (num === 0) return '0';
  const sign = (num < 0) !== (den < 0) ? -1 : 1;
  num = Math.abs(num);
  den = Math.abs(den);
  const g = gcd(num, den);
  const sNum = sign * (num / g);
  const sDen = den / g;
  return sDen === 1 ? String(sNum) : `${sNum}/${sDen}`;
}

// --- Main generator ---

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
    case 'fractions':
      return generateFractions(difficulty);
    default:
      return generateAddition(range);
  }
}

// --- Multiple choice wrapper ---

export function generateMultipleChoice(topic: string, difficulty: string): Problem {
  const base = generate(topic, difficulty);

  if (base.answerType === 'fraction') {
    const choices = generateFractionDistractors(String(base.answer));
    const shuffled = [String(base.answer), ...choices].sort(() => Math.random() - 0.5);
    return { ...base, answerType: 'multiple-choice', choices: shuffled };
  }

  const correct = Number(base.answer);
  const distractors = generateDistractors(correct);
  const shuffled = [String(correct), ...distractors.map(String)].sort(() => Math.random() - 0.5);
  return { ...base, answerType: 'multiple-choice', choices: shuffled };
}

function generateDistractors(correct: number): number[] {
  const distractors = new Set<number>();
  const offsets = [-3, -2, -1, 1, 2, 3, 5, 10, -10];
  const shuffledOffsets = [...offsets].sort(() => Math.random() - 0.5);
  for (const offset of shuffledOffsets) {
    const wrong = correct + offset;
    if (wrong !== correct && wrong >= 0) {
      distractors.add(wrong);
    }
    if (distractors.size >= 3) break;
  }
  let fallback = 1;
  while (distractors.size < 3) {
    if (correct + fallback !== correct) distractors.add(Math.abs(correct + fallback));
    fallback++;
  }
  return Array.from(distractors).slice(0, 3);
}

function generateFractionDistractors(correct: string): string[] {
  const distractors = new Set<string>();
  if (correct.includes('/')) {
    const [num, den] = correct.split('/').map(Number);
    if (num + 1 <= den) distractors.add(simplifyFraction(num + 1, den));
    if (num - 1 > 0) distractors.add(simplifyFraction(num - 1, den));
    distractors.add(simplifyFraction(num, den + 1));
    distractors.add(simplifyFraction(num + 1, den + 1));
  } else {
    const n = Number(correct);
    distractors.add(String(n + 1));
    distractors.add(String(Math.max(0, n - 1)));
    distractors.add(simplifyFraction(n * 2 + 1, 2));
  }
  distractors.delete(correct);
  return Array.from(distractors).slice(0, 3);
}

// --- Topic generators ---

function generateAddition(range: DifficultyRange): Problem {
  const a = Math.floor(Math.random() * range.max) + range.min;
  const b = Math.floor(Math.random() * range.max) + range.min;
  return {
    question: `${a} + ${b} = ?`,
    answer: a + b,
    answerType: 'number',
    topic: 'addition',
    hint: 'Try breaking the bigger number into parts that are easier to add.',
  };
}

function generateSubtraction(range: DifficultyRange): Problem {
  const a = Math.floor(Math.random() * range.max) + range.min;
  const b = Math.floor(Math.random() * Math.min(a, range.max)) + range.min;
  const [big, small] = a >= b ? [a, b] : [b, a];
  return {
    question: `${big} - ${small} = ?`,
    answer: big - small,
    answerType: 'number',
    topic: 'subtraction',
    hint: `Think: what plus ${small} equals ${big}?`,
  };
}

function generateMultiplication(range: DifficultyRange): Problem {
  const a = Math.floor(Math.random() * Math.min(range.max, 12)) + 1;
  const b = Math.floor(Math.random() * Math.min(range.max, 12)) + 1;
  return {
    question: `${a} × ${b} = ?`,
    answer: a * b,
    answerType: 'number',
    topic: 'multiplication',
    hint: `Think of ${a} groups of ${b}, or add ${b} to itself ${a} times.`,
  };
}

function generateDivision(range: DifficultyRange): Problem {
  const divisor = Math.floor(Math.random() * 10) + 2;
  const quotient = Math.floor(Math.random() * range.max) + 1;
  const dividend = divisor * quotient;
  return {
    question: `${dividend} ÷ ${divisor} = ?`,
    answer: quotient,
    answerType: 'number',
    topic: 'division',
    hint: `Think: what number times ${divisor} gives you ${dividend}?`,
  };
}

// --- Fractions generators ---

function generateFractions(difficulty: string): Problem {
  switch (difficulty) {
    case 'hard':
      return generateFractionsHard();
    case 'medium':
      return generateFractionsMedium();
    default:
      return generateFractionsEasy();
  }
}

function generateFractionsEasy(): Problem {
  const denominator = pickFrom([2, 3, 4, 6]);
  const a = randomInt(1, denominator - 1);
  const b = randomInt(1, denominator - 1);
  const op = pickFrom(['+', '-']);

  const [n1, n2] = op === '-' && a < b ? [b, a] : [a, b];
  const resultNum = op === '+' ? n1 + n2 : n1 - n2;
  const answer = simplifyFraction(resultNum, denominator);

  return {
    question: `${n1}/${denominator} ${op} ${n2}/${denominator} = ?`,
    answer,
    answerType: 'fraction',
    topic: 'fractions',
    hint: `When denominators are the same, just ${op === '+' ? 'add' : 'subtract'} the numerators.`,
  };
}

function generateFractionsMedium(): Problem {
  const denoms = [2, 3, 4, 5, 6, 8, 10, 12];
  let d1 = pickFrom(denoms);
  let d2 = pickFrom(denoms.filter((d) => d !== d1));
  const n1 = randomInt(1, d1 - 1);
  const n2 = randomInt(1, d2 - 1);
  const op = pickFrom(['+', '-']);

  const commonDen = lcm(d1, d2);
  const adjN1 = n1 * (commonDen / d1);
  const adjN2 = n2 * (commonDen / d2);

  let resultNum: number;
  let qN1 = n1, qD1 = d1, qN2 = n2, qD2 = d2;

  if (op === '+') {
    resultNum = adjN1 + adjN2;
  } else {
    if (adjN1 >= adjN2) {
      resultNum = adjN1 - adjN2;
    } else {
      // Swap so result is non-negative
      resultNum = adjN2 - adjN1;
      qN1 = n2; qD1 = d2; qN2 = n1; qD2 = d1;
    }
  }

  const answer = simplifyFraction(resultNum, commonDen);

  return {
    question: `${qN1}/${qD1} ${op} ${qN2}/${qD2} = ?`,
    answer,
    answerType: 'fraction',
    topic: 'fractions',
    hint: `Find a common denominator first. The LCD of ${qD1} and ${qD2} is ${commonDen}.`,
  };
}

function generateFractionsHard(): Problem {
  const op = pickFrom(['×', '÷']);
  const n1 = randomInt(1, 9);
  const d1 = randomInt(2, 10);
  const n2 = randomInt(1, 9);
  const d2 = randomInt(2, 10);

  let resultNum: number;
  let resultDen: number;

  if (op === '×') {
    resultNum = n1 * n2;
    resultDen = d1 * d2;
  } else {
    resultNum = n1 * d2;
    resultDen = d1 * n2;
  }

  const answer = simplifyFraction(resultNum, resultDen);

  return {
    question: `${n1}/${d1} ${op} ${n2}/${d2} = ?`,
    answer,
    answerType: 'fraction',
    topic: 'fractions',
    hint:
      op === '×'
        ? 'Multiply the numerators together and the denominators together, then simplify.'
        : 'To divide fractions, multiply by the reciprocal (flip the second fraction).',
  };
}
