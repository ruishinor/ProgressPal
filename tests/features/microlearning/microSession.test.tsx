import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ComponentProps } from 'react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import {
  ActionGuardContext,
  createActionGuard,
} from '@/features/microlearning/components/actionGuard';
import { SessionRunner } from '@/features/microlearning/components/SessionRunner';
import { MicrolearningPage, type MicroStep } from '@/features/microlearning';
import type { MicroCard, MicroSession, MicrolearningBank } from '@/lib/domain';
import { programvareutviklingMicrolearning as bank } from '@/programmes/programvareutvikling/microlearning';

import {
  needsCheck,
  rightTaps,
  wrongTaps,
  type PlanCard,
  type Tap,
} from '../../support/microlearningPlans';

type User = ReturnType<typeof userEvent.setup>;

const [variabler, typer, feil, tenk] = bank.sessions as [
  MicroSession,
  MicroSession,
  MicroSession,
  MicroSession,
];

/** Shows where the router is, so a test can see a link was (not) followed. */
function LocationProbe() {
  return <p data-testid="location">{useLocation().pathname}</p>;
}

/**
 * The page with its step held in memory, as the app's route holds it in the
 * address (the route itself, history included, is tested in the app tests).
 */
function Page(
  props: Omit<ComponentProps<typeof MicrolearningPage>, 'onStep' | 'step'>,
) {
  const [step, setStep] = useState<MicroStep>(null);

  return <MicrolearningPage {...props} onStep={setStep} step={step} />;
}

/**
 * The action guard reads this clock. While `auto` is on, every read moves it a
 * second on, so walkthroughs, which press actions back to back, are never held
 * up. A guard test turns `auto` off to press at an exact moment.
 */
type Clock = { auto: boolean; t: number };

function renderPage(
  options: {
    /** Another bank than Programme 2's, such as a larger synthetic one. */
    bank?: MicrolearningBank;
    clock?: Clock;
    eligible?: readonly string[];
    primer?: string | null;
  } = {},
) {
  const user = userEvent.setup();
  const clock = options.clock ?? { auto: true, t: 0 };
  const guard = createActionGuard(() =>
    clock.auto ? (clock.t += 1000) : clock.t,
  );
  const source = options.bank ?? bank;
  const eligible =
    options.eligible ?? source.sessions.map((session) => session.id);

  render(
    <MemoryRouter initialEntries={['/rpg/micro']}>
      <LocationProbe />
      <ActionGuardContext.Provider value={guard}>
        <Page
          availability={{
            bank: source,
            primerId: options.primer ?? null,
            repeatSessions: source.sessions.filter((session) =>
              eligible.includes(session.id),
            ),
            status: 'ready',
          }}
        />
      </ActionGuardContext.Provider>
    </MemoryRouter>,
  );
  return user;
}

/**
 * A bank far larger than any shipped one: Programme 2's sessions repeated
 * under new IDs and titles, its primers kept.
 */
function syntheticBank(count: number): MicrolearningBank {
  return {
    ...bank,
    sessions: Array.from({ length: count }, (_, index) => ({
      ...bank.sessions[index % bank.sessions.length]!,
      id: `syntetisk-${index + 1}`,
      title: `Syntetisk økt ${index + 1}`,
    })),
  };
}

const title = () => screen.getByRole('heading', { level: 1 });
const status = () => screen.getByRole('status');
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const isDisabled = (name: string | RegExp) =>
  button(name).getAttribute('aria-disabled') === 'true';

async function doTaps(user: User, taps: Tap[]) {
  for (const tap of taps) {
    const scope =
      tap.group === undefined
        ? screen
        : within(screen.getByRole('group', { name: tap.group }));

    await user.click(scope.getAllByRole('button', { name: tap.name })[0]!);
  }
}

async function check(user: User, card: PlanCard) {
  if (needsCheck(card)) {
    await user.click(button('Sjekk'));
  }
}

async function solve(user: User, card: MicroCard) {
  await doTaps(user, rightTaps(card));
  await check(user, card);
}

async function miss(user: User, card: MicroCard, n: number) {
  await doTaps(user, wrongTaps(card, n));
  await check(user, card);
}

const next = (user: User) => user.click(button(/^(Neste|Fullfør)$/));

async function start(user: User, session: MicroSession) {
  await user.click(button(new RegExp(`^${session.title}`)));
  expect(title()).toHaveTextContent(session.cards[0]!.title);
}

/** Starts the session and walks to the card with the given ID by solving. */
async function reach(user: User, session: MicroSession, cardId: string) {
  await start(user, session);
  for (const card of session.cards) {
    if (card.id === cardId) {
      return card;
    }
    await solve(user, card);
    await next(user);
  }
  throw new Error(`no card ${cardId}`);
}

