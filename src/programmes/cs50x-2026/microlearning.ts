import type { MicrolearningBank, MicroSession, MicroSource } from '@/lib/domain';

// Original starter practice, tied to the bundled CS50x catalogue and the
// existing locally authored Week 0/1 study guides. No problem-set solutions.
const scratch: MicroSource = {
  moduleId: 'week-0',
  lessonUnitIds: ['week-0-lecture'],
  skillIds: ['SK-CS-01'],
};
const c: MicroSource = {
  moduleId: 'week-1',
  lessonUnitIds: ['week-1-lecture'],
  skillIds: ['SK-CS-02'],
};

const sequence: MicroSession = {
  id: 'cs50-sequence',
  title: 'Sequence and loops',
  summary: 'Predict what happens when a Scratch script repeats an action.',
  minutes: 3,
  cards: [
    {
      kind: 'learn',
      id: 'cs50-sequence-learn',
      title: 'A loop repeats its body',
      role: 'explain',
      source: scratch,
      idea:
        'Scratch runs the blocks in a repeat block in order, once per repetition.',
      example: {
        code: 'repeat (3)\n  move (10) steps\nend',
        note:
          'A text representation of Scratch blocks. The sprite moves 30 steps in total.',
      },
      bridge: 'Now predict the result of a different repeat block.',
    },
    {
      kind: 'select',
      id: 'cs50-sequence-check',
      title: 'How far does the sprite move?',
      role: 'scaffold',
      source: scratch,
      code: 'repeat (4)\n  move (5) steps\nend',
      options: [
        { id: 'five', label: '5 steps' },
        { id: 'twenty', label: '20 steps' },
        { id: 'nine', label: '9 steps' },
      ],
      correctId: 'twenty',
      hint: 'Count the movement once for each repetition.',
      explanation: 'Four repetitions of five steps give 20 steps.',
    },
    {
      kind: 'learn',
      id: 'cs50-condition-learn',
      title: 'A condition controls an action',
      role: 'explain',
      source: scratch,
      idea: 'An if block runs its contents only when its condition is true.',
      example: {
        code: 'if <touching edge?> then\n  turn (180) degrees\nend',
        note: 'If the sprite is not touching the edge, the turn is skipped.',
      },
      bridge: 'Check what happens when a condition is false.',
    },
    {
      kind: 'select',
      id: 'cs50-condition-check',
      title: 'The sprite is not touching the edge. What happens?',
      role: 'application',
      source: scratch,
      code: 'if <touching edge?> then\n  say [Edge!]\nend',
      options: [
        { id: 'speak', label: 'It says Edge!' },
        { id: 'skip', label: 'The say block is skipped.' },
        { id: 'repeat', label: 'The script repeats forever.' },
      ],
      correctId: 'skip',
      hint: 'The body of the if block needs a true condition.',
      explanation: 'The condition is false, so the say block does not run.',
    },
  ],
};

const variables: MicroSession = {
  id: 'cs50-variables',
  title: 'Variables in C',
  summary: 'Follow integer assignments and distinguish values from conditions.',
  minutes: 3,
  cards: [
    {
      kind: 'learn',
      id: 'cs50-c-assignment-learn',
      title: 'Assignment changes a stored value',
      role: 'explain',
      source: c,
      idea:
        'C evaluates the right side of an assignment before storing its value on the left.',
      example: {
        code: 'int n = 2;\nn = n + 3;',
        note: 'The integer n now holds 5.',
      },
      bridge: 'Try the same rule with different numbers.',
    },
    {
      kind: 'select',
      id: 'cs50-c-assignment-check',
      title: 'What value does n hold?',
      role: 'scaffold',
      source: c,
      code: 'int n = 7;\nn = n - 2;',
      options: [
        { id: 'seven', label: '7' },
        { id: 'two', label: '2' },
        { id: 'five', label: '5' },
      ],
      correctId: 'five',
      hint: 'Evaluate the subtraction using the old value.',
      explanation: 'C calculates 7 minus 2 and stores 5 in n.',
    },
    {
      kind: 'learn',
      id: 'cs50-c-condition-learn',
      title: 'A comparison does not assign a value',
      role: 'explain',
      source: c,
      idea:
        'Use == to compare two values for equality. A single = assigns a value.',
      example: {
        code: 'int n = 3;\nif (n == 3) {\n  n = 4;\n}',
        note: 'The condition is true, so the assignment changes n to 4.',
      },
      bridge: 'Predict what happens when the comparison is false.',
    },
    {
      kind: 'select',
      id: 'cs50-c-condition-check',
      title: 'What value does n hold at the end?',
      role: 'application',
      source: c,
      code: 'int n = 2;\nif (n == 3) {\n  n = 4;\n}',
      options: [
        { id: 'four', label: '4' },
        { id: 'three', label: '3' },
        { id: 'two', label: '2' },
      ],
      correctId: 'two',
      hint: 'Compare the initial value of n with 3.',
      explanation:
        'The comparison is false, so the assignment inside the block is skipped.',
    },
  ],
};

export const cs50Microlearning: MicrolearningBank = {
  coverageNote: 'Foreløpig: Week 0 (Scratch) og Week 1 (C).',
  sessions: [sequence, variables],
  primers: [
    {
      ...sequence,
      id: 'cs50-prepare-sequence',
      minutes: 2,
      cards: sequence.cards.slice(0, 2),
      prepares: ['week-0-lecture'],
    },
    {
      ...variables,
      id: 'cs50-prepare-variables',
      minutes: 2,
      cards: variables.cards.slice(0, 2),
      prepares: ['week-1-lecture'],
    },
  ],
};
