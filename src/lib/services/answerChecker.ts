import { gcd } from './problemGenerator';

export function checkAnswer(userAnswer: string, correctAnswer: string): boolean {
  const trimmedUser = userAnswer.trim();
  const trimmedCorrect = correctAnswer.trim();

  // Try numeric comparison first
  const userNum = parseFloat(trimmedUser);
  const correctNum = parseFloat(trimmedCorrect);
  if (!isNaN(userNum) && !isNaN(correctNum) && !trimmedUser.includes('/') && !trimmedCorrect.includes('/')) {
    return Math.abs(userNum - correctNum) < 0.001;
  }

  // Fraction comparison: normalize both to simplified form
  return normalizeFraction(trimmedUser) === normalizeFraction(trimmedCorrect);
}

export function normalizeFraction(input: string): string {
  const trimmed = input.trim().replace(/\s+/g, '');

  // Handle whole numbers
  if (!trimmed.includes('/')) {
    const num = parseFloat(trimmed);
    if (isNaN(num)) return trimmed;
    // Check if it's a clean integer
    if (Number.isInteger(num)) return String(num);
    return String(num);
  }

  // Parse "a/b"
  const parts = trimmed.split('/');
  if (parts.length !== 2) return trimmed;
  const num = parseInt(parts[0]);
  const den = parseInt(parts[1]);
  if (isNaN(num) || isNaN(den) || den === 0) return trimmed;

  const sign = (num < 0) !== (den < 0) ? -1 : 1;
  const absNum = Math.abs(num);
  const absDen = Math.abs(den);
  const g = gcd(absNum, absDen);
  const sNum = sign * (absNum / g);
  const sDen = absDen / g;
  return sDen === 1 ? String(sNum) : `${sNum}/${sDen}`;
}
