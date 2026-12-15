import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '@/app/App';
import { router } from '@/app/router/router';
import {
  ACTION_GUARD_MS,
  ActionGuardContext,
  createActionGuard,
} from '@/features/microlearning/components/actionGuard';
import { loadRpgCampaignPosition, loadRpgHubSummary } from '@/features/rpg';
import {
  defaultLearnerProfileValues,
  enrolAndSwitchActiveProgramme,
  initializeDatabase,
  saveLearnerProfile,
} from '@/lib/db';
import { closeSharedDatabase, getSharedDatabase } from '@/lib/db/database';
import type { ProgrammeScope } from '@/lib/domain';
import { getProgrammeRegistry } from '@/programmes';
import { cs50Microlearning } from '@/programmes/cs50x-2026/microlearning';
import { programvareutviklingDefinition } from '@/programmes/programvareutvikling';
import { bundledCourseSeed } from '@/seed';

import { p2Index } from '../programmes/p2Content';
import {
  firstRequired,
  progressRows,
  type Reach,
} from '../support/campaignPosition';
import {
  needsCheck,
  rightTaps,
  wrongTaps,
  type Tap,
} from '../support/microlearningPlans';

/**
 * The real route inside the real app. The active programme decides whether
 * microlearning exists; the Campaign's own progress (the same records behind
 * Home's "N of 35 required tasks complete") decides what is open, so a
 * direct visit to `/rpg/micro` never previews what the Campaign has not
 * reached; another programme's cards never show up under CS50x; and reading
 * the position and running whole sessions, right or wrong, leave every
 * learner store exactly as it was. The invariants are tested against
 * snapshots of the database, not assumed from the absence of a save call.
 */

const registry = getProgrammeRegistry();
const bank = programvareutviklingDefinition.content.microlearning!;
const [variabler] = bank.sessions;
const programmeId = 'programvareutvikling';
const order = firstRequired(p2Index, 99);

// Only the real guard's clock is controlled; React, routing and IndexedDB
// keep real scheduling. Each render gets a fresh guard, as in microTrackRoute.
let guardTime = 0;
const advanceGuardWindow = () => {
  guardTime += ACTION_GUARD_MS;
};

async function renderAppAtRoute(route: string, state?: unknown) {
  window.history.pushState({}, '', route);
  await router.navigate(route, { state });

  return render(
    <ActionGuardContext.Provider value={createActionGuard(() => guardTime)}>
      <App />
    </ActionGuardContext.Provider>,
  );
}

// The one Campaign read the route makes can be made to fail, and the answer
// can be made empty (no primer, no Repeter: no real Programme 2 position is
// that, since reached topics always repeat); everything else is the real
// module.
const injected = vi.hoisted(() => ({
  failRead: false,
  failAvailability: false,
  nothingOpen: false,
}));

vi.mock('@/lib/domain', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/domain')>();

  return {
    ...actual,
    listReinforcementSessions: (
      ...args: Parameters<typeof actual.listReinforcementSessions>
    ) => {
      if (injected.failAvailability) {
        throw new Error('availability could not be derived');
      }
      return injected.nothingOpen
        ? []
        : actual.listReinforcementSessions(...args);
    },
    selectPrimer: (...args: Parameters<typeof actual.selectPrimer>) =>
      injected.nothingOpen ? undefined : actual.selectPrimer(...args),
  };
});

vi.mock('@/lib/db', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/db')>();

  return {
    ...actual,
    getCourseMapReadData: (
      ...args: Parameters<typeof actual.getCourseMapReadData>
    ) =>
      injected.failRead
        ? Promise.reject(new Error('the Campaign could not be read'))
        : actual.getCourseMapReadData(...args),
  };
});

// Only the network is replaced: packaged content is read from `public/` by
// the same provider, with the same hash checks, as in the browser.
function servePackagedContent() {
  vi.stubGlobal('fetch', async (input: string | URL | Request) => {
    const url = new URL(
      typeof input === 'string' || input instanceof URL ? input : input.url,
    );

    return new Response(
      readFileSync(join(process.cwd(), 'public', url.pathname), 'utf8'),
    );
  });
}

beforeEach(() => {
  guardTime = 0;
  injected.failRead = false;
  injected.failAvailability = false;
  injected.nothingOpen = false;
  servePackagedContent();
  closeSharedDatabase();
  getSharedDatabase({
    programmeId: registry.defaultProgrammeId,
    authorizedCatalogues: registry.definitions.map((definition) => ({
      courseId: definition.catalogue.courseId,
      programmeId: definition.programmeId,
    })),
  });
});

