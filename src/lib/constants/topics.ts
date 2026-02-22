export const TOPICS = {
  ADDITION: 'addition',
  SUBTRACTION: 'subtraction',
  MULTIPLICATION: 'multiplication',
  DIVISION: 'division',
  FRACTIONS: 'fractions',
} as const;

export const TOPIC_NAMES: Record<string, string> = {
  addition: 'Addition',
  subtraction: 'Subtraction',
  multiplication: 'Multiplication',
  division: 'Division',
  fractions: 'Fractions',
};

export const TOPIC_DESCRIPTIONS: Record<string, string> = {
  addition: 'Learn to add numbers together',
  subtraction: 'Learn to subtract numbers',
  multiplication: 'Learn to multiply numbers',
  division: 'Learn to divide numbers',
  fractions: 'Learn about parts of whole numbers',
};
