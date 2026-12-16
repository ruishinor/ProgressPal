import type {
  MicrolearningBank,
  MicroSession,
  MicroSource,
} from '@/lib/domain';

// Original practice for selected topics of Weeks 0–3, tied to the bundled
// CS50x catalogue. Each session cites only its week's lecture. No problem-set
// solutions.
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
  summary:
    'Read array elements by index, stay inside the array and find the length of a string.',
  minutes: 4,
  takeaway:
    'An index counts from 0, so the last element of an array of size n is at n − 1.\nC does not check indexes: going past the end is undefined behaviour, so keep every access, and every loop, inside 0 to n − 1.\n`strlen` counts the chars of a string before its NUL byte.',
  cards: [
    {
      kind: 'learn',
      id: 'cs50-array-index-learn',
      title: 'An array index starts at 0',
      role: 'explain',
      source: arrays,
      idea: 'An array stores values of one type next to each other. In a declaration, the number in brackets is the size: `int scores[3]` makes room for three values.\nEverywhere else, the number is an index. The first element is `scores[0]` and the last is `scores[2]`, one less than the size.',
      example: {
        code: 'int scores[3] = {72, 73, 33};\nprintf("%i\\n", scores[1]);',
        note: 'Prints `73`: index `1` is the second element.',
      },
      bridge: 'Now read an element from a different array.',
    },
    {
      kind: 'select',
      id: 'cs50-array-index-check',
      title: 'What does this print?',
      role: 'scaffold',
      source: arrays,
      code: 'int n[4] = {5, 8, 6, 9};\nprintf("%i\\n", n[2]);',
      options: [
        {
          id: 'eight',
          label: '8',
          feedback:
            '8 is `n[1]`. Counting starts at 0, so `n[2]` is the third value.',
        },
        { id: 'six', label: '6' },
        {
          id: 'two',
          label: '2',
          feedback: '2 is the index. `n[2]` means the value stored at index 2.',
        },
      ],
      correctId: 'six',
      hint: 'Count the positions from 0: `n[0]`, `n[1]`, `n[2]`.',
      explanation: '`n[0]` is 5, `n[1]` is 8 and `n[2]` is 6, the third value.',
    },
    {
      kind: 'tap',
      id: 'cs50-array-bounds-check',
      title: 'Tap the access that goes past the end',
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
            { id: 'l2-int', text: 'int' },
            { id: 'l2-sum', text: 'sum' },
            { id: 'l2-eq', text: '=', name: 'equals sign' },
            { id: 'l2-first', text: 'n[0]' },
            { id: 'l2-plus', text: '+', name: 'plus sign' },
            { id: 'l2-last', text: 'n[3];' },
          ],
        },
      ],
      correctTokenId: 'l2-last',
      hint: 'In line 1, `3` is the size. Which indexes does a three-element array have?',
      explanation:
        'The indexes are 0, 1 and 2, so `n[3]` is outside the array. C does not check this: reading it is undefined behaviour. The program may use a wrong value, crash or seem to work.',
    },
    {
      kind: 'select',
      id: 'cs50-array-loop-check',
      title: 'Which loop stays inside the array?',
      role: 'application',
      source: arrays,
      context:
        '`int n[4]` has four elements. The loop should read each one once.',
      options: [
        {
          id: 'up-to-four',
          label: 'for (int i = 0; i <= 4; i++)',
          feedback:
            'The last pass has `i` equal to 4 and reads `n[4]`, one past the end.',
        },
        { id: 'below-four', label: 'for (int i = 0; i < 4; i++)' },
        {
          id: 'from-one',
          label: 'for (int i = 1; i <= 4; i++)',
          feedback:
            'This skips `n[0]` and reads `n[4]`, which is outside the array.',
        },
      ],
      correctId: 'below-four',
      hint: 'Which values of `i` are valid indexes for four elements?',
      explanation:
        'The valid indexes are 0 to 3. Starting at 0 and continuing while `i < 4` visits each of them once.',
    },
    {
      kind: 'learn',
      id: 'cs50-string-learn',
      title: 'A string ends with a NUL character',
      role: 'explain',
      source: arrays,
      idea: "In C, a string is stored as an array of `char`, one byte per character for plain English text. A final NUL byte, written `'\\0'`, marks where it ends.\n`strlen` counts the bytes before the NUL.",
      example: {
        code: 'string s = "HI!";\n// memory: H  I  !  \\0',
        note: 'Four bytes are used, but `strlen(s)` is 3.',
      },
      bridge: 'Now find the length of another string.',
    },
    {
      kind: 'select',
      id: 'cs50-strlen-check',
      title: 'What does strlen(s) return?',
      role: 'application',
      source: arrays,
      code: 'string s = "CS50";',
      options: [
        {
          id: 'five',
          label: '5',
          feedback: '5 counts the NUL byte too. `strlen` stops before it.',
        },
        { id: 'four', label: '4' },
        {
          id: 'three',
          label: '3',
          feedback:
            '3 is the index of the last character, `s[3]`. The length is one more.',
        },
      ],
      correctId: 'four',
      hint: 'Where does `strlen` stop, and does it count that byte?',
      explanation:
        'C, S, 5 and 0 are four characters, so `strlen(s)` is 4. The NUL after them takes a fifth byte but is not counted.',
    },
  ],
};

