import type {
  MicrolearningBank,
  MicroSession,
  MicroSource,
} from '@/lib/domain';

// Original practice, tied to the bundled CS50x catalogue: Weeks 0–3. Each
// session cites only its week's lecture. No problem-set solutions.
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
const arrays: MicroSource = {
  moduleId: 'week-2',
  lessonUnitIds: ['week-2-lecture'],
  skillIds: ['SK-CS-03'],
};
const algorithms: MicroSource = {
  moduleId: 'week-3',
  lessonUnitIds: ['week-3-lecture'],
  skillIds: ['SK-CS-04'],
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
      idea: 'Scratch runs the blocks in a repeat block in order, once per repetition.',
      example: {
        code: 'repeat (3)\n  move (10) steps\nend',
        note: 'A text representation of Scratch blocks. The sprite moves 30 steps in total.',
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
      idea: 'C evaluates the right side of an assignment before storing its value on the left.',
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
      idea: 'Use == to compare two values for equality. A single = assigns a value.',
      example: {
        code: 'int n = 3;\nif (n == 3) {\n  n = 4;\n}',
        note: 'The condition is true, so the assignment changes n to 4.',
      },
      bridge: 'Predict what happens when the comparison is false.',
    },
    {
      kind: 'select',
      id: 'cs50-c-condition-check',
      title: 'What value does n hold now?',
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

const arraySession: MicroSession = {
  id: 'cs50-arrays',
  title: 'Arrays and strings',
  summary: 'Read array elements by index and count the characters in a string.',
  minutes: 3,
  cards: [
    {
      kind: 'learn',
      id: 'cs50-array-index-learn',
      title: 'An array index starts at 0',
      role: 'explain',
      source: arrays,
      idea: 'An array stores values of one type next to each other. The first element has index 0, so the last has index length − 1.',
      example: {
        code: 'int scores[3] = {72, 73, 33};\nprintf("%i\\n", scores[1]);',
        note: 'Prints 73: index 1 is the second element.',
      },
      bridge: 'Now read an element from a different array.',
    },
    {
      kind: 'select',
      id: 'cs50-array-index-check',
      title: 'What does this print?',
      role: 'scaffold',
      source: arrays,
      code: 'int n[4] = {5, 8, 2, 9};\nprintf("%i\\n", n[2]);',
      options: [
        { id: 'eight', label: '8' },
        { id: 'two', label: '2' },
        { id: 'five', label: '5' },
      ],
      correctId: 'two',
      hint: 'Count the positions from 0, not from 1.',
      explanation: 'n[0] is 5, n[1] is 8 and n[2] is 2.',
    },
    {
      kind: 'tap',
      id: 'cs50-array-bounds-check',
      title: 'Tap the index that goes past the end',
      role: 'retrieval',
      source: arrays,
      context: 'The array has three elements.',
      lines: [
        {
          number: 1,
          tokens: [
            { id: 'l1-int', text: 'int' },
            { id: 'l1-n', text: 'n[3]' },
            { id: 'l1-eq', text: '=', name: 'equals sign' },
            { id: 'l1-values', text: '{1, 2, 3};' },
          ],
        },
        {
          number: 2,
          tokens: [
            { id: 'l2-first', text: 'n[0]' },
            { id: 'l2-plus', text: '+', name: 'plus sign' },
            { id: 'l2-last', text: 'n[3]' },
          ],
        },
      ],
      correctTokenId: 'l2-last',
      hint: 'List the indexes a three-element array has.',
      explanation:
        'The valid indexes are 0, 1 and 2. n[3] reads memory past the end of the array.',
    },
    {
      kind: 'learn',
      id: 'cs50-string-learn',
      title: 'A string ends with a NUL character',
      role: 'explain',
      source: arrays,
      idea: "In C a string is an array of char. A final NUL character, written '\\0', marks where it ends. strlen counts the characters before it.",
      example: {
        code: 'string s = "HI!";\n// memory: H  I  !  \\0',
        note: 'Four bytes are used, and strlen(s) is 3.',
      },
      bridge: 'Count the characters of another string.',
    },
    {
      kind: 'select',
      id: 'cs50-strlen-check',
      title: 'What does strlen(s) return?',
      role: 'application',
      source: arrays,
      code: 'string s = "CS50";',
      options: [
        { id: 'five', label: '5' },
        { id: 'four', label: '4' },
        { id: 'three', label: '3' },
      ],
      correctId: 'four',
      hint: 'strlen stops at the NUL character and does not count it.',
      explanation:
        'C, S, 5 and 0 are four characters. The NUL after them uses a fifth byte but is not counted.',
    },
  ],
};

const searchSession: MicroSession = {
  id: 'cs50-search',
  title: 'Searching and running time',
  summary: 'Follow binary search and compare how algorithms grow.',
  minutes: 3,
  cards: [
    {
      kind: 'learn',
      id: 'cs50-binary-search-learn',
      title: 'Binary search halves the problem',
      role: 'explain',
      source: algorithms,
      idea: 'Binary search works on sorted values. It checks the middle value and discards the half that cannot contain the target.',
      example: {
        code: 'values: 1 3 5 7 9 11 13\nfind 11: middle 7, keep 9 11 13\n         middle 11, found',
        note: 'Two checks. Linear search from the left needs six.',
      },
      bridge: 'Put the steps of binary search in order.',
    },
    {
      kind: 'order',
      id: 'cs50-binary-search-order',
      title: 'Put the steps in the right order',
      role: 'scaffold',
      source: algorithms,
      context: 'The values are sorted. You are looking for one target.',
      items: [
        {
          id: 'discard',
          label: 'Discard the half that cannot hold the target',
        },
        { id: 'middle', label: 'Look at the middle value' },
        { id: 'repeat', label: 'Repeat with the half that is left' },
        { id: 'compare', label: 'Compare it with the target' },
      ],
      correctOrder: ['middle', 'compare', 'discard', 'repeat'],
      hint: 'You need to compare a value before you know which half to drop.',
      explanation:
        'Look at the middle, compare, discard one half and repeat until the target is found or nothing is left.',
    },
    {
      kind: 'learn',
      id: 'cs50-big-o-learn',
      title: 'Running time describes growth',
      role: 'explain',
      source: algorithms,
      idea: 'Big O describes how the number of steps grows with the input size n in the worst case.',
      example: {
        code: 'n = 1,000,000\nlinear: up to 1,000,000 checks\nbinary: about 20 checks',
        note: 'Binary search is O(log n): doubling n adds only one check.',
      },
      bridge: 'Match algorithms with their running times.',
    },
    {
      kind: 'match',
      id: 'cs50-big-o-match',
      title: 'Match each algorithm with its running time',
      role: 'representation',
      source: algorithms,
      leftPresentation: 'text',
      leftLabel: 'Algorithm',
      rightLabel: 'Worst case',
      pairs: [
        { id: 'linear', left: 'Linear search', right: 'O(n)' },
        { id: 'binary', left: 'Binary search', right: 'O(log n)' },
        { id: 'selection', left: 'Selection sort', right: 'O(n²)' },
        { id: 'merge', left: 'Merge sort', right: 'O(n log n)' },
      ],
      rightOrder: ['selection', 'merge', 'linear', 'binary'],
      hint: 'Halving gives log n. Comparing every pair gives n².',
      explanation:
        'Linear search checks each value once. Binary search halves the values. Selection sort compares pairs. Merge sort splits in halves and merges n values at each level.',
    },
  ],
};

export const cs50Microlearning: MicrolearningBank = {
  coverageNote: 'Foreløpig: Week 0–3 (Scratch, C, Arrays og Algorithms).',
  sessions: [sequence, variables, arraySession, searchSession],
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
    {
      ...arraySession,
      id: 'cs50-prepare-arrays',
      minutes: 2,
      cards: arraySession.cards.slice(0, 2),
      prepares: ['week-2-lecture'],
    },
    {
      ...searchSession,
      id: 'cs50-prepare-search',
      minutes: 2,
      cards: searchSession.cards.slice(0, 2),
      prepares: ['week-3-lecture'],
    },
  ],
};
