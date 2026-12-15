# Feature availability and programme boundaries (PP-R01–R07)

Baseline: master be3432f47e17a5de723f8551549699b3dad92199. The feature
disparity predates the latest deployment. The previous tests explicitly
required the CS50x links and track to be absent.

## Inventory and product contract

- Shared discovery: Pathways, Teknologioppslag, Utviklerblikk and Mikroøkt.
- Shared track: Utviklerblikk retains its original content and remains
  voluntary, stateless and accessible without enrolment or Campaign progress.
- Programme-specific learning: Campaign, quest recommendations, course map,
  study guides, lesson content, progress, curriculum-related XP and earned
  awards. The respective curriculum and assessment rules remain intact.
- Programme-specific Mikroøkt: native primer and reached-topic repetition
  only. Programvareutvikling retains its existing bank. CS50x practises
  selected topics of Weeks 0–3: Scratch, C, Arrays and Algorithms (four
  primers, six repetition sessions, 26 unique cards). No week is covered in
  full, and Weeks 4 onwards are not represented. Empty, failed and absent-bank
  states are explicit, not reasons to remove discovery.
- Shared interface and learner controls: profile, Activity, settings, theme,
  focus and session surfaces; programme-specific study records stay scoped.
- Conditional services: Guild and account/cloud backup or sync depend on
  account, connectivity and configuration. They are not curriculum privileges.
- Git Pathways has its own explicit scope; its dedicated pilot composition
  remains isolated. No automatic enrolment or active-programme switch added.

## Persistence investigation

The active programme is the existing app metadata pointer. Database
initialization preserves a valid enrolled programme, rather than selecting
CS50x on every load. AppStateProvider resolves the stored scope. Backup
restore and account snapshot reconciliation validate the registered and
enrolled active programme, and may intentionally restore its value.
An origin/browser-profile change or explicit reset can expose different
local data. No evidence of a spontaneous active-pointer defect was found
in this source review. No persistence writer, schema, backup format,
provider flag, account policy or learner identity is changed by this work.

## Regression and release contract

Home discovery must show all four learning surfaces for both primary
programmes. Direct shared-track navigation must work without changing
learner records. Programme 2 progress must not unlock CS50x practice.
Native CS50x preparation and reached-topic repetition must use only its
own catalogue. Existing Programvareutvikling session behaviour and
no-write checks remain in place. Missing, empty and failed reads must
remain distinguishable; an invalid direct session cannot bypass gating.

The app integration and Playwright suites contain the updated expectations.
Existing programme-switch, backup and account snapshot tests remain part
of the release gate. This audit is a source-level review, not evidence of
test success, live account reconciliation or verified browser rendering.
Production acceptance requires an exact-candidate green hosted gate,
promotion of the canonical merged commit and a same-origin smoke check
using a test profile rather than resetting an existing learner.

## Recovery checkpoint — hosted validation

The `8b5ea43` pilot passed; full release run 46513165797 failed formatting
and an incorrect single-card fit assertion on the scrollable topic overview.
The new candidate uses the existing reachability oracle on the overview and
checks a real shared activity. It also exercises native CS50x preparation in
the browser and treats unavailable Campaign positions as failed reads.
PR #124 was independently certified and merged; this candidate incorporates
that documentation-only change. Certification of this combined candidate is
required before merge. No production deployment has been requested.

The programme-definition tests now explicitly require native CS50x citations,
shared track identity for the two primary programmes, and absence of that
track in the isolated Git pathway scope. This replaces a stale assertion
that CS50x must ship no microlearning bank.

### Recovery checkpoint — locked formatter and focused tests

- PR #124 merged at `21d46ce`; #125 incorporates that canonical base.
- Full release run 46517911838 identified two remaining formatting files.
- Temporary diagnostic PR #126 (run 46518542023) emitted the exact locked
  Prettier diff and ran 139 focused tests: 137 passed, two failed because
  the test waited for the navigation's Campaign link rather than the
  asynchronous Home discovery link. The tests now await the actual link.
- Programme-definition and track suites passed in that diagnostic run;
  production certification still requires the full release gate on the
  corrected revision. Temporary diagnostics are excluded from #125.
- PR #81 (licence) and #94 (settings/HUD draft) were closed as superseded
  by merged #80 and #102 respectively, without deleting branch history.
- Production remains on `be3432f` until consolidated certification.

### Recovery checkpoint — aggregate Home read

Full run 46519213853 on b59fdb7 passed all three browser shards and the
Pathways pilot run 46519213862. The unit stage failed the A7 aggregate
Home access contract: activating native CS50x practice caused a second
educational database transaction. Home now receives the Campaign position
projected from its existing aggregate, and the availability selector uses
that position instead of re-reading the database. Direct microlearning
routes still read fresh scoped state. No transaction budget or release
control was relaxed. Existing failure-path tests inject an availability
failure rather than requiring a duplicate read. Production was confirmed
READY at master 21d46ce (README-only merge) before this correction.