const searchSession: MicroSession = {
  id: 'cs50-search',
  title: 'Binary search',
  summary:
    'Follow binary search round by round, to the target or to nothing left.',
  minutes: 3,
  takeaway:
    'Binary search needs sorted values. Each check either finds the target or drops the half where it cannot be.\nWhen no values are left, the target is not there.',
  cards: [
    {
      kind: 'learn',
      id: 'cs50-binary-search-learn',
      title: 'Search by halving',
      role: 'explain',
      source: algorithms,
      idea: 'On sorted values, binary search checks the middle. If it is the target, it stops. If the target is smaller, it keeps the left half; if larger, the right half.\nIt repeats on that half. When no values are left, the target is not there.',
      example: {
        code: '1 3 5 7 9 11 13   find 11\nmiddle 7: keep 9 11 13\nmiddle 11: found',
        note: 'Two checks. From the left, it takes six.',
      },
      bridge: 'Put the steps of one round in order.',
    },
    {
      kind: 'order',
      id: 'cs50-binary-search-order',
      title: 'Put the steps of one round in order',
      role: 'scaffold',
      source: algorithms,
      context: 'The values are sorted.',
      items: [
        { id: 'discard', label: 'Keep the half where it can be' },
        { id: 'middle', label: 'Look at the middle value' },
        { id: 'repeat', label: 'Repeat, or stop if none are left' },
        { id: 'compare', label: 'Stop if it is the target' },
      ],
      correctOrder: ['middle', 'compare', 'discard', 'repeat'],
      hint: 'You need to see the middle value before you can decide anything.',
      explanation:
        'Look at the middle and stop if it is the target. Otherwise keep the half where it can be, and repeat.',
    },
    {
      kind: 'select',
      id: 'cs50-binary-search-side',
      title: 'Where does the search go next?',
      role: 'application',
      source: algorithms,
      context: 'Values: `2 4 6 8 10 12 14`. Target: `6`.',
      question: 'The middle value is `8`. What happens next?',
      options: [
        { id: 'left', label: 'Search 2 4 6' },
        {
          id: 'right',
          label: 'Search 10 12 14',
          feedback:
            '6 is smaller than 8, so in sorted values it can only be to the left.',
        },
        {
          id: 'restart',
          label: 'Check every value from 2',
          feedback:
            'That is linear search. Binary search uses the sorted order to drop half.',
        },
      ],
      correctId: 'left',
      hint: 'Is `6` smaller or larger than the middle value?',
      explanation:
        '6 is smaller than 8 and the values are sorted, so 6 can only be in the left half: `2 4 6`.',
    },
    {
      kind: 'select',
      id: 'cs50-binary-search-missing',
      title: 'How does this search end?',
      role: 'application',
      source: algorithms,
      context: 'Values: `1 3 5 7 9`. Target: `4`.',
      options: [
        { id: 'empty', label: 'Nothing is left: 4 is not there' },
        {
          id: 'closest',
          label: 'It returns 3 or 5, the closest',
          feedback: 'It looks for an exact match, never a nearby value.',
        },
        {
          id: 'all',
          label: 'It checks all five values',
          feedback: 'Each round drops at least half, so it stops early.',
        },
      ],
      correctId: 'empty',
      hint: 'What does each round do to the values left?',
      explanation:
        'Each check keeps the half where 4 could be. Soon nothing is left: 4 is not there.',
    },
  ],
};

