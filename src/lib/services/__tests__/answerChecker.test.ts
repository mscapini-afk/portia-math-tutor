import { describe, it, expect } from 'vitest';
import { checkAnswer, normalizeFraction } from '../answerChecker';

describe('answerChecker', () => {
  describe('checkAnswer', () => {
    it('compares numeric answers correctly', () => {
      expect(checkAnswer('42', '42')).toBe(true);
      expect(checkAnswer('42', '43')).toBe(false);
      expect(checkAnswer('0', '0')).toBe(true);
    });

    it('handles float comparison', () => {
      expect(checkAnswer('3.14', '3.14')).toBe(true);
      expect(checkAnswer('3.14', '3.15')).toBe(false);
    });

    it('compares fraction answers correctly', () => {
      expect(checkAnswer('1/2', '1/2')).toBe(true);
      expect(checkAnswer('2/4', '1/2')).toBe(true);
      expect(checkAnswer('3/6', '1/2')).toBe(true);
      expect(checkAnswer('1/3', '1/2')).toBe(false);
    });

    it('handles whole number fraction answers', () => {
      expect(checkAnswer('2', '4/2')).toBe(true);
      expect(checkAnswer('6/3', '2')).toBe(true);
      expect(checkAnswer('1', '3/3')).toBe(true);
    });

    it('handles whitespace', () => {
      expect(checkAnswer(' 42 ', '42')).toBe(true);
      expect(checkAnswer('1/2', ' 1/2 ')).toBe(true);
    });

    it('handles zero', () => {
      expect(checkAnswer('0', '0')).toBe(true);
      expect(checkAnswer('0', '0/5')).toBe(true);
    });
  });

  describe('normalizeFraction', () => {
    it('simplifies fractions', () => {
      expect(normalizeFraction('2/4')).toBe('1/2');
      expect(normalizeFraction('6/3')).toBe('2');
      expect(normalizeFraction('9/12')).toBe('3/4');
    });

    it('handles whole numbers', () => {
      expect(normalizeFraction('5')).toBe('5');
      expect(normalizeFraction('0')).toBe('0');
    });

    it('handles already simplified fractions', () => {
      expect(normalizeFraction('1/3')).toBe('1/3');
      expect(normalizeFraction('7/8')).toBe('7/8');
    });

    it('handles spaces', () => {
      expect(normalizeFraction(' 2/4 ')).toBe('1/2');
    });
  });
});
