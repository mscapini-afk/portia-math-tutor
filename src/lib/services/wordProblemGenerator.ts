import { DIFFICULTY_RANGES } from '../constants/difficulty';
import type { Problem } from '../types';

type TemplateFunction = (a: number, b: number) => Problem;

const TEMPLATES: Record<string, TemplateFunction[]> = {
  addition: [
    (a, b) => ({
      question: `Sarah has ${a} apples. Her friend gives her ${b} more. How many apples does Sarah have now?`,
      answer: a + b,
      answerType: 'number',
      topic: 'addition',
      hint: 'Look for the word "more" — it means you need to add!',
    }),
    (a, b) => ({
      question: `There are ${a} birds on a tree. ${b} more birds fly in. How many birds are there in total?`,
      answer: a + b,
      answerType: 'number',
      topic: 'addition',
      hint: '"In total" means you add the two numbers together.',
    }),
    (a, b) => ({
      question: `A store sold ${a} books in the morning and ${b} books in the afternoon. How many books were sold altogether?`,
      answer: a + b,
      answerType: 'number',
      topic: 'addition',
      hint: '"Altogether" is a clue word for addition.',
    }),
  ],
  subtraction: [
    (a, b) => {
      const [big, small] = a >= b ? [a, b] : [b, a];
      return {
        question: `Tom had ${big} stickers. He gave ${small} to his friend. How many stickers does Tom have left?`,
        answer: big - small,
        answerType: 'number',
        topic: 'subtraction',
        hint: '"Gave away" and "left" are clue words for subtraction.',
      };
    },
    (a, b) => {
      const [big, small] = a >= b ? [a, b] : [b, a];
      return {
        question: `There were ${big} cookies on a plate. ${small} were eaten. How many cookies remain?`,
        answer: big - small,
        answerType: 'number',
        topic: 'subtraction',
        hint: '"Remain" means what\'s left after taking away.',
      };
    },
    (a, b) => {
      const [big, small] = a >= b ? [a, b] : [b, a];
      return {
        question: `A class has ${big} students. ${small} are absent today. How many students are present?`,
        answer: big - small,
        answerType: 'number',
        topic: 'subtraction',
        hint: 'Subtract the absent students from the total.',
      };
    },
  ],
  multiplication: [
    (a, b) => ({
      question: `There are ${a} bags with ${b} oranges each. How many oranges are there in all?`,
      answer: a * b,
      answerType: 'number',
      topic: 'multiplication',
      hint: '"Each" is a clue word for multiplication — multiply the groups by the amount.',
    }),
    (a, b) => ({
      question: `A parking lot has ${a} rows with ${b} cars in each row. How many cars are parked?`,
      answer: a * b,
      answerType: 'number',
      topic: 'multiplication',
      hint: 'Rows times cars per row gives you the total.',
    }),
    (a, b) => ({
      question: `${a} friends each have ${b} trading cards. How many cards do they have together?`,
      answer: a * b,
      answerType: 'number',
      topic: 'multiplication',
      hint: 'Multiply the number of friends by cards each.',
    }),
  ],
  division: [
    (a, b) => {
      const divisor = Math.max(b, 2);
      const dividend = a * divisor;
      return {
        question: `${dividend} candies are shared equally among ${divisor} children. How many candies does each child get?`,
        answer: a,
        answerType: 'number',
        topic: 'division',
        hint: '"Shared equally" means divide the total by the number of groups.',
      };
    },
    (a, b) => {
      const divisor = Math.max(b, 2);
      const dividend = a * divisor;
      return {
        question: `A farmer has ${dividend} eggs. He puts ${divisor} eggs in each box. How many boxes does he fill?`,
        answer: a,
        answerType: 'number',
        topic: 'division',
        hint: 'Divide the total eggs by the number per box.',
      };
    },
    (a, b) => {
      const divisor = Math.max(b, 2);
      const dividend = a * divisor;
      return {
        question: `${dividend} pencils are arranged in groups of ${divisor}. How many groups are there?`,
        answer: a,
        answerType: 'number',
        topic: 'division',
        hint: 'Divide the total by the group size.',
      };
    },
  ],
};

export function generateWordProblem(topic: string, difficulty: string): Problem {
  const range = DIFFICULTY_RANGES[difficulty] || DIFFICULTY_RANGES.easy;
  const templates = TEMPLATES[topic] || TEMPLATES.addition;
  const template = templates[Math.floor(Math.random() * templates.length)];

  let a: number, b: number;
  if (topic === 'multiplication') {
    a = Math.floor(Math.random() * Math.min(range.max, 12)) + 1;
    b = Math.floor(Math.random() * Math.min(range.max, 12)) + 1;
  } else if (topic === 'division') {
    a = Math.floor(Math.random() * range.max) + 1;
    b = Math.floor(Math.random() * 10) + 2;
  } else {
    a = Math.floor(Math.random() * range.max) + range.min;
    b = Math.floor(Math.random() * range.max) + range.min;
  }

  return template(a, b);
}