const runningTimeSession: MicroSession = {
  id: 'cs50-running-time',
  title: 'Running time and Big O',
  summary: 'Read Big O as an upper bound and match tasks with how they grow.',
  minutes: 3,
  takeaway:
    'Big O is an upper bound on how the steps grow with n, most often for the worst case.\nO(log n) grows far more slowly than O(n): doubling n adds about one step to binary search.',
  cards: [
    {
      kind: 'learn',
      id: 'cs50-big-o-learn',
      title: 'Running time describes growth',
      role: 'explain',
      source: algorithms,
      idea: 'Big O gives an upper bound on how the number of steps grows with the input size n. It is most often used for the worst case.',
      example: {
        code: 'n = 1,000,000\nlinear: up to 1,000,000 checks\nbinary: about 20 checks',
        note: 'Doubling n adds only about one check to binary search.',
      },
      bridge: 'Now see what doubling n does to each search.',
    },
    {
      kind: 'select',
      id: 'cs50-big-o-double-check',
      title: 'What happens when n doubles?',
      role: 'scaffold',
      source: algorithms,
      context: 'A sorted list grows from 1,000 to 2,000 values.',
      question: 'How many checks does binary search need now?',
      options: [
        { id: 'one-more', label: 'About one more' },
        {
          id: 'twice',
          label: 'Twice as many',
          feedback:
            'Twice as many is how linear search grows. One halving undoes the doubling.',
        },
        {
          id: 'same',
          label: 'The same number',
          feedback: 'There are more values, so it needs one more halving.',
        },
      ],
      correctId: 'one-more',
      hint: 'How many halvings take 2,000 values back to 1,000?',
      explanation:
        'One halving takes 2,000 values back to 1,000: about one more check.',
    },
    {
      kind: 'learn',
      id: 'cs50-growth-rates-learn',
      title: 'Common running times',
      role: 'explain',
      source: algorithms,
      idea: 'Each bound names how the steps grow with n.',
      definitions: [
        { term: 'O(1)', text: 'the same steps for any n' },
        { term: 'O(log n)', text: 'halve the values each step' },
        { term: 'O(n)', text: 'look at each value once' },
        { term: 'O(n²)', text: 'compare every pair of values' },
      ],
      example: {
        code: 'O(1): 1    O(log n): 3\nO(n): 8    O(n²): 64',
        note: 'Steps for n = 8: the order of growth, not an exact count.',
      },
      bridge: 'Match tasks with how their steps grow.',
    },
    {
      kind: 'match',
      id: 'cs50-big-o-match',
      title: 'Match each task with its running time',
      role: 'representation',
      source: algorithms,
      leftPresentation: 'text',
      leftLabel: 'Task',
      rightLabel: 'Upper bound',
      pairs: [
        { id: 'first', left: 'Print the first element', right: 'O(1)' },
        { id: 'halving', left: 'Find a name by halving', right: 'O(log n)' },
        { id: 'sum', left: 'Add up every element', right: 'O(n)' },
        { id: 'pairs', left: 'Compare every pair', right: 'O(n²)' },
      ],
      rightOrder: ['sum', 'pairs', 'first', 'halving'],
      hint: 'Ask how many more steps each task needs when n doubles.',
      explanation:
        'Reading one element takes the same steps for any n. Halving needs about log n steps. One pass takes n steps. Comparing every pair takes about n² steps.',
    },
  ],
};

