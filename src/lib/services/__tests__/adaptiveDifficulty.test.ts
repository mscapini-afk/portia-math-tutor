import { describe, it, expect } from 'vitest';
import { evaluateDifficulty } from '../adaptiveDifficulty';

describe('adaptiveDifficulty', () => {
  it('suggests harder difficulty when accuracy > 85%', () => {
    const attempts = Array(10).fill({ is_correct: true });
    const result = evaluateDifficulty(attempts, 'easy');
    expect(result.shouldChange).toBe(true);
    expect(result.suggestedDifficulty).toBe('medium');
  });

  it('suggests medium to hard when accuracy > 85%', () => {
    const attempts = Array(10).fill({ is_correct: true });
    const result = evaluateDifficulty(attempts, 'medium');
    expect(result.shouldChange).toBe(true);
    expect(result.suggestedDifficulty).toBe('hard');
  });

  it('suggests easier difficulty when accuracy < 50%', () => {
    const attempts = Array(10).fill({ is_correct: false });
    const result = evaluateDifficulty(attempts, 'medium');
    expect(result.shouldChange).toBe(true);
    expect(result.suggestedDifficulty).toBe('easy');
  });

  it('suggests hard to medium when accuracy < 50%', () => {
    const attempts = Array(10).fill({ is_correct: false });
    const result = evaluateDifficulty(attempts, 'hard');
    expect(result.shouldChange).toBe(true);
    expect(result.suggestedDifficulty).toBe('medium');
  });

  it('does not change when accuracy is between 50-85%', () => {
    const attempts = [
      ...Array(7).fill({ is_correct: true }),
      ...Array(3).fill({ is_correct: false }),
    ];
    const result = evaluateDifficulty(attempts, 'medium');
    expect(result.shouldChange).toBe(false);
  });

  it('does not suggest easier when already on easy', () => {
    const attempts = Array(10).fill({ is_correct: false });
    const result = evaluateDifficulty(attempts, 'easy');
    expect(result.shouldChange).toBe(false);
  });

  it('does not suggest harder when already on hard', () => {
    const attempts = Array(10).fill({ is_correct: true });
    const result = evaluateDifficulty(attempts, 'hard');
    expect(result.shouldChange).toBe(false);
  });

  it('returns no change when fewer than windowSize attempts', () => {
    const attempts = Array(5).fill({ is_correct: true });
    const result = evaluateDifficulty(attempts, 'easy', 10);
    expect(result.shouldChange).toBe(false);
  });

  it('uses only the last windowSize attempts', () => {
    const attempts = [
      ...Array(10).fill({ is_correct: false }), // old poor performance
      ...Array(10).fill({ is_correct: true }),   // recent good performance
    ];
    const result = evaluateDifficulty(attempts, 'easy', 10);
    expect(result.shouldChange).toBe(true);
    expect(result.suggestedDifficulty).toBe('medium');
  });

  it('includes a reason when suggesting a change', () => {
    const attempts = Array(10).fill({ is_correct: true });
    const result = evaluateDifficulty(attempts, 'easy');
    expect(result.reason).toBeTruthy();
    expect(result.reason.length).toBeGreaterThan(0);
  });
});