describe('session picker', () => {
  it('lists the sessions, takes focus, and starts one', async () => {
    const user = renderPage();

    expect(title()).toHaveTextContent('Velg en mikroøkt');
    expect(title()).toHaveFocus();
    expect(screen.queryByRole('progressbar')).toBeNull();
    for (const session of bank.sessions) {
      expect(button(new RegExp(`^${session.title}`))).toHaveTextContent(
        `${session.cards.length} kort · ca. ${session.minutes} min.`,
      );
    }

    await user.click(button(/^Følg variablene/));
    expect(title()).toHaveTextContent('En variabel husker en verdi');
    expect(title()).toHaveFocus();
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      'Kort 1 av 6',
    );
  });
});

describe('Learn card', () => {
  it('has no answer, check or retry, and names the practice that follows', async () => {
    const user = renderPage();
    await start(user, variabler);

    expect(isDisabled('Neste')).toBe(false);
    expect(screen.queryByRole('button', { name: 'Sjekk' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Prøv igjen' })).toBeNull();
    expect(screen.queryByRole('group')).toBeNull();
  });

  it('runs a full Learn, scaffolded and independent sequence on one idea', async () => {
    const user = renderPage();
    await start(user, variabler);

    // Learn: the idea and its example.
    expect(screen.getByText(/antall = antall \+ 2/)).toBeInTheDocument();
    await next(user);

    // Scaffold: nearly the same code, different names.
    expect(title()).toHaveTextContent('Hva skrives ut?');
    expect(screen.getByText(/kopper = kopper \+ 3/)).toBeInTheDocument();
    await doTaps(user, rightTaps(variabler.cards[1]!));
    expect(status()).toHaveTextContent('Riktig.');
    await next(user);

    // Process view, then independent retrieval on a longer trace.
    await solve(user, variabler.cards[2]!);
    await next(user);
    expect(title()).toHaveTextContent(
      'Koble hver linje med verdien x har etterpå',
    );
    await solve(user, variabler.cards[3]!);
    expect(status()).toHaveTextContent('Riktig.');
  });
});

describe('one-retry loop', () => {
  const select = variabler.cards[1]!;

  it('answers a correct first attempt with confirmation and the explanation', async () => {
    const user = renderPage();
    await reach(user, variabler, select.id);

    await solve(user, select);
    expect(status()).toHaveTextContent('Riktig.');
    expect(status()).toHaveTextContent('lagrer 7 under kopper');
    expect(button(/^7/)).toHaveTextContent('✓ Ditt svar');
    expect(isDisabled('Neste')).toBe(false);
  });

  it('shows a hint, not the answer, after a first miss, and offers the retry', async () => {
    const user = renderPage();
    await reach(user, variabler, select.id);

    await miss(user, select, 0);
    expect(status()).toHaveTextContent('Ikke helt.');
    expect(status()).toHaveTextContent('Regn ut høyresiden først');
    expect(status()).not.toHaveTextContent('lagrer 7');
    expect(button(/^4/)).toHaveTextContent('✗ Ditt svar');
    // The right answer is not given away, and Next is not on offer yet.
    expect(button(/^7/)).not.toHaveTextContent('✓');
    expect(screen.queryByRole('button', { name: 'Neste' })).toBeNull();
    expect(isDisabled('Prøv igjen')).toBe(false);
    // Tapping the missed option again (a double tap) changes nothing.
    await user.click(button(/^4/));
    expect(status()).toHaveTextContent('Ikke helt.');
    expect(button(/^4/)).toHaveTextContent('✗ Ditt svar');
  });

  it('takes a different option after a miss as the one retry, as Mikroøkt and a track both do', async () => {
    const user = renderPage();
    await reach(user, variabler, select.id);

    // The right answer chosen directly: the same as "Prøv igjen" and then it.
    await miss(user, select, 0);
    await user.click(button(/^7/));
    expect(status()).toHaveTextContent('Riktig nå.');
    expect(button(/^7/)).toHaveTextContent('✓ Ditt svar');
    expect(isDisabled('Neste')).toBe(false);

    // A second wrong option chosen directly is the second try: the answer
    // is shown, and no third try is possible.
    cleanup();
    const again = renderPage();
    await reach(again, variabler, select.id);
    await miss(again, select, 0);
    await again.click(button(/^3/));
    expect(status()).toHaveTextContent('Her er svaret.');
    expect(button(/^7/)).toHaveTextContent('✓ Riktig svar');
    expect(screen.queryByRole('button', { name: 'Prøv igjen' })).toBeNull();
    await again.click(button(/^7/));
    expect(status()).toHaveTextContent('Her er svaret.');
  });

  it('retries once with the miss eliminated, and credits a correct retry', async () => {
    const user = renderPage();
    await reach(user, variabler, select.id);

    await miss(user, select, 0);
    await user.click(button('Prøv igjen'));
    expect(status()).toHaveTextContent('Tips:');
    expect(status()).toHaveTextContent('Regn ut høyresiden først');
    expect(button(/^4/)).toHaveTextContent('✗ Ikke denne');
    expect(isDisabled(/^4/)).toBe(true);
    expect(isDisabled(/^7/)).toBe(false);
    expect(isDisabled('Neste')).toBe(true);

    // The eliminated option cannot be tapped again.
    await user.click(button(/^4/));
    expect(status()).toHaveTextContent('Tips:');

    await user.click(button(/^7/));
    expect(status()).toHaveTextContent('Riktig nå.');
    expect(button(/^7/)).toHaveTextContent('✓ Ditt svar');
    expect(isDisabled('Neste')).toBe(false);
  });

  it('reveals the answer after a second miss, allows Next, and forces nothing further', async () => {
    const user = renderPage();
    await reach(user, variabler, select.id);

    await miss(user, select, 0);
    await user.click(button('Prøv igjen'));
    await miss(user, select, 1);

    expect(status()).toHaveTextContent('Her er svaret.');
    expect(status()).toHaveTextContent('lagrer 7 under kopper');
    expect(button(/^7/)).toHaveTextContent('✓ Riktig svar');
    expect(button(/^3/)).toHaveTextContent('✗ Ditt svar');
    expect(button(/^4/)).toHaveTextContent('✗ Ikke denne');
    expect(screen.queryByRole('button', { name: 'Prøv igjen' })).toBeNull();
    expect(isDisabled('Neste')).toBe(false);

    await next(user);
    expect(title()).toHaveTextContent('Sett trinnene i den rekkefølgen');
  });
});

describe('Order card', () => {
  const order = variabler.cards[2]!;

  it('clears the list for the retry and numbers the right order after a second miss', async () => {
    const user = renderPage();
    await reach(user, variabler, order.id);

    await miss(user, order, 0);
    expect(status()).toHaveTextContent('Ikke helt.');
    // The wrong order stays visible while the hint is read.
    expect(button(/^Lagre 5/)).toHaveAccessibleName(/nummer 1/);
    expect(isDisabled(/^Hent verdien/)).toBe(true);

    await user.click(button('Prøv igjen'));
    expect(status()).toHaveTextContent('Tips:');
    expect(button(/^Lagre 5/)).toHaveAccessibleName(/ikke plassert/);
    expect(button(/^Hent verdien/)).toHaveAccessibleName(/ikke plassert/);
    expect(isDisabled('Sjekk')).toBe(true);

    await miss(user, order, 0);
    expect(status()).toHaveTextContent('Her er svaret.');
    expect(button(/^Hent verdien/)).toHaveAccessibleName(/nummer 1/);
    expect(button(/^Legg til 2/)).toHaveAccessibleName(/nummer 2/);
    expect(button(/^Lagre 5/)).toHaveAccessibleName(/nummer 3/);
    expect(isDisabled('Neste')).toBe(false);
  });

  it('credits a correct retry', async () => {
    const user = renderPage();
    await reach(user, variabler, order.id);

    await miss(user, order, 0);
    await user.click(button('Prøv igjen'));
    await solve(user, order);
    expect(status()).toHaveTextContent('Riktig nå.');
  });
});

describe('Match card', () => {
  const match = variabler.cards[3]!;
  const wrongPair: Tap[] = [
    { group: 'Linje', name: /^x = x \+ 1/ },
    { group: 'x etterpå', name: /^10/ },
  ];

  it('keeps found pairs through the retry and numbers every pair after a second miss', async () => {
    const user = renderPage();
    await reach(user, variabler, match.id);

    // One pair found, then a miss.
    await doTaps(user, rightTaps(match).slice(0, 2));
    await doTaps(user, wrongPair);
    expect(status()).toHaveTextContent('Ikke helt.');
    expect(document.querySelectorAll('[data-result="incorrect"]')).toHaveLength(
      2,
    );

    await user.click(button('Prøv igjen'));
    expect(status()).toHaveTextContent('Tips:');
    expect(document.querySelectorAll('[data-result="incorrect"]')).toHaveLength(
      0,
    );
    expect(screen.getAllByText('1✓')).toHaveLength(2);

    // A second miss reveals every pair, with no stale error markers.
    await doTaps(user, wrongPair);
    expect(status()).toHaveTextContent('Her er svaret.');
    expect(document.querySelectorAll('[data-result="incorrect"]')).toHaveLength(
      0,
    );
    for (const index of [1, 2, 3, 4]) {
      expect(screen.getAllByText(`${index}✓`)).toHaveLength(2);
    }
    expect(isDisabled('Neste')).toBe(false);
  });

  it('is credited when the last pair is found on the retry', async () => {
    const user = renderPage();
    await reach(user, variabler, match.id);

    await miss(user, match, 0);
    await user.click(button('Prøv igjen'));
    await doTaps(user, rightTaps(match));
    expect(status()).toHaveTextContent('Riktig nå.');
  });
});

describe('Tap card', () => {
  const tap = variabler.cards[4]!;

  it('eliminates the missed token and reveals the right one after a second miss', async () => {
    const user = renderPage();
    await reach(user, variabler, tap.id);

    await miss(user, tap, 0);
    expect(status()).toHaveTextContent('Ikke helt.');
    expect(document.querySelectorAll('[data-result="incorrect"]')).toHaveLength(
      1,
    );
    await user.click(button('Prøv igjen'));
    await miss(user, tap, 1);

    expect(status()).toHaveTextContent('Her er svaret.');
    expect(button('Linje 1: antall, riktig')).toHaveAttribute(
      'data-result',
      'correct',
    );
    expect(isDisabled('Neste')).toBe(false);
  });
});

describe('Assemble card', () => {
  const assemble = variabler.cards[5]!;

  it('grades by what the parts say, so equal parts are interchangeable', async () => {
    const user = renderPage();
    await reach(user, variabler, assemble.id);

    const pool = () => within(screen.getByRole('group', { name: 'Deler' }));
    // Both "kopper" parts are the same word: take the second one for the
    // first slot and the first for the third.
    const koppers = () => pool().getAllByRole('button', { name: 'kopper' });
    await user.click(koppers()[1]!);
    await user.click(pool().getByRole('button', { name: 'lik-tegn' }));
    await user.click(koppers()[0]!);
    await user.click(pool().getByRole('button', { name: 'pluss' }));
    await user.click(pool().getByRole('button', { name: '3' }));
    await user.click(button('Sjekk'));

    expect(status()).toHaveTextContent('Riktig.');
  });

  it('starts the line empty on a retry and builds the right line after a second miss', async () => {
    const user = renderPage();
    await reach(user, variabler, assemble.id);

    await miss(user, assemble, 0);
    expect(status()).toHaveTextContent('Ikke helt.');
    await user.click(button('Prøv igjen'));
    expect(screen.getByText('Linjen din er tom.')).toBeInTheDocument();
    expect(status()).toHaveTextContent('Tips:');

    await miss(user, assemble, 0);
    expect(status()).toHaveTextContent('Her er svaret.');
    const line = within(screen.getByRole('group', { name: 'Linjen din' }));
    expect(line.getAllByRole('button').map((part) => part.textContent)).toEqual(
      ['kopper', '=', 'kopper', '+', '3'],
    );
  });
});

describe('every session, card by card', () => {
  for (const session of bank.sessions) {
    it(`${session.id}: solved first time, it ends cleanly`, async () => {
      const user = renderPage();
      await start(user, session);

      for (const card of session.cards) {
        expect(title()).toHaveTextContent(card.title);
        expect(title()).toHaveFocus();
        await solve(user, card);
        if (card.kind !== 'learn') {
          expect(status()).toHaveTextContent('Riktig.');
        }
        await next(user);
      }

      expect(title()).toHaveTextContent('Økten er ferdig');
      expect(screen.getByRole('progressbar')).toHaveAttribute(
        'aria-valuenow',
        String(session.cards.length),
      );
    });

    it(`${session.id}: missed twice on every card, it still ends cleanly`, async () => {
      const user = renderPage();
      await start(user, session);

      for (const card of session.cards) {
        if (card.kind !== 'learn') {
          await miss(user, card, 0);
          expect(status()).toHaveTextContent('Ikke helt.');
          await user.click(button('Prøv igjen'));
          await miss(user, card, 1);
          expect(status()).toHaveTextContent('Her er svaret.');
          expect(status()).toHaveTextContent(card.explanation);
        }
        await next(user);
      }

      expect(title()).toHaveTextContent('Økten er ferdig');
    });
  }

  it('credits a correct retry on the first practice card of the other sessions', async () => {
    for (const session of [typer, feil, tenk]) {
      cleanup();
      const user = renderPage();
      await start(user, session);
      await next(user);
      const first = session.cards[1]!;

      await miss(user, first, 0);
      await user.click(button('Prøv igjen'));
      await solve(user, first);
      expect(status()).toHaveTextContent('Riktig nå.');
    }
  });
});

describe('the end of a session', () => {
  it('ends without a storage note, links Home, and returns to the picker', async () => {
    const user = renderPage();
    await start(user, tenk);
    for (const card of tenk.cards) {
      await solve(user, card);
      await next(user);
    }

    expect(title()).toHaveTextContent('Økten er ferdig');
    expect(screen.queryByText(/Ingenting ble lagret/)).toBeNull();
    expect(
      screen.getByRole('link', { name: 'Til startsiden' }),
    ).toHaveAttribute('href', '/rpg');

    await user.click(button('Velg en annen økt'));
    expect(title()).toHaveTextContent('Velg en mikroøkt');
    expect(title()).toHaveFocus();
  });
});

describe('accessibility contract', () => {
  it('uses native controls only, no drag, and a polite live status on every card', async () => {
    const user = renderPage();
    await start(user, variabler);

    for (const card of variabler.cards) {
      expect(document.querySelectorAll('[draggable="true"]')).toHaveLength(0);
      expect(
        document.querySelectorAll('[role="button"]:not(button)'),
      ).toHaveLength(0);
      expect(status()).toHaveAttribute('aria-live', 'polite');
      await solve(user, card);
      await next(user);
    }
  });

  it('names a wrong answer in words, not only by colour or icon', async () => {
    const user = renderPage();
    await reach(user, variabler, variabler.cards[1]!.id);

    await miss(user, variabler.cards[1]!, 0);
    expect(button(/^4/)).toHaveAccessibleName('4 ✗ Ditt svar');
    expect(status()).toHaveTextContent('Ikke helt.');
  });

  it('moves focus to the new card and works from the keyboard', async () => {
    const user = renderPage();

    // Focus starts on the title; Close is one Shift+Tab back, the first
    // session one Tab on.
    expect(title()).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('link', { name: 'Lukk mikroøkten' })).toHaveFocus();
    await user.tab();
    expect(button(/^Følg variablene/)).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(title()).toHaveTextContent('En variabel husker en verdi');
    expect(title()).toHaveFocus();

    // First Tab from the title reaches the card's action.
    await user.tab();
    expect(button('Neste')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(title()).toHaveTextContent('Hva skrives ut?');
    expect(title()).toHaveFocus();

    // Space chooses a wrong option; the retry is then one Enter away.
    await user.tab();
    expect(button(/^4/)).toHaveFocus();
    await user.keyboard(' ');
    expect(status()).toHaveTextContent('Ikke helt.');
    await user.tab();
    await user.tab();
    await user.tab();
    expect(button('Prøv igjen')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(status()).toHaveTextContent('Tips:');
    expect(button('Neste')).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('format integrity: words in bold, explanations and code untouched', () => {
  it('preserves code in Mikroøkt matches and renders Utviklerblikk labels as prose', () => {
    const original = variabler.cards.find((card) => card.kind === 'match');
    const conceptual = bank.tracks?.[0]?.sessions[5]?.cards.find(
      (card) => card.id === 'tsu-a6-festival',
    );
    expect(original?.kind).toBe('match');
    expect(conceptual?.kind).toBe('match');
    if (original?.kind !== 'match' || conceptual?.kind !== 'match') {
      throw new Error('Expected existing code and conceptual matching cards');
    }

    const show = (card: Extract<MicroCard, { kind: 'match' }>) =>
      render(
        <MemoryRouter>
          <SessionRunner
            onExit={() => {}}
            session={{
              cards: [card],
              id: 'format-match',
              minutes: 1,
              summary: 's',
              title: 't',
            }}
          />
        </MemoryRouter>,
      );

    show(original);
    expect(
      within(screen.getByRole('group', { name: original.leftLabel }))
        .getAllByRole('button')[0]
        ?.querySelector('code')?.textContent,
    ).toBe(original.pairs[0]!.left);

    cleanup();
    show(conceptual);
    const conceptualLabel = within(
      screen.getByRole('group', { name: conceptual.leftLabel }),
    ).getAllByRole('button')[0]!;
    expect(conceptualLabel.querySelector('code')).toBeNull();
    expect(conceptualLabel.querySelector('span')?.textContent).toBe(
      conceptual.pairs[0]!.left,
    );
    expect(
      document
        .querySelector('.micro-match')
        ?.getAttribute('data-left-presentation'),
    ).toBe('text');
  });

  it('keeps a Mikroøkt Learn card’s prose plain and its code example exact', async () => {
    const user = renderPage({ eligible: [], primer: 'forb-oppsett' });

    await user.click(
      screen.getByRole('button', { name: /^Python, editor og terminal/ }),
    );
    // No word of ordinary prose is emphasised without being authored so.
    expect(document.querySelector('.micro-card__prompt strong')).toBeNull();
    expect(
      screen.getByText(/^Python leser og kjører koden din\./).tagName,
    ).toBe('P');
    expect(document.querySelector('.micro-code code')?.textContent).toBe(
      'py --version\nPython 3.14.4',
    );
  });

  it('keeps the code of a Mikroøkt question exact, indentation and symbols included', async () => {
    const user = renderPage({ eligible: ['variabler'] });

    await user.click(screen.getByRole('button', { name: /^Følg variablene/ }));
    await next(user);
    const code = variabler.cards[1]!;

    expect(code.kind).toBe('select');
    expect(document.querySelector('.micro-code code')?.textContent).toBe(
      (code as Extract<MicroCard, { kind: 'select' }>).code,
    );
    expect(document.querySelector('.micro-card__prompt strong')).toBeNull();
  });

  it('reads no markup but code marks, and keeps code characters literal', () => {
    const card: MicroCard = {
      bridge: 'Neste: prøv selv.',
      definitions: [
        { term: '*Ord*', text: '<b>ikke HTML</b> og **ikke fet**.' },
      ],
      example: { code: 'tall = 2 * 3\n    tekst = "**"', note: 'Note.' },
      id: 'format',
      idea: 'Idé med `kode` og «sitat».',
      kind: 'learn',
      role: 'explain',
      source: { lessonUnitIds: ['U'], moduleId: 'm', skillIds: ['SK-VAR-01'] },
      title: 'Format',
    };

    render(
      <MemoryRouter>
        <SessionRunner
          onExit={() => {}}
          session={{
            cards: [card],
            id: 'format',
            minutes: 1,
            summary: 's',
            title: 't',
          }}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('*Ord*:').tagName).toBe('STRONG');
    expect(
      screen.getByText('<b>ikke HTML</b> og **ikke fet**.', { exact: false }),
    ).toBeInTheDocument();
    expect(document.querySelector('.micro b, .micro em')).toBeNull();
    // Code marks are the one thing read: the marked word is code, the rest prose.
    const idea = screen.getByText('kode', { selector: 'code' }).parentElement!;

    expect(idea.tagName).toBe('P');
    expect(idea).toHaveTextContent(/^Idé med kode og «sitat»\.$/);
    expect(document.querySelector('.micro-code code')?.textContent).toBe(
      'tall = 2 * 3\n    tekst = "**"',
    );
  });
});

describe('a programme without a bank', () => {
  it('shows a notice and a way back, and none of another programme’s cards', () => {
    render(
      <MemoryRouter initialEntries={['/rpg/micro']}>
        <Page availability={{ status: 'none' }} />
      </MemoryRouter>,
    );

    expect(title()).toHaveTextContent('Nothing to practise here');
    expect(
      screen.getByRole('link', { name: 'Back to the Campaign' }),
    ).toHaveAttribute('href', '/rpg');
    expect(screen.queryByText(/Følg variablene/)).toBeNull();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});

describe('one physical activation, one progression', () => {
  // The test clock is frozen at the instant of a press: the second tap of a
  // double tap arrives with no time between it and the first.
  const freezeAfterAWhile = (clock: Clock) => {
    clock.auto = false;
    clock.t += 1000;
  };

  it('shows the feedback after a double tap on Sjekk instead of skipping it', async () => {
    const clock: Clock = { auto: true, t: 0 };
    const user = renderPage({ clock });
    const order = await reach(user, variabler, 'variabler-trinn');

    await doTaps(user, rightTaps(order));
    freezeAfterAWhile(clock);
    await user.dblClick(button('Sjekk'));

    expect(title()).toHaveTextContent(order.title);
    expect(status()).toHaveTextContent('Riktig.');
    expect(button('Neste')).toBeInTheDocument();

    // A separate, deliberate press a moment later does go on.
    clock.t += 500;
    await user.click(button('Neste'));
    expect(title()).toHaveTextContent(variabler.cards[3]!.title);
  });

  it('does not skip the Learn card that follows when Neste is tapped twice after an answer', async () => {
    const clock: Clock = { auto: true, t: 0 };
    const user = renderPage({ clock });
    const match = await reach(user, typer, 'typer-koble');

    await solve(user, match);
    freezeAfterAWhile(clock);
    await user.click(button('Neste'));
    // The second tap lands on the Learn card's own Neste.
    await user.click(button('Neste'));

    expect(title()).toHaveTextContent('input() gir alltid tekst');
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      'Kort 4 av 6',
    );

    clock.t += 500;
    await user.click(button('Neste'));
    expect(title()).toHaveTextContent('Hva skrives ut?');
  });

  it('does not skip the first Learn card when a session is started with a double tap', async () => {
    const clock: Clock = { auto: true, t: 0 };
    const user = renderPage({ clock });

    freezeAfterAWhile(clock);
    await user.click(button(/^Følg variablene/));
    // The second tap lands where the new card's own Neste is.
    await user.click(button('Neste'));

    expect(title()).toHaveTextContent('En variabel husker en verdi');
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      'Kort 1 av 6',
    );

    clock.t += 500;
    await user.click(button('Neste'));
    expect(title()).toHaveTextContent('Hva skrives ut?');
  });

  it('moves exactly one card when a Learn card’s Neste is tapped twice', async () => {
    const clock: Clock = { auto: true, t: 0 };
    const user = renderPage({ clock });
    await start(user, variabler);

    freezeAfterAWhile(clock);
    await user.dblClick(button('Neste'));

    expect(title()).toHaveTextContent('Hva skrives ut?');
    expect(button('Neste')).toHaveAttribute('aria-disabled', 'true');
  });

  it('does not leave the finished screen when Fullfør is tapped twice', async () => {
    const clock: Clock = { auto: true, t: 0 };
    const user = renderPage({ clock });
    const last = await reach(user, tenk, 'git-commit-bygg');

    await solve(user, last);
    freezeAfterAWhile(clock);
    await user.click(button('Fullfør'));
    expect(title()).toHaveTextContent('Økten er ferdig');
    // The second tap lands where "Til startsiden" now is.
    await user.click(screen.getByRole('link', { name: 'Til startsiden' }));

    expect(title()).toHaveTextContent('Økten er ferdig');
    expect(screen.getByTestId('location')).toHaveTextContent('/rpg/micro');

    clock.t += 500;
    await user.click(screen.getByRole('link', { name: 'Til startsiden' }));
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/rpg$/);
  });

  it('does not start a session when the finished screen’s button is tapped twice', async () => {
    const clock: Clock = { auto: true, t: 0 };
    const user = renderPage({ clock });
    const last = await reach(user, tenk, 'git-commit-bygg');

    await solve(user, last);
    await next(user);
    freezeAfterAWhile(clock);
    await user.click(button('Velg en annen økt'));
    await user.click(button(/^Følg variablene/));

    expect(title()).toHaveTextContent('Velg en mikroøkt');

    clock.t += 500;
    await user.click(button(/^Følg variablene/));
    expect(title()).toHaveTextContent('En variabel husker en verdi');
  });

  it('holds when Enter is pressed twice on the keyboard, and works again after a pause', async () => {
    const clock: Clock = { auto: true, t: 0 };
    const user = renderPage({ clock });
    const order = await reach(user, variabler, 'variabler-trinn');

    await doTaps(user, rightTaps(order));
    button('Sjekk').focus();
    freezeAfterAWhile(clock);
    await user.keyboard('{Enter}{Enter}');

    expect(title()).toHaveTextContent(order.title);
    expect(status()).toHaveTextContent('Riktig.');

    clock.t += 500;
    await user.keyboard('{Enter}');
    expect(title()).toHaveTextContent(variabler.cards[3]!.title);
  });

  it('does not use up the activation on a press that cannot act yet', async () => {
    const clock: Clock = { auto: true, t: 0 };
    const user = renderPage({ clock });
    const order = await reach(user, variabler, 'variabler-trinn');

    freezeAfterAWhile(clock);
    // Nothing is placed, so Sjekk is not ready: this press does nothing...
    await user.click(button('Sjekk'));
    expect(status()).toHaveTextContent('Trykk i rekkefølge.');
    // ...and does not count as the activation of the press that follows.
    await doTaps(user, rightTaps(order));
    await user.click(button('Sjekk'));
    expect(status()).toHaveTextContent('Riktig.');
  });

  it('never holds up taps on answers, tokens or pairs', async () => {
    const clock: Clock = { auto: true, t: 0 };
    const user = renderPage({ clock });
    const match = await reach(user, variabler, 'variabler-spor');

    freezeAfterAWhile(clock);
    // Eight taps with no time between them: every one counts.
    await doTaps(user, rightTaps(match));
    expect(status()).toHaveTextContent('Riktig.');
  });
});

describe('the picker: «Forbered deg» and «Repeter»', () => {
  it('names the two groups for what they are for, with the primer first', () => {
    renderPage({ eligible: ['variabler'], primer: 'forb-oppsett' });

    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);

    expect(headings).toEqual(['Forbered deg', 'Øv igjen']);
    expect(button(/^Python, editor og terminal/)).toBeInTheDocument();
    expect(button(/^Følg variablene/)).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(
      button(/^Python, editor og terminal/).compareDocumentPosition(
        button(/^Følg variablene/),
      ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('is useful for a fresh learner: a primer, and a plain line that Repeter opens later', () => {
    renderPage({ eligible: [], primer: 'forb-oppsett' });

    expect(title()).toHaveTextContent('Velg en mikroøkt');
    expect(button(/^Python, editor og terminal/)).toBeInTheDocument();
    expect(
      screen.getByText('Flere øvelser kommer når du går videre i programmet.'),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.queryByText(/Ingen mikroøkter/)).toBeNull();
    // The "more open later" line is for a learner who already has some.
    expect(screen.queryByText(/Flere åpnes/)).toBeNull();
  });

  it('shows no «Forbered deg» group when there is no primer in range', () => {
    renderPage();

    expect(screen.queryByRole('heading', { name: 'Forbered deg' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Øv igjen' })).toBeVisible();
  });

  it('does not offer a primer the availability did not name', () => {
    renderPage({ eligible: ['variabler'], primer: null });

    expect(screen.queryByText(/Python, editor og terminal/)).toBeNull();
    expect(screen.queryByText(/Koden er bare ett steg/)).toBeNull();
  });

  it('runs a primer as a short two-card session that ends like any other', async () => {
    const user = renderPage({ eligible: [], primer: 'forb-print' });

    await user.click(button(/^Ditt første program/));
    expect(title()).toHaveTextContent('print() skriver ut tekst');
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      'Kort 1 av 2',
    );
    await user.click(button('Neste'));
    expect(title()).toHaveTextContent('Hva skrives ut?');
    await user.click(button(/^God dag$/));
    expect(status()).toHaveTextContent('Riktig.');
    await user.click(button('Fullfør'));
    expect(title()).toHaveTextContent('Økten er ferdig');
    expect(screen.queryByText(/Ingenting ble lagret/)).toBeNull();
  });
});

describe('reinforcement eligibility in the picker', () => {
  it('lists only the eligible sessions and says more will open', () => {
    renderPage({ eligible: ['variabler', 'feilmeldinger'] });

    expect(button(/^Følg variablene/)).toBeInTheDocument();
    expect(button(/^Les feilmeldingen/)).toBeInTheDocument();
    expect(screen.queryByText(/Tall eller tekst/)).toBeNull();
    expect(screen.queryByText(/Tenk først/)).toBeNull();
    // A locked session's summary teaches what the learner has not reached.
    expect(screen.queryByText(/hva input\(\) gir deg/)).toBeNull();
    expect(screen.queryByText(/Forventet svar, riktig rekkefølge/)).toBeNull();
    expect(
      screen.getByText(/Flere åpnes når du kommer lenger\./),
    ).toBeInTheDocument();
  });

  it('shows no note when every session is open', () => {
    renderPage();

    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(screen.queryByText(/Flere åpnes/)).toBeNull();
  });

  it('gives «Øv igjen» its own screen when the picker would need more than four rows, and loses nothing', async () => {
    const user = renderPage({ primer: 'forb-test' });

    // The primer and one row: how many sessions, and the first two titles.
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    const more = button(/^Velg blant 4 økter/);

    expect(more).toHaveTextContent(
      `${variabler.title} · ${typer.title} og 2 til`,
    );
    expect(more).not.toHaveTextContent(feil.title);
    expect(more).not.toHaveTextContent(tenk.title);
    await user.click(more);
    expect(title()).toHaveTextContent('Øv igjen');
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    for (const session of bank.sessions) {
      const startsWith = new RegExp(
        `^${session.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`,
      );

      expect(button(startsWith)).toHaveTextContent(session.summary);
    }
    await user.click(button(/^Følg variablene/));
    expect(title()).toHaveTextContent(variabler.cards[0]!.title);
  });

  it('beside a primer, keeps the «Øv igjen» row the same size however many sessions a bank holds', async () => {
    const large = syntheticBank(24);
    const user = renderPage({ bank: large, primer: 'forb-test' });

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    const more = button(/^Velg blant 24 økter/);
    const [first, second, third] = large.sessions;

    expect(more).toHaveTextContent(
      `${first!.title} · ${second!.title} og 22 til`,
    );
    expect(more).not.toHaveTextContent(third!.title);
    // Each title is its own element (it takes the content's language when
    // that differs from the shell's); the count is the shell's own words.
    expect(
      [...more.querySelectorAll('small > span > span')].map(
        (node) => node.textContent,
      ),
    ).toEqual([first!.title, second!.title]);
    await user.click(more);
    expect(title()).toHaveTextContent('Øv igjen');
    expect(
      screen
        .getAllByRole('button')
        .map((row) => row.querySelector('strong')?.textContent),
    ).toEqual(large.sessions.map((session) => session.title));
    await user.click(button(/^Syntetisk økt 24/));
    expect(title()).toHaveTextContent(large.sessions[23]!.cards[0]!.title);
  });

  it('without a primer, lists every open session on the picker, so one tap starts any of them', async () => {
    const large = syntheticBank(24);
    const user = renderPage({ bank: large });

    expect(title()).toHaveTextContent('Velg en mikroøkt');
    expect(screen.queryByText(/Velg blant/)).toBeNull();
    expect(
      screen
        .getAllByRole('listitem')
        .map((row) => row.querySelector('strong')?.textContent),
    ).toEqual(large.sessions.map((session) => session.title));
    await user.click(button(/^Syntetisk økt 24/));
    expect(title()).toHaveTextContent(large.sessions[23]!.cards[0]!.title);
  });

  it('keeps every row on the picker while four rows are enough', () => {
    renderPage({
      eligible: ['variabler', 'typer-og-input', 'feilmeldinger'],
      primer: 'forb-test',
    });

    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(screen.queryByText(/Velg blant/)).toBeNull();
  });

  it('opens an eligible session and cannot reach a locked one', async () => {
    const user = renderPage({ eligible: ['feilmeldinger'] });

    await user.click(button(/^Les feilmeldingen/));
    expect(title()).toHaveTextContent('Les feilmeldingen nedenfra');
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      'Kort 1 av 6',
    );
  });

  it('says so, with a way back, when nothing at all is open', () => {
    renderPage({ eligible: [] });

    expect(title()).toHaveTextContent('Ingen mikroøkter akkurat nå');
    expect(
      screen.getByRole('link', { name: 'Til startsiden' }),
    ).toHaveAttribute('href', '/rpg');
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    expect(screen.queryByText(/Følg variablene/)).toBeNull();
  });

  it('fails closed while loading and when the progress cannot be read', () => {
    for (const availability of [
      { status: 'loading' },
      { status: 'failed' },
    ] as const) {
      cleanup();
      render(
        <MemoryRouter initialEntries={['/rpg/micro']}>
          <Page availability={availability} />
        </MemoryRouter>,
      );

      expect(screen.queryByText(/Følg variablene/)).toBeNull();
      expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    }
    expect(title()).toHaveTextContent('Mikroøkter er ikke tilgjengelige');
  });
});
