import type { MicroSession, MicrolearningBank } from '@/lib/domain';

/**
 * What the learner may open, worked out by the app layer from the Campaign's
 * own position (`selectPrimer`, `listReinforcementSessions`): at most one
 * primer, and the reinforcement sessions narrowed to the topics they have
 * reached, with the bank that answer comes from (bundled or read from its
 * packaged asset). `none` is a programme that ships no bank. The page only
 * receives the answer: it never reads app state or storage.
 */
export type MicroAvailability =
  | { readonly status: 'none' }
  | { readonly status: 'loading' }
  | { readonly status: 'failed' }
  | {
      readonly status: 'ready';
      readonly bank: MicrolearningBank;
      readonly primerId: string | null;
      readonly repeatSessions: readonly MicroSession[];
    };

/**
 * Where the learner is: the picker (`null`), the «Øv igjen» library on its own
 * screen (`list`, only beside a primer that leaves no room for it, see
 * `listsRepeatApart`), or one session at a card index, where `cards.length`
 * is its finished screen.
 */
export type MicroStep =
  | { readonly sessionId: string; readonly index: number }
  | { readonly list: 'repeat' }
  | null;

/**
 * Beside a primer, the picker is one screen on a small phone and holds four
 * rows: the primer stays the first thing the learner sees. When the primer
 * and «Øv igjen» together need more, «Øv igjen» is one row that opens the
 * library on its own screen. Without a primer the picker is the library: it
 * lists every open session, and scrolls when they need more than one screen.
 * Either way nothing is shortened to fit, and a bank may hold any number of
 * sessions.
 */
const pickerRows = 4;

/** The primer the answer offers, if the bank has it. */
export function findOpenPrimer(
  availability: MicroAvailability,
): MicroSession | undefined {
  return availability.status === 'ready'
    ? availability.bank.primers?.find(
        (entry) => entry.id === availability.primerId,
      )
    : undefined;
}

/**
 * Every session the learner may open now, the primer first: exactly what the
 * picker and the library list, so an address can be checked against it.
 * Nothing until the answer is ready.
 */
export function listOpenMicroSessions(
  availability: MicroAvailability,
): MicroSession[] {
  if (availability.status !== 'ready') {
    return [];
  }
  const primer = findOpenPrimer(availability);

  return [
    ...(primer === undefined ? [] : [primer]),
    ...availability.repeatSessions,
  ];
}

/**
 * Whether «Øv igjen» has its own screen: only beside a primer, when the two
 * groups need more than the picker's rows.
 */
export function listsRepeatApart(availability: MicroAvailability): boolean {
  return (
    availability.status === 'ready' &&
    findOpenPrimer(availability) !== undefined &&
    availability.repeatSessions.length > 1 &&
    availability.repeatSessions.length + 1 > pickerRows
  );
}