afterEach(() => {
  guardTime = 0;
  vi.unstubAllGlobals();
});

async function onboard() {
  await initializeDatabase({ seed: bundledCourseSeed });
  await saveLearnerProfile(
    {
      ...defaultLearnerProfileValues,
      targetStudyDays: [...defaultLearnerProfileValues.targetStudyDays],
    },
    { completeOnboarding: true },
  );
}

async function activateProgramme2() {
  await enrolAndSwitchActiveProgramme(programmeId, {
    seed: programvareutviklingDefinition.catalogue,
  });
}

/** Records the Campaign progress of a learner who has completed `count` required tasks. */
async function completeRequired(count: number, reach: Reach = {}) {
  await getSharedDatabase().progressEntries.bulkPut([
    ...progressRows(order.slice(0, count), 'completed'),
    ...progressRows([...(reach.started ?? [])], 'started'),
  ]);
}

function programme2Scope(): ProgrammeScope {
  const definition = programvareutviklingDefinition;

  return {
    catalogue: definition.catalogue,
    catalogueId: definition.catalogue.courseId,
    content: definition.content,
    policy: definition.policy,
    programmeId: definition.programmeId,
    title: definition.title,
  };
}

async function snapshotDatabase(): Promise<string> {
  const db = getSharedDatabase();
  const out: Record<string, unknown[]> = {};

  for (const table of [...db.tables].sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    out[table.name] = await table.toArray();
  }

  return JSON.stringify(out);
}

const picker = () => screen.findByRole('heading', { name: 'Velg en mikroøkt' });
const rows = () => screen.getAllByRole('listitem');
const repeatNote = 'Flere øvelser kommer når du går videre i programmet.';

