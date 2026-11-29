# ProgressPal

ProgressPal is a browser-based study companion for people learning programming.
It helps learners work through course material, keep track of their progress,
and build regular study habits.

The app includes CS50x and Programvareutvikling, with a Git & GitHub learning
pathway. The RPG interface is the default study experience. The Classic
interface uses the same saved progress, study sessions, XP, and achievements.

See [current state](docs/CURRENT_STATE.md) for the latest release, candidate
work, and known limitations. Features in the source tree are not necessarily
enabled in a deployed build.

## Current product position

- Study records are stored in the browser.
- The default build supports studying without a cloud account.
- Optional account features include manual remote backups and private Guild
  sharing. Automatic synchronization is available in the account-first build.
- ProgressPal is independent of Harvard, CS50, edX, and OpenCourseWare. It is
  not a course submission or certification system, an AI tutor, or a media
  streaming service.

## Release and source-package status

The immutable engine proof is tagged `v1.3.0-local-first-proof`, and the completed RPG product work is preserved at `freeze/rpg-product-completion-2026-09-16`. Both are historical records.

Internal engineering history, release reviews, implementation notes, and repository automation are retained in the repository for traceability but are not part of the distributable source archive. Source-release archives must be created from the exact final commit with `git archive`, which applies the tracked `export-ignore` boundary. Do not create release archives by zipping a working directory.

## Architecture summary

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
