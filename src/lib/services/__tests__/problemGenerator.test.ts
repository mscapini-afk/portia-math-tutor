import { describe, it, expect } from 'vitest';
import { generate, generateMultipleChoice, gcd } from '../problemGenerator';

describe('problemGenerator', () => {
  describe('generate()', () => {
    it('returns a Problem with required fields', () => {
      const problem = generate('addition', 'easy');
      expect(problem).toHaveProperty('question');
      expect(problem).toHaveProperty('answer');
      expect(problem).toHaveProperty('answerType');
      expect(problem).toHaveProperty('topic', 'addition');
    });

    it('falls back to addition for unknown topics', () => {
      const problem = generate('unknown', 'easy');
      expect(problem.topic).toBe('addition');
      expect(problem.answerType).toBe('number');
    });

    it('defaults to easy difficulty', () => {
      const problem = generate('addition');
      expect(problem.answerType).toBe('number');
    });

    it('includes a hint', () => {
      const problem = generate('addition', 'easy');
      expect(problem.hint).toBeDefined();
      expect(typeof problem.hint).toBe('string');
    });
  });

  describe('addition', () => {
    it('generates correct answers', () => {
      for (let i = 0; i < 50; i++) {
        const problem = generate('addition', 'easy');
        const match = problem.question.match(/(\d+) \+ (\d+)/);
        expect(match).not.toBeNull();
        const [, a, b] = match!;
        expect(problem.answer).toBe(Number(a) + Number(b));
      }
    });
  });

  describe('subtraction', () => {
    it('never generates negative answers', () => {
      for (let i = 0; i < 100; i++) {
        const problem = generate('subtraction', 'hard');
        expect(Number(problem.answer)).toBeGreaterThanOrEqual(0);
      }
    });

    it('generates correct answers', () => {
      for (let i = 0; i < 50; i++) {
        const problem = generate('subtraction', 'medium');
        const match = problem.question.match(/(\d+) - (\d+)/);
        expect(match).not.toBeNull();
        const [, a, b] = match!;
        expect(problem.answer).toBe(Number(a) - Number(b));
      }
    });
  });

  describe('multiplication', () => {
    it('generates correct answers', () => {
      for (let i = 0; i < 50; i++) {
        const problem = generate('multiplication', 'easy');
        const match = problem.question.match(/(\d+) × (\d+)/);
        expect(match).not.toBeNull();
        const [, a, b] = match!;
        expect(problem.answer).toBe(Number(a) * Number(b));
      }
    });
  });

  describe('division', () => {
    it('always generates whole number answers', () => {
      for (let i = 0; i < 100; i++) {
        const problem = generate('division', 'hard');
        expect(Number.isInteger(Number(problem.answer))).toBe(true);
      }
    });

    it('generates correct answers', () => {
      for (let i = 0; i < 50; i++) {
        const problem = generate('division', 'medium');
        const match = problem.question.match(/(\d+) ÷ (\d+)/);
        expect(match).not.toBeNull();
        const [, a, b] = match!;
        expect(problem.answer).toBe(Number(a) / Number(b));
      }
    });
  });

  describe('fractions', () => {
    it('generates valid fraction problems for easy difficulty', () => {
      for (let i = 0; i < 50; i++) {
        const problem = generate('fractions', 'easy');
        expect(problem.topic).toBe('fractions');
        expect(problem.answerType).toBe('fraction');
        expect(typeof problem.answer).toBe('string');
      }
    });

    it('generates simplified fraction answers', () => {
      for (let i = 0; i < 50; i++) {
        const problem = generate('fractions', 'easy');
        const answer = String(problem.answer);
        if (answer.includes('/')) {
          const [num, den] = answer.split('/').map(Number);
          expect(gcd(Math.abs(num), den)).toBe(1);
        }
      }
    });

    it('generates medium difficulty problems', () => {
      for (let i = 0; i < 30; i++) {
        const problem = generate('fractions', 'medium');
        expect(problem.answerType).toBe('fraction');
        expect(problem.hint).toContain('LCD');
      }
    });

    it('generates hard difficulty problems', () => {
      for (let i = 0; i < 30; i++) {
        const problem = generate('fractions', 'hard');
        expect(problem.answerType).toBe('fraction');
        const hasMultOrDiv = problem.question.includes('×') || problem.question.includes('÷');
        expect(hasMultOrDiv).toBe(true);
      }
    });
  });

  describe('generateMultipleChoice()', () => {
    it('returns 4 choices including the correct answer', () => {
      const problem = generateMultipleChoice('addition', 'easy');
      expect(problem.answerType).toBe('multiple-choice');
      expect(problem.choices).toBeDefined();
      expect(problem.choices!.length).toBe(4);
      expect(problem.choices).toContain(String(problem.answer));
    });

    it('generates distinct choices', () => {
      for (let i = 0; i < 20; i++) {
        const problem = generateMultipleChoice('multiplication', 'easy');
        const uniqueChoices = new Set(problem.choices);
        expect(uniqueChoices.size).toBe(problem.choices!.length);
      }
    });
  });
});