describe('/rpg/micro and the active programme', () => {
  it('opens CS50x preparation with no Programme 2 cards', async () => {
    await onboard();
    await renderAppAtRoute('/rpg/micro');
    await picker();
    expect(
      screen.getByRole('button', { name: /^Sequence and loops/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Følg variablene')).toBeNull();
  });

  it('does not use Programme 2 progress to open CS50x repetition', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(24);
    await enrolAndSwitchActiveProgramme('cs50x', {
      seed: registry.getByProgrammeId('cs50x').catalogue,
    });
    const before = await snapshotDatabase();
    await renderAppAtRoute('/rpg/micro');
    await picker();
    expect(
      screen.getByRole('button', { name: /^Sequence and loops/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Følg variablene')).toBeNull();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(await snapshotDatabase()).toBe(before);
  });
});

describe('CS50x catalogue-based session availability', () => {
  it('completes a native primer without changing learner records', async () => {
    const user = userEvent.setup();
    await onboard();
    const before = await snapshotDatabase();
    await renderAppAtRoute('/rpg/micro');
    await user.click(
      await screen.findByRole('button', { name: /^Sequence and loops/ }),
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'A loop repeats its body',
    );
    advanceGuardWindow();
    await user.click(screen.getByRole('button', { name: 'Neste' }));
    await user.click(screen.getByRole('button', { name: '20 steps' }));
    advanceGuardWindow();
    await user.click(screen.getByRole('button', { name: 'Fullfør' }));
    expect(
      screen.getByRole('heading', { name: 'Økten er ferdig' }),
    ).toBeInTheDocument();
    expect(await snapshotDatabase()).toBe(before);
  });

  it('opens only reached repetition and leaves the database unchanged', async () => {
    await onboard();
    await getSharedDatabase().progressEntries.bulkPut(
      progressRows(['week-0-lecture'], 'completed'),
    );
    const before = await snapshotDatabase();
    await renderAppAtRoute('/rpg/micro');
    await picker();
    expect(
      screen.getByRole('button', { name: /^Sequence and loops/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^Variables in C/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Følg variablene')).toBeNull();
    expect(await snapshotDatabase()).toBe(before);
  });
});

describe('CS50x Weeks 2 and 3', () => {
  it('opens Arrays repetition at Week 2 and keeps Week 3 closed', async () => {
    await onboard();
    await getSharedDatabase().progressEntries.bulkPut(
      progressRows(
        ['week-0-lecture', 'week-1-lecture', 'week-2-lecture'],
        'completed',
      ),
    );
    const before = await snapshotDatabase();
    await renderAppAtRoute('/rpg/micro');
    await picker();
    expect(
      screen.getByRole('button', { name: /^Arrays and strings/ }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Binary search/ })).toBeNull();
    expect(await snapshotDatabase()).toBe(before);
  });

  it('prepares the learner for the Week 2 lecture they have started', async () => {
    const user = userEvent.setup();
    await onboard();
    await getSharedDatabase().progressEntries.bulkPut([
      ...progressRows(['week-0-lecture', 'week-1-lecture'], 'completed'),
      ...progressRows(['week-2-lecture'], 'started'),
    ]);
    await renderAppAtRoute('/rpg/micro');
    await picker();
    const [primer] = screen.getAllByRole('button', {
      name: /^Arrays and strings/,
    });
    await user.click(primer!);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'An array index starts at 0',
    );
    advanceGuardWindow();
    await user.click(screen.getByRole('button', { name: 'Neste' }));
    await user.click(screen.getByRole('button', { name: '6' }));
    advanceGuardWindow();
    await user.click(screen.getByRole('button', { name: 'Fullfør' }));
    // The primer ends with its own reminder, not its whole session's.
    const ownTakeaway = cs50Microlearning.primers!.find(
      (primer) => primer.id === 'cs50-prepare-arrays',
    )!.takeaway!;

    expect(
      screen.getByRole('heading', { name: 'Husk dette' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: 'Husk dette' }),
    ).toHaveTextContent(ownTakeaway);
  });

  it('opens every CS50x session once Week 3 is reached, in the «Øv igjen» library', async () => {
    const user = userEvent.setup();
    const titles = [
      'Sequence and loops',
      'Variables in C',
      'Arrays and strings',
      'Binary search',
      'Running time and Big O',
      'Selection sort and merge sort',
    ];
    await onboard();
    await getSharedDatabase().progressEntries.bulkPut(
      progressRows(
        [
          'week-0-lecture',
          'week-1-lecture',
          'week-2-lecture',
          'week-3-lecture',
        ],
        'completed',
      ),
    );
    await renderAppAtRoute('/rpg/micro');
    await picker();
    // More sessions than the picker has rows: one row names them all.
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    const library = screen.getByRole('button', {
      name: new RegExp(`^Velg blant ${titles.length} økter`),
    });

    for (const title of titles) {
      expect(library).toHaveTextContent(title);
    }
    await user.click(library);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Øv igjen',
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(titles.length);
    for (const title of titles) {
      expect(
        screen.getByRole('button', { name: new RegExp(`^${title}`) }),
      ).toBeInTheDocument();
    }
    expect(screen.queryByText('Følg variablene')).toBeNull();
    advanceGuardWindow();
    await user.click(
      screen.getByRole('button', { name: /^Selection sort and merge sort/ }),
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Selection sort picks the smallest',
    );
  });

  it('marks CS50x content as English, sets code apart and keeps the Norwegian chrome', async () => {
    const user = userEvent.setup();
    await onboard();
    await getSharedDatabase().progressEntries.bulkPut(
      progressRows(
        ['week-0-lecture', 'week-1-lecture', 'week-2-lecture'],
        'completed',
      ),
    );
    await renderAppAtRoute('/rpg/micro');
    await picker();
    expect(screen.getByRole('main')).toHaveAttribute('lang', 'nb');
    const row = screen.getByRole('button', { name: /^Arrays and strings/ });

    expect(within(row).getByText('Arrays and strings')).toHaveAttribute(
      'lang',
      'en',
    );
    await user.click(row);
    const heading = screen.getByRole('heading', { level: 1 });

    expect(heading).toHaveTextContent('An array index starts at 0');
    expect(heading).toHaveAttribute('lang', 'en');
    // Code in the prose is code, in the card's language; the marks are gone.
    const declaration = screen.getByText('int scores[3]', { selector: 'code' });

    expect(declaration.closest('[lang]')).toHaveAttribute('lang', 'en');
    expect(screen.queryByText(/`/)).toBeNull();
    // What the app says around the card stays Norwegian.
    expect(screen.getByText('Lær').closest('[lang]')).toHaveAttribute(
      'lang',
      'nb',
    );
    expect(
      screen.getByRole('button', { name: 'Neste' }).closest('[lang]'),
    ).toHaveAttribute('lang', 'nb');
  });
});

describe('the Campaign’s own position', () => {
  it('is what Home reports: the same current quest and the same count', async () => {
    await onboard();
    await activateProgramme2();
    const scope = programme2Scope();

    for (const count of [0, 2, 3, 13, 24]) {
      await getSharedDatabase().progressEntries.clear();
      await completeRequired(count);
      const position = await loadRpgCampaignPosition(scope);
      const hub = await loadRpgHubSummary(scope);
      const required = position.quests.filter((quest) => quest.required);

      expect(position.state, `${count} complete`).toBe('ready');
      expect(
        required.filter((quest) => quest.complete),
        `${count} complete`,
      ).toHaveLength(hub.courseProgress.completedRequiredItemCount);
      expect(required, `${count} complete`).toHaveLength(
        hub.courseProgress.requiredItemCount,
      );
      expect(position.currentQuestId, `${count} complete`).toBe(
        hub.recommendation.quest?.id ?? null,
      );
    }
  });

  it('prefers a started mission as the current quest, as Home does', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(2, { started: ['s1-m01-o05'] });
    const scope = programme2Scope();
    const position = await loadRpgCampaignPosition(scope);
    const hub = await loadRpgHubSummary(scope);

    expect(position.currentQuestId).toBe('s1-m01-o05');
    expect(hub.recommendation.quest?.id).toBe('s1-m01-o05');
    expect(
      position.quests.find((quest) => quest.id === 's1-m01-o05'),
    ).toMatchObject({ complete: false, reached: true });
  });

  it('says nothing is available when the Campaign cannot be summarized', async () => {
    await onboard();
    await activateProgramme2();
    await getSharedDatabase().courseItems.clear();

    const position = await loadRpgCampaignPosition(programme2Scope());

    expect(position.state).toBe('unavailable');
    expect(position.currentQuestId).toBeNull();
  });
});

describe('what the picker offers, through the real route', () => {
  it('gives a fresh Programme 2 learner a primer to begin with and no Repeter yet, on a direct visit', async () => {
    await onboard();
    await activateProgramme2();
    await renderAppAtRoute('/rpg/micro');

    await picker();
    expect(
      screen.getByRole('heading', { name: 'Forbered deg' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^Python, editor og terminal/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Øv igjen' }),
    ).toBeInTheDocument();
    expect(screen.getByText(repeatNote)).toBeInTheDocument();
    expect(rows()).toHaveLength(1);
    expect(screen.queryByText('Følg variablene')).toBeNull();
    expect(screen.queryByText(/Ingen mikroøkter/)).toBeNull();
  });

  it('does not let a direct link reach a later session', async () => {
    await onboard();
    await activateProgramme2();
    await renderAppAtRoute(
      '/rpg/micro?session=tenk-forst&primer=forb-test#forb-test',
    );

    await picker();
    expect(rows()).toHaveLength(1);
    expect(screen.queryByText(/Forventet svar først/)).toBeNull();
    expect(screen.queryByText(/Tenk først, så kode/)).toBeNull();
  });

  it('offers a primer at 3 of 35 required quests but no Repeter', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(3);
    await renderAppAtRoute('/rpg/micro');

    await picker();
    expect(
      screen.getByRole('button', { name: /^Koden er bare ett steg/ }),
    ).toBeInTheDocument();
    expect(rows()).toHaveLength(1);
    expect(screen.getByText(repeatNote)).toBeInTheDocument();
    // Nothing from further ahead.
    expect(screen.queryByText(/Slik leser du en feilmelding/)).toBeNull();
    expect(screen.queryByText(/Lagre en versjon med Git/)).toBeNull();
    expect(screen.queryByText(/Følg variablene/)).toBeNull();
  });

  it('moves the primer along with the Campaign, one step at a time', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(6);
    await renderAppAtRoute('/rpg/micro');

    await picker();
    expect(
      screen.getByRole('button', { name: /^Lagre en versjon med Git/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Python, editor og terminal/)).toBeNull();
    expect(screen.queryByText(/En variabel husker en verdi/)).toBeNull();
  });

  it('opens Repeter for each reached topic, beside the next primer', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(13);
    await renderAppAtRoute('/rpg/micro');

    await picker();
    expect(
      screen.getByRole('button', { name: /^Tall og tekst er ulike typer/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^Følg variablene/ }),
    ).toBeInTheDocument();
    // Module 1's reached topics repeat too, with only those topics.
    expect(
      screen.getByRole('button', {
        name: /^Les feilmeldingen\s?4 kort · ca\. 4 min\. Les feilen nedenfra og finn linjen\.$/,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^Tenk først, så kode\s?3 kort/ }),
    ).toBeInTheDocument();
    expect(rows()).toHaveLength(4);
    // Unreached: neither the types-and-input session nor any later summary.
    expect(screen.queryByText(/Tall eller tekst\?/)).toBeNull();
    expect(screen.queryByText(/Forventet svar/)).toBeNull();
    expect(screen.queryByText(/tekst og tall blandes/)).toBeNull();
    expect(
      screen.getByText(/Flere åpnes når du kommer lenger\./),
    ).toBeInTheDocument();
  });

  it('opens a reached Module 1 topic in the Build phase, which the old rule held shut', async () => {
    const user = userEvent.setup();

    await onboard();
    await activateProgramme2();
    await completeRequired(8);
    await renderAppAtRoute('/rpg/micro');

    await picker();
    expect(screen.queryByRole('heading', { name: 'Forbered deg' })).toBeNull();
    expect(rows()).toHaveLength(2);
    await user.click(
      screen.getByRole('button', { name: /^Les feilmeldingen/ }),
    );
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      'Kort 1 av 4',
    );
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Les feilmeldingen nedenfra',
      }),
    ).toBeInTheDocument();
  });

  it('offers all Repeter sessions after M01/M02 are reached', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(24);
    await renderAppAtRoute('/rpg/micro');

    await picker();
    expect(rows()).toHaveLength(4);
    expect(screen.queryByRole('heading', { name: 'Forbered deg' })).toBeNull();
    expect(screen.queryByText(/Flere åpnes/)).toBeNull();
  });

  it('is discriminating: more Campaign progress changes what is offered', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(3);
    const first = await renderAppAtRoute('/rpg/micro');

    await picker();
    expect(rows()).toHaveLength(1);
    first.unmount();

    await completeRequired(13);
    await renderAppAtRoute('/rpg/micro');
    await picker();
    expect(rows()).toHaveLength(4);
  });

  it('reads without writing: no store changes by opening the picker', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(13);
    const before = await snapshotDatabase();

    await renderAppAtRoute('/rpg/micro');
    await picker();

    expect(await snapshotDatabase()).toBe(before);
  });
});

describe('the way in from Home', () => {
  it('gives a Programme 2 learner a secondary entry to the same route, after the Campaign’s own call to action', async () => {
    const user = userEvent.setup();

    await onboard();
    await activateProgramme2();
    await renderAppAtRoute('/rpg');

    const entry = await screen.findByRole('link', { name: 'Mikroøkt' });
    const links = screen.getAllByRole('link');

    expect(entry).toHaveAttribute('href', '/rpg/micro');
    expect(
      links.findIndex((link) =>
        link.getAttribute('href')?.includes('/rpg/resource/'),
      ),
    ).toBeGreaterThanOrEqual(0);
    expect(
      links.findIndex((link) =>
        link.getAttribute('href')?.includes('/rpg/resource/'),
      ),
    ).toBeLessThan(links.indexOf(entry));
    await user.click(entry);
    await picker();
    expect(
      screen.getByRole('button', { name: /^Python, editor og terminal/ }),
    ).toBeInTheDocument();
  });

  it('offers CS50x discovery', async () => {
    await onboard();
    await renderAppAtRoute('/rpg');

    const entry = await screen.findByRole('link', { name: 'Mikroøkt' });
    expect(entry).toHaveAttribute('href', '/rpg/micro');
  });

  it('keeps discovery visible without leaking Programme 2 work', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(8);
    await enrolAndSwitchActiveProgramme('cs50x', {
      seed: registry.getByProgrammeId('cs50x').catalogue,
    });
    await renderAppAtRoute('/rpg');

    const entry = await screen.findByRole('link', { name: 'Mikroøkt' });
    expect(entry).toHaveAttribute('href', '/rpg/micro');
  });
});

describe('Home discovery and session availability stay distinct', () => {
  const homeEntry = () => screen.queryByRole('link', { name: 'Mikroøkt' });
  const campaignAction = () =>
    screen
      .getAllByRole('link')
      .find((link) => link.getAttribute('href')?.includes('/rpg/resource/'));

  async function expectMicroHelpOpens() {
    const help = await screen.findByRole('button', { name: 'Om Mikroøkt' });
    expect(help).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(help);
    expect(help).toHaveAttribute('aria-expanded', 'true');
    expect(
      document.getElementById(help.getAttribute('aria-controls')!),
    ).toBeVisible();
  }

  async function homeAt(complete: number) {
    await onboard();
    await activateProgramme2();
    await completeRequired(complete);

    return renderAppAtRoute('/rpg');
  }

  it.each([0, 3, 13])(
    'offers an active entry with accurate help when %i required tasks are complete',
    async (complete) => {
      await homeAt(complete);

      const entry = await screen.findByRole('link', { name: 'Mikroøkt' });

      expect(entry).toHaveAttribute('href', '/rpg/micro');
      // What it offers now sits behind its own (i), next to the link.
      await expectMicroHelpOpens();
      // The Campaign's own action stays first and stays the primary one.
      expect(campaignAction()).toBeDefined();
      expect(
        screen.getAllByRole('link').indexOf(campaignAction() as HTMLElement),
      ).toBeLessThan(screen.getAllByRole('link').indexOf(entry));
    },
  );

  it('offers the repetition entry after M01/M02 are reached', async () => {
    await homeAt(24);

    await expectMicroHelpOpens();
    expect(homeEntry()).toHaveAttribute('href', '/rpg/micro');
  });

  it.each([
    [7, 's1-m01-o08'],
    [10, 's1-m01-ret'],
  ])(
    'offers repetition of reached topics, and no primer, in the Build phase after %i complete (%s)',
    async (complete, current) => {
      await homeAt(complete);

      const entry = await screen.findByRole('link', { name: 'Mikroøkt' });

      expect(entry).toHaveAttribute('href', '/rpg/micro');
      await expectMicroHelpOpens();
      // The Campaign is still the one thing to do, and comes first.
      expect(campaignAction()).toHaveAttribute(
        'href',
        expect.stringContaining(current),
      );
      expect(
        screen.getAllByRole('link').indexOf(campaignAction() as HTMLElement),
      ).toBeLessThan(screen.getAllByRole('link').indexOf(entry));
    },
  );

  it('keeps discovery visible when nothing is open', async () => {
    injected.nothingOpen = true;
    await homeAt(7);
    const entry = await screen.findByRole('link', { name: 'Mikroøkt' });
    expect(entry).toHaveAttribute('href', '/rpg/micro');
    await expectMicroHelpOpens();
    expect(await screen.findByText(/Ingen mikroøkt akkurat nå/)).toBeVisible();
    await userEvent.click(entry);
    expect(
      await screen.findByText('Ingen mikroøkter akkurat nå'),
    ).toBeInTheDocument();
  });

  it('keeps discovery visible when the availability cannot be read', async () => {
    await onboard();
    await activateProgramme2();
    injected.failAvailability = true;
    await renderAppAtRoute('/rpg');
    expect(
      await screen.findByRole('link', { name: 'Mikroøkt' }),
    ).toHaveAttribute('href', '/rpg/micro');
    expect(campaignAction()).toBeDefined();
    await expectMicroHelpOpens();
    expect(
      await screen.findByText(/Vi kunne ikke lese tilgjengelige mikroøkter/),
    ).toBeVisible();
  });

  it('reads and writes nothing of its own: opening Home changes no store', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(8);
    const before = await snapshotDatabase();

    await renderAppAtRoute('/rpg');
    await screen.findByRole('link', { name: 'Mikroøkt' });

    expect(await snapshotDatabase()).toBe(before);
  });
});

describe('a whole session against the real database', () => {
  async function run(title: RegExp, wrongFirst: boolean, complete: number) {
    const user = userEvent.setup();

    await onboard();
    await activateProgramme2();
    await completeRequired(complete);
    const before = await snapshotDatabase();

    expect(before).toContain('learner_profile');
    expect(before).toContain('progress_entries');

    await renderAppAtRoute('/rpg/micro');
    await user.click(await screen.findByRole('button', { name: title }));
    // The immersive session: no primary navigation, no RPG shell.
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.queryByTestId('rpg-shell')).toBeNull();

    const tap = async (taps: Tap[]) => {
      for (const entry of taps) {
        const scope =
          entry.group === undefined
            ? screen
            : within(screen.getByRole('group', { name: entry.group }));

        await user.click(
          scope.getAllByRole('button', { name: entry.name })[0]!,
        );
      }
    };
    const act = async (name: string | RegExp) => {
      advanceGuardWindow();
      await user.click(screen.getByRole('button', { name }));
    };

    // Whichever session is running: read its cards off the bank.
    const session = [...bank.sessions, ...(bank.primers ?? [])].find((entry) =>
      title.test(entry.title),
    )!;

    for (const card of session.cards) {
      if (card.kind !== 'learn') {
        if (wrongFirst) {
          await tap(wrongTaps(card, 0));
          if (needsCheck(card)) {
            await act('Sjekk');
          }
          await act('Prøv igjen');
        }
        await tap(rightTaps(card));
        if (needsCheck(card)) {
          await act('Sjekk');
        }
      }
      await act(/^(Neste|Fullfør)$/);
    }

    expect(
      screen.getByRole('heading', { name: 'Økten er ferdig' }),
    ).toBeInTheDocument();

    return { after: await snapshotDatabase(), before };
  }

  it('changes no Campaign or learner store when a primer is completed correctly', async () => {
    const { after, before } = await run(
      /^Python, editor og terminal/,
      false,
      0,
    );

    expect(after).toBe(before);
  }, 60_000);

  it('changes no store when a primer is missed first', async () => {
    const { after, before } = await run(/^Koden er bare ett steg/, true, 3);

    expect(after).toBe(before);
  }, 60_000);

  it('changes no store when every Repeter card is answered correctly', async () => {
    const { after, before } = await run(
      new RegExp(`^${variabler!.title}`),
      false,
      13,
    );

    expect(after).toBe(before);
  }, 60_000);

  it('changes no store when every Repeter card is missed once first', async () => {
    const { after, before } = await run(
      new RegExp(`^${variabler!.title}`),
      true,
      13,
    );

    expect(after).toBe(before);
  }, 60_000);

  it('would notice a write: the snapshot differs after one real save', async () => {
    await onboard();
    await activateProgramme2();
    const before = await snapshotDatabase();

    await saveLearnerProfile(
      {
        ...defaultLearnerProfileValues,
        displayName: 'Noen andre',
        targetStudyDays: [...defaultLearnerProfileValues.targetStudyDays],
      },
      { completeOnboarding: true },
    );

    expect(await snapshotDatabase()).not.toBe(before);
  });

  it('would notice a Campaign write: completing a task moves the snapshot', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(3);
    const before = await snapshotDatabase();

    await completeRequired(4);

    expect(await snapshotDatabase()).not.toBe(before);
  });
});

describe('the browser’s Back and Forward in Mikroøkt', () => {
  const back = () => act(async () => void (await router.navigate(-1)));
  const forward = () => act(async () => void (await router.navigate(1)));
  const heading = () => screen.getByRole('heading', { level: 1 });
  const [learnCard, firstCheck, thirdCard] = variabler!.cards;

  it('rejects immediate and 399-ms successor activations, then accepts at 400 ms', async () => {
    const user = userEvent.setup();

    await onboard();
    await activateProgramme2();
    await completeRequired(13);
    await renderAppAtRoute('/rpg/micro');
    await user.click(
      await screen.findByRole('button', { name: /^Følg variablene/ }),
    );
    expect(heading()).toHaveTextContent(learnCard!.title);

    await user.click(screen.getByRole('button', { name: 'Neste' }));
    expect(heading()).toHaveTextContent(learnCard!.title);
    guardTime = 399;
    await user.click(screen.getByRole('button', { name: 'Neste' }));
    expect(heading()).toHaveTextContent(learnCard!.title);
    guardTime = 400;
    await user.click(screen.getByRole('button', { name: 'Neste' }));
    expect(heading()).toHaveTextContent(firstCheck!.title);
  });

  it('move between cards and the picker, and Lukk goes Home', async () => {
    const user = userEvent.setup();

    await onboard();
    await activateProgramme2();
    await completeRequired(13);
    await renderAppAtRoute('/rpg/micro');
    await picker();
    await user.click(screen.getByRole('button', { name: /^Følg variablene/ }));
    expect(heading()).toHaveTextContent(learnCard!.title);
    expect(router.state.location.search).toBe('?okt=variabler&kort=1');
    advanceGuardWindow();
    await user.click(screen.getByRole('button', { name: 'Neste' }));
    expect(heading()).toHaveTextContent(firstCheck!.title);

    await back();
    expect(heading()).toHaveTextContent(learnCard!.title);
    await back();
    expect(heading()).toHaveTextContent('Velg en mikroøkt');
    await forward();
    expect(heading()).toHaveTextContent(learnCard!.title);
    await forward();
    expect(heading()).toHaveTextContent(firstCheck!.title);
    // A card reached again starts unanswered: nothing was kept.
    expect(screen.getByRole('status')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Neste' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );

    await user.click(screen.getByRole('link', { name: 'Lukk mikroøkten' }));
    expect(router.state.location.pathname).toBe('/rpg');
  });

  it('starts a typed later card at the first card, and keeps a card reached here on reload', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(13);
    const first = await renderAppAtRoute('/rpg/micro?okt=variabler&kort=3');
    expect(
      await screen.findByRole('heading', { level: 1, name: learnCard!.title }),
    ).toBeInTheDocument();
    expect(router.state.location.search).toBe('?okt=variabler&kort=1');
    first.unmount();

    await renderAppAtRoute('/rpg/micro?okt=variabler&kort=3', {
      microSession: true,
    });
    expect(
      await screen.findByRole('heading', { level: 1, name: thirdCard!.title }),
    ).toBeInTheDocument();
  });

  it('never opens what the picker would not list: an unreached session, an unknown one, or unreached topics', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(13);

    for (const search of ['?okt=typer-og-input&kort=1', '?okt=finnes-ikke']) {
      const mounted = await renderAppAtRoute(`/rpg/micro${search}`);
      await picker();
      expect(router.state.location.search).toBe('');
      expect(screen.queryByText(/Tall eller tekst\?/)).toBeNull();
      mounted.unmount();
    }

    // A session with only some topics reached opens with those topics only.
    await renderAppAtRoute('/rpg/micro?okt=tenk-forst&kort=1');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Sett stegene fra problem til løsning i rekkefølge',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      'Kort 1 av 3',
    );
    expect(screen.queryByText(/forventet svar/i)).toBeNull();
  });

  it('gives a full «Øv igjen» its own screen in the history, and only while it needs one', async () => {
    const user = userEvent.setup();

    await onboard();
    await activateProgramme2();
    await completeRequired(17);
    const first = await renderAppAtRoute('/rpg/micro');
    await picker();
    // The next primer and one row for the four «Øv igjen» sessions.
    expect(rows()).toHaveLength(2);
    await user.click(
      screen.getByRole('button', { name: /^Velg blant 4 økter/ }),
    );
    expect(heading()).toHaveTextContent('Øv igjen');
    expect(router.state.location.search).toBe('?liste=ov-igjen');
    expect(rows()).toHaveLength(4);
    advanceGuardWindow();
    await user.click(screen.getByRole('button', { name: /^Følg variablene/ }));
    expect(heading()).toHaveTextContent(learnCard!.title);

    await back();
    expect(heading()).toHaveTextContent('Øv igjen');
    await back();
    expect(heading()).toHaveTextContent('Velg en mikroøkt');

    // With four rows enough, the list has no screen of its own.
    first.unmount();
    await getSharedDatabase().progressEntries.clear();
    await completeRequired(13);
    await renderAppAtRoute('/rpg/micro?liste=ov-igjen');
    await picker();
    expect(router.state.location.search).toBe('');
    expect(rows()).toHaveLength(4);
  });

  it('fails closed on an address when the progress cannot be read, or under another programme', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(24);
    injected.failRead = true;
    const failingRoute = await renderAppAtRoute(
      '/rpg/micro?okt=variabler&kort=1',
    );
    expect(
      await screen.findByRole('heading', {
        name: 'Mikroøkter er ikke tilgjengelige',
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText(learnCard!.title)).toBeNull();
    failingRoute.unmount();

    injected.failRead = false;
    await enrolAndSwitchActiveProgramme('cs50x', {
      seed: registry.getByProgrammeId('cs50x').catalogue,
    });
    await renderAppAtRoute('/rpg/micro?okt=variabler&kort=1');
    expect(await picker()).toBeInTheDocument();
    expect(screen.queryByText(learnCard!.title)).toBeNull();
  });
});

describe('when the Campaign cannot be read', () => {
  it('fails closed: nothing is offered, however much work is recorded', async () => {
    await onboard();
    await activateProgramme2();
    await completeRequired(24);
    injected.failRead = true;
    await renderAppAtRoute('/rpg/micro');

    expect(
      await screen.findByRole('heading', {
        name: 'Mikroøkter er ikke tilgjengelige',
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Følg variablene')).toBeNull();
    expect(screen.queryByText('Forbered deg')).toBeNull();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });
});
