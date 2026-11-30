# ProgressPal

ProgressPal is a browser-based study companion for people learning programming. It helps learners work through course material, keep track of their progress and build regular study habits.

## The problem

Learning programming involves many separate tasks, resources and exercises. It can be hard to see what to work on next, remember what has already been covered or maintain a useful study routine.

## Who it is for

People learning programming, particularly those studying independently or alongside formal education. The app is meant to support learning, not replace practice, teachers or the official course material.

## What works today

- Study programmes for CS50x and Programvareutvikling, with a Git & GitHub learning pathway.
- Lessons, exercises, study sessions, progress records, XP and achievements.
- A character-led RPG interface and a secondary Classic interface using the same records.
- Local browser storage, backup and recovery, and offline use after preparation.
- Optional account features, remote backups and private Guild sharing. Automatic synchronization is available in the account-first build.

See [current state](docs/CURRENT_STATE.md) for release and candidate status. Features in the source tree are not necessarily enabled in a deployed build.

## How it works

The frontend uses React and TypeScript with Vite. Learning records are stored in IndexedDB through Dexie. The app reads saved records to calculate progress and show the next learning tasks. The optional account features use Nhost, with separate contracts for synchronization, backups and Guild data. In the account-first build, conflicting changes require an explicit choice rather than an automatic merge.

## My contribution

I developed the concept, define the learning flows and requirements, and shape the interface and progression system. I use the project alongside my own programming studies to explore how learning material can be made more approachable and progress easier to understand.

## Development approach

The project involves substantial AI-assisted development. I direct the implementation, review behaviour, prioritise corrections and work on the content and user experience. Existing libraries handle the application framework, local database and validation. I am developing my understanding of these components through my studies and practical work.

## Testing

The repository uses Vitest and Playwright alongside TypeScript, build, bundle-size and dependency checks. The documentation reconciliation in [PR #123](https://github.com/ruishinor/ProgressPal/pull/123) passed the hosted copy-only release gate and Pathways pilot validation. That gate does not rerun the full browser matrix. The [current state](docs/CURRENT_STATE.md) records earlier application checks and release-specific limitations; a passing documentation gate is not a new application certification.

## Limitations

- A browser can lose local records when its storage is cleared or evicted. Unsynchronized changes can also be lost; keep recovery exports.
- Connected features depend on the build and configured provider. See [privacy](PRIVACY.md) for what leaves the device.
- The app is not a course submission or certification system, an AI tutor or a media streaming service. Long-term educational outcomes have not been established.
- ProgressPal is independent of Harvard, CS50, edX and OpenCourseWare.

## What I learned

The project gives me a practical way to study how a frontend, a local database and application state fit together. I am particularly interested in how versioned records, explicit progress changes and recovery flows can prevent confusion or accidental loss, and how the interface can support learning without making the reward system the goal.

## Explore

- [Current state](docs/CURRENT_STATE.md), [local demo walkthrough](docs/DEMO.md), [account synchronization](docs/account-sync.md) and [privacy](PRIVACY.md).
- [Source repository](https://github.com/ruishinor/ProgressPal). The hosted app has an access-request arrangement in my portfolio; use [Holf.Services](https://holf.services/en/projects/progresspal/) to request access.
- Local setup and validation instructions follow below.

## Release and source-package status

The immutable engine proof is tagged `v1.3.0-local-first-proof`, and the completed RPG product work is preserved at `freeze/rpg-product-completion-2026-09-16`. Both are historical records.

Internal engineering history, release reviews, implementation notes, and repository automation are retained in the repository for traceability but are not part of the distributable source archive. Source-release archives must be created from the exact final commit with `git archive`, which applies the tracked `export-ignore` boundary. Do not create release archives by zipping a working directory.

## Technical reference — architecture

ProgressPal uses a local-first frontend architecture.

Main technologies:

- Vite
- React
- TypeScript
- React Router
- Dexie / IndexedDB
- Nhost (optional account, backup, synchronization and Guild services)
- Zod
- CSS tokens
- Vitest
- Playwright

IndexedDB is the working store for learning records. In the account-first
build, authenticated synchronization reconciles the local copy with the
account's latest remote revision. Conflicting edits require the learner to
choose which copy to keep. Manual backups and private Guild data use separate
service contracts.

See [account synchronization](docs/account-sync.md) for the rollout and
technical details, and [privacy](PRIVACY.md) for what leaves the device.

## Local data warning

Browser data can be lost if the user clears site data, changes browser profile,
uses aggressive cleanup tools, or if the browser removes storage under pressure.
Unsynchronized changes can also be lost. Export backups regularly if you want
to keep a recovery copy outside the browser.

## CS50 / Harvard / edX disclaimer

ProgressPal is an independent study companion. It is not affiliated with, endorsed by, sponsored by, or maintained by Harvard University, CS50, edX, or OpenCourseWare.

CS50x and related course materials are created and maintained by their respective owners. ProgressPal may link to official course resources. Learner records are stored and transferred as described in [privacy](PRIVACY.md).

## Development

Use Node 24 LTS and npm 11. Install the exact locked dependencies:

```bash
npm ci
```

Run the development server:

```bash
npm run dev
```

Run the expected validation gate:

```bash
npm run lint
npm run format:check
npm run typecheck
npm run build
npm run test
npm run test:e2e
npm run check:circular
npm run check:bundle
npm run audit
```

`npm run validate` aliases the separate `verify:release` certification gate, which requires a clean tree and review evidence bound to the exact candidate (see [`docs/ci.md`](docs/ci.md)). Use the ordinary commands above for development validation; do not manufacture release evidence to run certification.

## Scope discipline

Preserve the shared local-first engine and direct secondary Classic routes. Use concern-scoped commits. Do not add future mechanics, dependencies, schemas, or per-fix handoff documents. Product behavior changes require an accepted scope; merge and deployment are explicit owner-controlled decisions.

## License

See `LICENSE` or `LICENSE.md`.