const sortingSession: MicroSession = {
  id: 'cs50-sorting',
  title: 'Selection sort and merge sort',
  summary: 'Trace one pass of selection sort and one step of a merge.',
  minutes: 3,
  takeaway:
    'Selection sort fixes one position per pass by finding the smallest remaining value: about n²/2 comparisons, O(n²).\nMerge sort splits until single values remain, then merges sorted halves by always taking the smaller front value: O(n log n).',
  cards: [
    {
      kind: 'learn',
      id: 'cs50-selection-sort-learn',
      title: 'Selection sort picks the smallest',
      role: 'explain',
      source: algorithms,
      idea: 'Each pass finds the smallest unsorted value and swaps it into the next position on the left.\nThat is (n − 1) + (n − 2) + … + 1 comparisons, about n²/2: O(n²).',
      example: {
        code: '3 1 2\npass 1: 1 3 2\npass 2: 1 2 3',
        note: 'Each pass fixes one more position.',
      },
      bridge: 'Now trace the first pass on a new list.',
    },
    {
      kind: 'select',
      id: 'cs50-selection-sort-check',
      title: 'What is the list after pass 1?',
      role: 'scaffold',
      source: algorithms,
      context: 'Selection sort on `7 4 9 2`.',
      options: [
        {
          id: 'shifted',
          label: '2 7 4 9',
          feedback:
            'Selection sort swaps: 7 moves to where 2 was. The values between do not shift.',
        },
        { id: 'swapped', label: '2 4 9 7' },
        {
          id: 'neighbours',
          label: '4 7 2 9',
          feedback:
            'That pass compares neighbours, as bubble sort does. Selection sort first finds the smallest value.',
        },
      ],
      correctId: 'swapped',
      hint: 'Which value is smallest, and which value does it swap with?',
      explanation:
        '2 is the smallest, so it swaps with 7 in the first position: `2 4 9 7`. The rest stays unsorted for the next pass.',
    },
    {
      kind: 'learn',
      id: 'cs50-merge-sort-learn',
      title: 'Merge sort merges halves',
      role: 'explain',
      source: algorithms,
      idea: 'Merge sort halves the values until each part is one value, which is sorted. Then it merges, always taking the smaller front value.\nAbout log n levels, n values per level: O(n log n).',
      example: {
        code: 'merge 1 5 with 2 3\ntake 1, 2, 3, then 5',
        note: 'Only the two front values are ever compared.',
      },
      bridge: 'Choose the next value in a merge.',
    },
    {
      kind: 'select',
      id: 'cs50-merge-check',
      title: 'Which value comes next?',
      role: 'application',
      source: algorithms,
      context: 'Merging `3 4 8` with `1 6 9`. So far: `1 3`.',
      options: [
        { id: 'four', label: '4' },
        {
          id: 'six',
          label: '6',
          feedback:
            '6 is the front of the right half, but the front of the left half is smaller.',
        },
        {
          id: 'eight',
          label: '8',
          feedback:
            'A merge compares only the front value of each half, and 8 is not at the front.',
        },
      ],
      correctId: 'four',
      hint: 'Compare only the first remaining value of each half.',
      explanation:
        'The front values are 4 and 6. 4 is smaller, so it comes next: `1 3 4`.',
    },
  ],
};

export const cs50Microlearning: MicrolearningBank = {
  coverageNote: 'Foreløpig øvelser til utvalgte temaer fra Week 0–3.',
  sessions: [
    sequence,
    variables,
    arraySession,
    searchSession,
    runningTimeSession,
    sortingSession,
  ],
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
      // Only what these two cards teach.
      takeaway:
        'In a declaration, the number in brackets is the size. Everywhere else it is an index, counted from 0, so the last element of an array of size n is at n − 1.',
      cards: arraySession.cards.slice(0, 2),
      prepares: ['week-2-lecture'],
    },
    {
      ...searchSession,
      id: 'cs50-prepare-search',
      minutes: 2,
      takeaway:
        'Binary search needs sorted values. Each round checks the middle, stops at the target, and otherwise keeps the half where it can be.',
      cards: searchSession.cards.slice(0, 2),
      prepares: ['week-3-lecture'],
    },
  ],
};
