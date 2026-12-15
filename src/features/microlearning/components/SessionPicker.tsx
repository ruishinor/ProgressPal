import { useContext } from 'react';
import type { MicroSession } from '@/lib/domain';

import { useActionGuard } from './actionGuard';
import { CardFrame } from './CardFrame';
import { MicroContentLanguage } from './MicroContentLanguage';

/** Said once, when some «Øv igjen» topics are still ahead. */
const moreLater = 'Flere åpnes når du kommer lenger.';

/**
 * One tap starts a session; the start is guarded, because the finished
 * screen's button sits where a row appears here.
 */
function useStartRow(onPick: (sessionId: string) => void) {
  const guard = useActionGuard();
  const lang = useContext(MicroContentLanguage);

  return (session: MicroSession) => (
    <li key={session.id}>
      <button
        className="rpg-button rpg-button--secondary micro-tap micro-session"
        onClick={() => {
          if (guard.accept()) {
            onPick(session.id);
          }
        }}
        type="button"
      >
        <strong lang={lang}>{session.title}</strong>
        <small>
          {session.cards.length} kort · ca. {session.minutes} min.{' '}
          <span lang={lang}>{session.summary}</span>
        </small>
      </button>
    </li>
  );
}

/**
 * The sessions the learner may open now, in two groups named for what they
 * are for: «Forbered deg» (one short primer for what comes next in the
 * Campaign) and «Øv igjen» (retrieval of the topics the learner has worked
 * on). One tap starts any of them. A session that is not open is not listed
 * and its summary is not shown: that would teach what the learner has not
 * reached. A plain line says that more open up as the Campaign goes on. The
 * picker is one screen that does not scroll: when the two groups would need
 * more rows than it holds (`onShowRepeat`), «Øv igjen» is one row that names
 * its sessions and opens them in a library of their own (`RepeatList`).
 */
export function SessionPicker({
  coverageNote,
  onPick,
  onShowRepeat,
  primer,
  repeat,
  someRepeatLocked,
}: {
  coverageNote?: string;
  onPick: (sessionId: string) => void;
  /** Set when «Øv igjen» has its own screen. */
  onShowRepeat?: () => void;
  primer: MicroSession | undefined;
  repeat: readonly MicroSession[];
  someRepeatLocked: boolean;
}) {
  const guard = useActionGuard();
  const row = useStartRow(onPick);
  const lang = useContext(MicroContentLanguage);

  return (
    <CardFrame
      context={
        coverageNote ??
        (someRepeatLocked && repeat.length > 0 ? moreLater : undefined)
      }
      kindLabel="Mikroøkter"
      title="Velg en mikroøkt"
    >
      <div className="micro-sessions">
        {primer === undefined ? null : (
          <>
            <h2 className="micro-card__kind">Forbered deg</h2>
            <ul className="micro-sessions">{row(primer)}</ul>
          </>
        )}
        <h2 className="micro-card__kind">Øv igjen</h2>
        {repeat.length === 0 ? (
          <p className="micro-card__text">
            Flere øvelser kommer når du går videre i programmet.
          </p>
        ) : onShowRepeat === undefined ? (
          <ul className="micro-sessions">{repeat.map(row)}</ul>
        ) : (
          <ul className="micro-sessions">
            <li>
              <button
                className="rpg-button rpg-button--secondary micro-tap micro-session"
                onClick={() => {
                  if (guard.accept()) {
                    onShowRepeat();
                  }
                }}
                type="button"
              >
                <strong>Velg blant {repeat.length} økter</strong>
                <small lang={lang}>
                  {repeat.map((session) => session.title).join(' · ')}
                </small>
              </button>
            </li>
          </ul>
        )}
      </div>
    </CardFrame>
  );
}

/**
 * «Øv igjen» on its own screen: the library of every open session, rows as in
 * the picker, in the bank's order. This is where the learner looks for a
 * session, not a card: when there are more rows than one phone screen holds,
 * the route scrolls (one scroll context, nothing clipped, every row reachable
 * by keyboard), as every screen does at larger text. The title takes focus
 * and the route starts at the top, as on a card.
 */
export function RepeatList({
  onPick,
  repeat,
  someRepeatLocked,
}: {
  onPick: (sessionId: string) => void;
  repeat: readonly MicroSession[];
  someRepeatLocked: boolean;
}) {
  const row = useStartRow(onPick);

  return (
    <CardFrame
      context={someRepeatLocked ? moreLater : undefined}
      kindLabel="Mikroøkter"
      title="Øv igjen"
    >
      <ul className="micro-sessions">{repeat.map(row)}</ul>
    </CardFrame>
  );
}
