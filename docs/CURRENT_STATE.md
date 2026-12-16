# ProgressPal current state

**CS50x Mikroøkt Weeks 2–3 — PR candidate, revised 2026-12-16.** Branch
`charlie/eloquent-bell-88ot2y` from master `0e8ab4c`. Original practice for
selected topics of Week 2 and Week 3, not full coverage of either week:
Arrays (size in a declaration versus an index elsewhere, out-of-bounds
access as undefined behaviour, loop bounds, `strlen` counting bytes before
the NUL), Binary search (which half, and how a search for a missing value
ends), Running time (Big O as an upper bound, what doubling n does, four
common bounds) and Sorting (one selection sort pass, one merge step).
Every Learn card is followed by practice, wrong choices explain themselves,
and every new session ends with a takeaway; a primer cut from a session has
its own, and the bank validator rejects a primer that reuses a reminder of
cards it does not have. CS50x now has six «Øv igjen» sessions, four primers
and 26 unique cards. Week 0–1 card IDs and answer IDs are unchanged; the
Week 1 card `cs50-c-condition-check` has a shorter title so it fits.

Without a primer the picker lists every open session, so one tap starts
any of them (CS50x after Week 3). Beside a primer it keeps four rows and its
no-scroll contract: when more sessions are open, «Øv igjen» is one row of
fixed size (the count, the first two titles, how many more) that opens a
library screen of its own. A list of more than four rows may scroll and is
held to the larger-text contract instead (one scroll context, nothing
clipped or covered, every row reachable in order by keyboard, at 320 px and
with 200 % text); the E2E spec also holds the stylesheet to 24 rows. The
domain validator no longer caps a bank at four sessions. Card prose marks code with
backticks, rendered as `<code>`; the validator requires them to pair in
prose and rejects them in titles, labels and tokens. CS50x card content
carries `lang="en"`; the Mikroøkt shell now declares `lang="nb"` itself,
because the document root is English.

The CS50x bank is now packaged content, like lesson content: authored in
`microlearning.ts`, written by `scripts/microlearning-content.mjs` as a
hash-named asset under `content/microlearning/`, listed for offline use, and
checked against its SHA-256 when read; an unreadable or changed asset opens
nothing. The availability answer carries the bank it was worked out from.
Budgets, measured on this build: JavaScript gzip 499,453 B of 505,000 B
(was 503,788 B; the service worker counts as JavaScript); packaged
curriculum 284,729 B of 285,000 B (was 279,272 B); CSS gzip 22,840 B; the
Python runtime unchanged. No ceiling moves. More CS50x practice now needs an
owner decision on the curriculum budget, not on the JavaScript budget.

On an online navigation the service worker now caches the new build's listed
content before it stores that build's shell, as install already did. If an
asset fails, the previous complete build stays the offline build until a
later online visit completes the update. A two-build browser check found the
old order: with the production build complete and only the new bank request
failing, cold and warm offline opened the candidate's shell without its bank.
With the corrected worker active, an interrupted update keeps the previous
build whole offline. Installs still run the production worker during their
first update to this candidate, so that one update can still open offline
with Mikroøkt unavailable, until the next online visit.

Validated locally with the substituted Chromium build: unit and integration
suites for the changed areas, and `e2e/microlearning.spec.ts` (every CS50x
card in every retry state at 360 × 560 with axe in both themes, the library
checks). The same candidate clears three high advisories: overrides
`cross-spawn` 7.1.0 → 7.1.2 and `minimatch` 11.0.1 → 11.0.13, and `ws`
8.22.0 → 8.23.2 under Pyodide (supersedes Dependabot #128). The hosted gate
on the corrected head failed only its audit, on a moderate `semver` advisory
published since the previous run (GHSA-rfgr-cjwv-66j6), which fails master
too; `semver` 6.3.1 → 6.3.2 and 7.8.4 → 7.8.6 within the existing ranges of
`@babel/core` and `typescript-estree` (dev tooling only) clear it. Merge to
master is a production release and needs an explicit owner instruction.

**PP-R01–R07 — feature consistency candidate, 2026-11-30.** Shared
Utviklerblikk discovery and programme-specific Mikroøkt are separated.
CS50x gains a Week 0–1 starter bank; remaining weeks are not covered by
that bank. See [feature availability audit](feature-availability.md).
Candidate validation and production promotion require the release gate.

**Consolidated teaching upgrade — release candidate, 2026-11-28.**
Combines Git & GitHub Pathways (#119), Campaign M01 (#117), Campaign M02
(#116) and Utviklerblikk (#115). The three previously green candidates are
not separately promoted. M01's latest correction restores the actual
wrong-choice feedback assertion. The shared lesson surface selects the
module-specific visual data and presentation layer; the offline manifest
contains both new presentation assets and the updated Git content assets.
Original Campaign curriculum files, exercise IDs, evaluator inputs, answer
keys, positions and stored progress are preserved. Utviklerblikk retains
its 194 card identities and answer identifiers. The combined build measures 494,862 B JS and 278,894 B curriculum gzip.
The two hard ceilings are recalibrated to 505,000 B and 285,000 B,
respectively, following the owner-directed assessment of the teaching
upgrade. All other limits and asset classifications remain unchanged.

The external frozen producer graph and full editorial passes for M01 and
Utviklerblikk remain incomplete; this candidate delivers the scoped teaching
improvements, not a regenerated external curriculum or a completed full-area
audit. The combined tree must pass the native hosted release gate, including
both size budgets and browser regressions, before one production release.
No production deployment has been made from this candidate.

**Guild Commons — live status, 2026-11-16.** S1 is active in production: PR
#108 (activation) merged at 11:14 UTC and its master check passed. The S2
weekly-focus upgrade (`guild-focus-v1.sql`) is installed on `progresspal-g0`
(owner-confirmed; no post-install inventory is recorded in this repository).
Observed live, from owner screenshots of the production administrator view:
Commons opens, and the weekly focus can be set, saved and cleared. Not
observed live: the ordinary member's view and the failure paths (refused
save, membership change, provider unavailable); those are covered only by
the simulated-provider browser journey and component tests. Follow-up UX
refinement on `claude/guild-commons-ux`: one reading width for the Guild card,
the shared `form-details` disclosure, an accented focus block, a status line
that takes no space when empty, and fewer empty-state lines. No API, SQL or
authorization change.

**Guild Commons S1 activation — merged as PR #108, 2026-11-16.** Removes the
`VITE_PROGRESSPAL_GUILD_COMMONS` build flag so Guild Commons ships in the
default, certified build, and runs its browser journey in the default
Playwright project. Commons text fields cap at the server's code-point limits.
D6 cleanup job: first run `succeeded | DELETE 0` (2026-11-16 03:45 UTC). At
merge time the S2 focus SQL was not installed; it has since been installed
(entry above).

**Guild Commons S2 weekly focus — source, 2026-11-16.** One optional
administrator-set line for the current Oslo week inside Guild Commons (same
off-by-default flag, no new navigation, no XP, votes or tracking).
`infra/nhost/social/guild-focus-v1.sql` is a guarded, additive upgrade of the
installed `guild_commons_v1`; it was not installed when this source merged
(since installed: entry above), and Hasura metadata is unchanged. The response adds `focus` beside the unchanged `group`, so S1 and
S2 clients each work with either provider version. Live install follows S1
frontend activation.

**Guild Commons S1 — installed live, 2026-11-16 (owner-run).** On
`progresspal-g0` (PostgreSQL 18.6): the pre-install inventory matched the
repository, `guild-commons-v1.sql` and its Hasura metadata are installed and
verified (105-row inventory, consistent metadata, `user` permission only, live
contract check PASS with rollback, GraphQL `user`/`anonymous` as expected),
and the D6 cleanup job is registered (job 2, 03:45 UTC). Not yet: the job's
first run, a real-account read, and the frontend activation PR (flag still
off). Tools and record: `infra/nhost/social/README.md`.

**Guild Commons S1-A activation readiness — PR candidate, 2026-11-15.**
Source only; nothing is installed and the flag stays off. Adds the D6 cleanup
job (`infra/nhost/social/guild-commons-cleanup.sql`: one repeat-safe daily
pg_cron job that deletes notes past `expires_at`, within 24 hours), a
real-PostgreSQL probe (disposable PostgreSQL 16.15 with pg_cron 1.6: lock
serialization, final-slot race, two-device post, cleanup registration,
execution and isolation from other jobs) and a flag-on browser journey in its
own opt-in Playwright project (`VITE_PROGRESSPAL_GUILD_COMMONS=true`). The
delivery plan records D1–D6 as accepted and the owner-run install checklist.
Provider status: owner verified pg_cron 1.6 live; the Commons SQL itself is
not installed or live-verified.

**Guild member list without ranking — merged as PR #104, 2026-11-15.** Owner
decision D5 (Guild Commons plan): the Guild card's "Ukas rangering" becomes
"Medlemmer", in the server's stable join order with no rank numbers. Each
member's deliberately shared day count stays; nothing new is uploaded and no
inactivity is inferred. The shared weekly goal is unchanged.

**Guild Commons S1 — merged as PR #103, 2026-11-15.** Replaces paused draft PR
#95 (run #199: unchecked Markdown formatting; run #200: runner contention since
fixed by PR #97) with one commit on current master plus review fixes. An
optional, off-by-default Guild board (`VITE_PROGRESSPAL_GUILD_COMMONS`): Guild
motto and About, at most three private seven-day notes (one per member), author
edit/withdraw/resolve, administrator removal and a confirmed administrator
handover that `social_week` also honours. The Nhost SQL and metadata
(`infra/nhost/social/guild-commons-*`) are **not installed**; activation is a
separate owner step with a checklist. No Guild XP, presence, notifications or
learning-data upload. Fixes over #95: limits count code points as PostgreSQL
does (an emoji nickname no longer blanks the board), notes show their Oslo
date, shared form controls, focus returns after a change, handover asks once
more. The reviewed plan with revised slices and the owner decisions blocking
later slices: [Guild Commons delivery plan](guild-commons-delivery-plan.md).

**Settings on one page, clearer choices and Hero HUD lines — PR candidate,
2026-11-15.** Replaces draft PR #94, which never reached its tests (three
hosted runs stopped at Prettier) and, measured on master `08216aa`, failed 14
unit tests and two browser journeys, added a second `aria-current="page"`
and lowered onboarding helper contrast to 4.49:1. On the owner's choice
(2026-11-15) Settings stays one page: a jump bar (General, Profile &
preferences, Data & backups, Send feedback) moves within it, so no control is
hidden. Sections are named regions with an eyebrow label and a coloured top
edge on their boxes; related boxes share a row on wide screens (Interface,
Programme, Feedback; Export and Import; durability and Reset). Profile choices
show a selected state; avatars are 2 × 2 and study days 7 or 4 + 3. The Hero
HUD reads: name and Activity (icon and number; the name stays spoken), Guild,
Path, Level and XP; Class and Rank are the extended facts beside Guild and
Path on wide screens and in Details on phones. Titles and helper text use
balanced wrapping. No data, schema, route, dependency or release-control
change.

**Copy-only lane — merged as PR #101, 2026-11-15.** On the owner's instruction, a
merge that only edits learner-facing text, docs or review evidence skips the
browser stages: `Final candidate` installs, audits, re-proves the
classification, lints, typechecks, builds and runs the unit suite
(`docs/ci.md`). Per the owner, any user-facing language qualifies unless there
is a strong reason against. Three cases stay FULL: a test asserts the text;
the text is also used as a value; or it lives in hash-addressed lesson assets
or the persistence/protocol layers. The proof fails closed to FULL. This PR
runs FULL, because it changes release controls; the lane first applies to the
next copy-only change. Copy changes in it: the RPG stale-data banner says
"Saved data changed." (it also showed after the tab's own save), and "Gratis"
leaves two learner texts, since it implies something is paid elsewhere; the
Utviklerblikk content-freeze digest is re-pinned for that one word. The word
stays in one S1-M03 lesson, where it is the expected output of a learner's
program, not product copy.

**Saved-result waits — merged as PR #100, 2026-11-15.** Master run #212 failed
once in `task6-progress-check` at 1280 px: the scored result appeared 5.6 s
after "Sjekk svaret" on a loaded runner, after Playwright's default 5 s wait.
The trace (owner-supplied artifact) shows a complete answer, no console error,
and the correct "Riktig, +13 XP" result in the next frame. Assertions that wait
for a result saved and re-read through IndexedDB after a submit now wait up to
15 s, as other stored-state checks in the suite do. Passing checks still return
at once and assert the same content. During the tab's own post-save re-read
the RPG shell said "Saved data changed in another tab", untrue for a single
tab; the copy-only lane PR changes it to "Saved data changed.", like Classic's
revision wording.

**Feedback link — merged as PR #99, 2026-11-15.** Replaces the PR #93/#96
approach with the smallest version: a **Feedback** card in the shared Settings
surface (Classic and RPG) whose **Send feedback** link opens the learner's own
email app, addressed to the owner-chosen ruishinor@gmail.com, with the app
version prefilled. No backend, endpoint, secret, database, dialog or
shell/HUD change. `PRIVACY.md` describes it.

**Release gate in parallel stages — merged as PR #98, 2026-11-15.** Builds on
PR #97. On the owner's 2026-11-15 instruction (waiting is the bottleneck; more
Actions minutes are acceptable), `Final candidate` no longer runs the whole
gate serially. A Plan certification job selects FULL or ATTEST; for FULL a Unit
stage and three E2E shards run in parallel, and `Final candidate` verifies every
stage of the same attempt (commit, tree, payload, review, control fingerprint,
command profile, reports, byte-identical build) and writes the one
comprehensive manifest. The ATTEST contract moves to version 2 (38 commands and
the stage job set); evidence from earlier runs cannot be reused. Vercel still
requires only `Final candidate`. First hosted run #211: 14.75 minutes (unit
10.2, shards 9.8, 12.8 and 13.4 minutes, assembly 26 seconds), against 36.5
minutes for the single job in run #210.

**Release gate runtime budget — merged as PR #97, 2026-11-15.** Based on
`master` `747d80e`. Every hosted `Final candidate` from run #187 on failed,
including PR #95 and PR #96, partly on 30-second browser-test timeouts in code
those PRs did not touch. Measured cause: three Playwright workers on the
two-vCPU runner (run #209 printed the CPU count) slow each test by up to about
1.4 times. Two workers removed the timeouts but took about 31 instead of 24.7
minutes hosted, so the candidate keeps three workers with a 60-second
per-test budget. It also records no video (trace and screenshot on failure
remain), makes four capture-only or redundant review specs for closed epics
opt-in (`PROGRESSPAL_REVIEW_CAPTURE=true`), drops four browser walks that
repeat another spec's viewport, scale and path, runs the six RPG read-boundary
scale tests at 100 and 1,000 rows (Epic A AC-09 ratio and access pattern kept;
181.6 s → 16.5 s), splits the Classic dark axe sweep into two groups, and
scopes one offline Guild status locator that raced a loading status in run
#209. No assertion, retry policy or release control is weakened. Hosted
`Final candidate` and merge remain separate gates.

**Guild UX Consolidation — 2026-11-12.** `cx/guild-ux-consolidation` bygger
videre på den lokale v2-kandidaten `d32acb4` og GitHub `master` med PR #90
(`2c1201930b403e4c081de212ca59ae9ca9a2f067`). Guild har én medlemsliste
sortert etter ukas rangering, et felles ukemål og en oppdateringsknapp med
ikon. I RPG ligger frivillig deling i Min uke etter bekreftet medlemskap.
Classic beholder deling på Guild-siden. Refresh og deling bruker de
eksisterende medlemskaps- og kontokontraktene.

Før publisering må den eksisterende, autentiserte `social_week`-kontrakten
på `progresspal-g0` bekreftes med støtte for navneendring. Den forberedte
[Guild-oppgraderingen](../infra/nhost/social/README.md) følger v2-kandidaten.
FAQ i Innstillinger er utsatt.

**ProgressPal-korrigeringsordre v2 — sluttført lokal kandidat, 2026-11-12.**
`cx/progresspal-korrigeringsordre-v2` bygger på verifisert remote `master`
`2c1201930b403e4c081de212ca59ae9ca9a2f067`, som inkluderer PR #90.
Kandidaten beholder kontoflyten, synkroniseringsstatus og RPG-stilvalget.

- Full RPG Home viser Teknologioppslag på én tekstlinje ved 320 CSS px.
  Testen kontrollerer tekstens faktiske linjer og infoknappens plassering og
  trefflate, også i Glassmorphic.
- Guild viser medlemmer vertikalt, fremdrift mot felles mål og rangering med
  delte plasseringer. Fremdriftslinjen fylles ved oppnådd mål, og teksten
  viser faktisk total ved måloverskridelse.
- Hero HUD viser navnet fra en bekreftet, eksplisitt Guild-handling i det
  aktive RPG-skallet. Ved ukjent navn, utlogging, kontobytte eller offline
  vises Code Knights. Åpning av RPG og kontoinnstillinger gir ingen
  bakgrunnsoppslag mot Guild.

Lokalt besto 97 Vitest-caser, 6 buntbudsjett-caser og 16 unike nettlesercaser,
inkludert de to PR #90-flytene med synkronisering aktivert. Guild-testen besto
også i egen omkjøring etter justering av testen for forsinkede svar.
Produksjonsbygg og buntbudsjett besto både med standardinnstilling og med
synkronisering aktivert. Standardbygget målte 457 948 B JS gzip og 343 107 B
for største rå JS-fil mot takene på 500 000 og 550 000 B.

Den lokale [Guild-migreringen](../infra/nhost/social/README.md) besto SQL-proben
mot midlertidig PostgreSQL. Live Hasura/JWT og migrering gjenstår. Kandidaten
avventer hosted `Final candidate`. Vercel-aliaset pekte ved kontroll på
`61bcb593`. [Selvreview for sluttkandidaten](release-reviews/progresspal-korrigeringsordre-v2.json).

**ProgressPal-korrigeringsordre v2 — tidligere lokal kandidat, 2026-11-12.** Kandidatgrenen
`cx/progresspal-korrigeringsordre-v2` starter på verifisert `master`
`61bcb593b9194e6b1092e495d28465a2cf091a90` (PR #89). De eksisterende
P0–P2-implementeringene `b4ee587`, `1d876be` og `843d668` er integrert.
De opprinnelige grenene beholder sin historiske review- og testevidens.

- Guild bruker de eksisterende rutene og Nhost-medlemskapene. Administratoren
  endrer navnet fra tannhjulet i Guild-kortet. RPG viser bekreftet Guild-navn
  for innloggede brukere på nett og bruker Code Knights som standard.
  Guild, aktivitetsnivå, XP/Level og Path er synlige med Details lukket.
- Teknologioppslag og infoknappen ligger på samme rad ved smal visning og
  forstørring. Glassmorphic viser bakgrunnsfargene gjennom panelene og
  respekterer redusert transparens. Playful-farger følger KPI-ene når
  rekkefølgen endres.
- P0–P2 før korrigering målte 450 026 B JS gzip og 497 064 B største rå
  JS-fil. Korrigert bygg målte 450 670 og 497 241 B. Takene på 500 000 og
  550 000 B gir 10,9 % og 10,6 % arbeidsmargin, avrundet til 50 kB.
  `check:bundle` ga PASS for alle budsjettklasser. CSS målte 18 786 B gzip,
  pensum 265 864 B og Python-runtime 6 398 912 B.
- Lokal verifikasjon omfatter 274 målrettede Vitest-caser, 27 Node-caser
  for buntbudsjett og release-binding, 46 unike Chromium-caser inkludert
  to offline-caser, samt lint, format, typesjekk, sirkulærsjekk og bygg.
  Ekte 200 % Chromium-zoom ga 309 CSS px og besto for åtte kombinasjoner av
  stil og fargemodus. Laveste målte Glassmorphic-tekstkontrast var 7,15:1
  på Home og 5,73:1 på Guild-flaten.
- [Guild-migreringen](../infra/nhost/social/README.md) besto i en midlertidig
  lokal database med PostgreSQL/PGlite 0.5.16. Nettleserprøven bruker simulert
  transport. Live Nhost-migrering og validering av Hasura/JWT gjenstår i
  autorisert miljø.
- PR #90 var en åpen kladd ved denne kontrollen. Dens `Final candidate` besto på `5b2a35e`.
  Produksjonsaliaset pekte ved kontroll på Vercel-deploy
  `dpl_3mMF8fxccg85f1csJphvnUBSbsko` fra `61bcb593`.
  Selvreviewet for denne historiske kandidaten ligger i commit `ea8b2c5`.

**Kontobasert oppstart og automatisk synkronisering — kildekandidat
2026-11-12.** Arbeidet bygger på `61bcb593b9194e6b1092e495d28465a2cf091a90`
på en isolert gren. `VITE_PROGRESSPAL_ACCOUNT_SYNC=true` aktiverer
kontoflyten i en kontrollert bygging. Den additive
[Nhost-kontrakten](../infra/nhost/sync/README.md) er klargjort for
`progresspal-g0`. Providerinstallasjon, autentiseringspolicy og
verifisering mot den faktiske Hasura-instansen krever egen autorisasjon
før utrulling. [Synkroniseringsbeslutningen](account-sync.md) beskriver
datagrensen, konflikthåndteringen og lokal verifisering.

**PR #89 — editorial test cleanup and release review policy, 2026-11-12.**
Based on master at f72d67677000ed4379faf3def157341ed2e029cf. The owner
retired tests that freeze or police learner-facing copy on 2026-11-11.
Functional tests continue to check learning outcomes, persistence,
programme isolation, accessibility and release controls. The owner
authorized genuine implementer self-review on 2026-11-12. Record its actual
provenance in schema-v2 evidence bound to the final payload. The hosted
Final candidate check must pass on the exact PR candidate before merge.

**RPG-stiler, lokal kandidat 2026-11-12.** Standard, Vibrant Accent,
Glassmorphic Contrast og High-Contrast Playful kan velges i RPG Settings.
Stilen lagres som nettleserpreferanse utenfor backup. Fargemodus følger
fortsatt profilinnstillingen i både Classic og RPG.

**Team, lokal kandidat 2026-11-12.** RPG HUD lenker til den eksisterende
lagruten. Min uke, Team og Administrasjon har egne faner. Læringsuken
leses lokalt, og gruppesesjonen leser eller deler med Nhost ved en
uttrykkelig handling. Classic beholder ukevisningen på dashbordet.

**RPG Home, local candidate 2026-11-12.** Pathways, Teknologioppslag,
Mikroøkt and Utviklerblikk have distinct card and action colours in both
themes. Managed Chromium checked contrast, focus, 320 px reflow and 200%
root text. The existing C1 palette checks and bundle budget passed.

**Læringslaget, kildekandidat 2026-11-11.** Arbeidet startet ved PR #85
(`06983dcd2dc5f9f3f6673e36ebfc388c8d501904`) og inkluderer PR #86
(`5a40960ee01324a9b4b0490ed402fbed9c982c6d`). Personlig uke leser
lagrede økter, innsendte oppgaver og registrerte fullføringer på tvers
av studieprogrammer, med kalenderdager i Europe/Oslo. Frivillig lagdeling
bruker den valgfrie Nhost-kontoen, avgrenset til ukens datoer og medlemskap.
Databaseskjema v5, sikkerhetskopier, pensum og XP følger eksisterende
kontrakter. [Migreringen for Læringslaget](../infra/nhost/social/README.md)
krever egen, autorisert provider-validering før bruk i produksjon.

PR #87, kjøring #168, stoppet da dashbordtesten matchet både «Start» og
«Start eller loggfør en økt». Testen bruker nå eksakt lenkenavn og sjekker
fortsatt leksjonens adresse. Alle ti nettlesertester i dashbord- og
presentasjonsfilene besto lokalt, inkludert programbyttet i begge temaer.

**PR #85 — flettet til master, 2026-11-11.** Kandidaten inneholder
sju Programvareutvikling-moduler i innholdsversjon 5. De sju prestasjonsreglene
er kontrollert og bundet til versjon 5. Mestring viser bare en
repetisjonsmulighet når en egnet oppgave for ferdigheten finnes. Oppdraget
«Sammenlign og velg en vei» deler åtte øvinger i to etapper med fire i hver.
Regenereringen bevarer oppgaverekkefølgen, leseposisjonene og alle 346
oppgavehashene fra PR-kandidaten. PR-kontroll #160 besto. Master-commit
`06983dcd2dc5f9f3f6673e36ebfc388c8d501904` fikk to tidsavbrudd i den samme
Git Foundations-nettlesertesten i kjøring #161. Vercel bygget commiten,
og det offentlige domenet pekte fortsatt på forrige utgivelse ved kontroll.
Oppfølgingen deler testen ved overgangen fra navigasjon til besvarelse og
lagring, med samme tidsgrense.

**Q02-F-FEEDBACK — lokal kandidat, 2026-11-10.** Utgangspunkt er Q01 på
`master` (`a166c45fbf6c970562672a8e23fc54840d044d85`). Åtte oppgaver om
variabelverdier og forutsigelse av utskrift i S1-M02 L01/P01 har fått
konkrete forklaringer i den kanoniske `m02_a.js`. De åtte oppgavehashene
endres. Tidligere besvarelser beholdes som historikk etter eksisterende
regler for versjonsbundet evidens. Rekkefølge, estimater, ID-er og fasiter
er uendret. Resten av F-04 håndteres i egne batcher.

**Gjeldende verifisert utgangspunkt — 2026-11-06:** `master`
`90810c23e253f97a561d0937915eaa18ac8bb461` (PR #77/M07).
Applikasjonspakke `1.10.0`, lokal IndexedDB schema v5. Aktive
primærstudieprogrammer er CS50x og Programvareutvikling. Pathways gir
Git & GitHub Foundations som et tverrprogram-spor, M01–M07 med 47 leksjoner
og 113 oppgaver. Git-katalog `dataVersion: 7`, innholds-/evaluatorversjon 1.
Eksisterende Pathways bruker kanoniske `source.mjs`/`m02.mjs`–`m07.mjs`,
generatoren `scripts/git-github-content.mjs` og hashadresserte offline-assets.
Progress entries, leksjonsposisjoner og learner evidence lagres lokalt;
Pathways gir ikke XP eller automatisk verifisert praktisk kompetanse.

**F1–F8 konsolidering — lokal implementeringskandidat, ikke utgitt:**
Kandidaten korrigerer eldre RPG Home-kopi, samler støttefunksjonene under
«Lær og utforsk», gir Pathways en samlet, skrivebeskyttet fremdriftsvisning
med gjenopptakelse fra eksisterende registreringer/bokmerker, og organiserer
M01–M07 per modul. Reviderte pedagogiske tekster tydeliggjør PowerShell-
sikkerhetsinnpakning, Node.js/JavaScript i M07 og trygg gjenopptakelse.
Kanoniske øvelses-ID-er, evaluator-/content-versjon, dataversjon, database,
backup, XP-policy, eksisterende rutestier og releasekontroller beholdes.
Innhold genereres fra kanonisk kilde; endrede globale kilde- og asset-hasher
er forventet, mens oppgaveinnholdets hashes skal være stabile.

**Sertifiseringsgrense:** På dette stadiet er F1–F8 kun en lokal kandidat fra
kildearkivet, ikke en GitHub-commit, PR, hosted `Final candidate`, merge,
master-sertifisering eller Vercel-promotering. Native Windows PowerShell 5.1,
pinnet Node 24/npm 11, full TypeScript/Vitest/Playwright/build og
produksjonsalias er ikke verifisert for denne kandidaten. En senere
implementerings- og releaseoppføring må bruke faktiske SHA-er og egne
observasjoner; ingen historisk grønn gate gjelder automatisk for denne diffen.

**Q01-F-CORE — PASS local, 2026-11-10.** Utgangspunkt `2e6e37c30bb3b62de3269ecd15c56ff8d6ffb38d`.
Kanonisk pilot `a6bb3ce185abbe2350839f099152c611df4996d449a9f6149fa7e30d6a4a5fe1` (1 477 793 byte).
F-01, F-02, F-03 og F-06 er implementert i `m02_b.js` og `m02_c.js`.
Oppfølgingen delte L07-undervisningen i fire meningsfulle blokker. L07 har
igjen ti blokker, og `m02_missions.js` er identisk med utgangspunktet.
Alle 35 O06-posisjoner samsvarer med gammel rekkefølge og er innenfor
grensene. O06 har et regenerert estimat på 115 minutter, tidligere 110.
Fire syntetiske bokmerker fra gammel sekvens traff riktig rendret innhold
i begge fasene, fra det tidligere fjernede blokkområdet og videre.

Eksporten oppdaterer `catalogue.json`, `offline.json`,
`evaluator-vectors.json`, `source-ledger.json` og de tre hashadresserte
filene `index.946a1192b215f95b.json`,
`s1-m01.0f0b4dbb45000f71.json` og
`s1-m02.0413c350bfea9d4a.json`.
Eksportørens kildepinne og den eksisterende innholdstestens forventede
kildeidentitet er oppdatert. Kanoniske genererte pilotfiler og elevvisning
er synkronisert. M01-innhold og evaluatorvektorer er uendret utover felles
kildehash. Innholdsversjon 4 og evaluatorkontrakt 1 er uendret.

De fire oppgavene har samme ID, fasit, evaluering og obligatoriske
øvingsstatus. Ingen er modulsjekkporter. Gamle og nye bindinger
(SHA-256-prefiks) er `P05-E02` `404c6ffc` → `d8a6da4f`,
`P06-E01` `5f055be2` → `cd8482ec`, `P06-E04` `d39c4585` →
`b986d8da` og `P07-E01` `2e22bc32` → `b6789372`.
Den etablerte hashkontrakten beholder de gamle radene som lesbar historikk.
De teller ikke som aktuell øving eller mestring. En ny korrekt besvarelse
teller igjen. Syntetiske data med alle fire gamle bindinger viste uendret
manuell fullføring, modulsjekk og modulstatus. Beregning av nye økt- og
modulbonuser krever aktuelle svar på obligatoriske øvinger. Allerede
opptjente transaksjoner ble bevart, og nye korrekte forsøk ga ingen doble
oppgave- eller bonusutbetalinger. Ingen migrering var nødvendig.

Verifisert lokalt med 60 eksisterende tester og to målrettede
integrasjonsprober, sju Python-kontroller, kanonisk eksport- og
rendringskontroll, typesjekk, endret-fil lint og format, produksjonsbygg
og buntbudsjett. Den upubliserte kandidaten er klar for den eksisterende
releaseprosessen. Uavhengig gjennomgang, hosted sertifisering og
produksjonsverifisering gjenstår. Ingen nettleser-E2E ble kjørt.

## Historiske hendelser (ikke aktive oppdrag)

**2026-11-05 Pathways Git M03 — historisk kandidatstatus.**
M01/M02 were merged in PR #71/#72, with master f9a1a30c and curriculum
budget 157000 B gzip. M03 adds six local-branch/merge lessons and 13 exercises
using the existing exporter, course dataVersion 3, and existing test oracles.
Earlier module IDs, evaluator content version, XP, backup and DB schema remain.
Release status MUST be established separately for exact PR HEAD, master
Final candidate, Vercel deployment and alias. No automatic promotion assumed.

**2026-11-04 Pathways Foundations — pedagogisk konsolidering (lokal kandidat, ikke sertifisert).**
Utgangspunkt: verifisert master 2832d1c6645f243b8a31e7509adadf6f54e2ad28.
Endringen legger en lesbar orientering før leksjonsstart, med forklaring av Git,
GitHub, praktisk utviklingsnytte og et ærlig M01–M07-veikart. De fem eksisterende
M01-leksjonene beholder identitet, rekkefølge, blokkstruktur, kommandoøvelser og
samtlige sju øvingsoppgaver uendret; forklaringstekst og relevante elevmeldinger
revideres. Git/GitHub i Teknologioppslag og støttefunksjonene på RPG Home knyttes
til samme pedagogiske modell. Oversiktsruter skal ikke opprette påmelding eller
endre brukerdata. Eksisterende schema, XP, studieprogram og backupregler beholdes.
Filenes reelle lokale teststatus, uavhengig payload-review, PR/hosted sertifisering,
merge og deployment må rapporteres separat etter faktisk gjennomføring. Ingen
release-kontroll eller provider-oppsett endres av denne kandidaten.

**2026-11-04 Pathways — PR #69 certified and deployed; residual corrections.**
PR [#69](https://github.com/ruishinor/ProgressPal/pull/69) merged as
`f39ab862c0fc68c1306479c004021f8c52bc4acd`, directly verified as remote
`master` and the production source when this residual investigation began.
Comprehensive PR run
[`41817040865`](https://github.com/ruishinor/ProgressPal/actions/runs/41817040865)
passed all 21 command validators, 3,691 unit/integration tests and 330 browser
tests with no skipped or retried tests. Native master run
[`41821950295`](https://github.com/ruishinor/ProgressPal/actions/runs/41821950295)
passed using authenticated ATTEST reuse plus a fresh audit. Vercel deployment
`dpl_Fw7rwFsy8mnrAhrBNpUtRaXC3FiU` is READY with the public alias
`progress-pal-seven.vercel.app` assigned, directly rechecked on 2026-11-04.

The bounded residual investigation reproduced the two stderr diagnostics by
holding a completion refresh until synthetic test cleanup closed the shared
database. The route helper now waits for the successor control to be enabled
before a test can finish; no application lifecycle or migration-context behavior
changes. A separate regression proves that historical `started`/`blocked` rows
can retain `completedAt`, survive backup/restore, and incorrectly reuse that old
time. A new Pathways completion transition now records its own event time;
opening an already-completed row leaves it intact, reopening clears completion,
and the original first-start time and unrelated records remain preserved. No
historical rewrite, schema, XP, dependency, release-control or infrastructure
change is involved. These investigation and implementation facts are distinct
from the hosted certificate and deployment identity of any subsequent release.
Focused preflight passes: 29 Pathways/persistence/RPG-save Vitest cases, four
managed browser journeys across both programmes/shells, TypeScript, changed-file
lint/format, production build and bundle budgets. The three new lifecycle/stale
timestamp regression cases failed on the unchanged starting implementation and
pass after the correction. The final targeted run emitted no missing-context
diagnostic. No full local suite or release gate was run.

The following records are historical; their pending/local wording describes the
original development stage, not the current PR #69 release status.

**2026-11-04 Pathways correctness — historical implementation record.**
PR [#68](https://github.com/ruishinor/ProgressPal/pull/68) merged on 2026-11-03
as `737ccdf0ad14f80e27e1b36b3b085425ba78c73c`, freshly confirmed as remote
`master` on 2026-11-04. Its native master `Final candidate` run
[`41694959587`](https://github.com/ruishinor/ProgressPal/actions/runs/41694959587)
passed. Vercel production deployment `dpl_5DbZ4S6M35mstwCau4PGj6Gi174C` is
READY with the public alias `progress-pal-seven.vercel.app` assigned, directly
observed on 2026-11-04. The blocking production `Final candidate` deployment
check remains configured. Pathways is available from both study programmes in
Classic and RPG; Git learning state stays separate and awards no XP.

The isolated `cx/pathways-correctness-20261104` follow-up starts at that baseline.
It aligns manual lesson completion timestamps with the existing RPG semantics
and translates only the Pathways completion controls/status into Bokmål. Notes,
confidence, evidence, first-start time and record identity are preserved;
reopening clears the completion timestamp and completing again records a fresh
one. Assessment results remain distinct from the learner's manual marker.
Authored lessons/PowerShell, programme rules, schema, XP, dependencies, runtime,
service worker and release controls are unchanged. Focused preflight passes:
27 Vitest cases (Pathways lifecycle/preservation, Git persistence/backup and RPG
save outcomes), 17 managed Git/Pathways browser cases, TypeScript, changed-file
lint/format, production build and bundle budgets. Browser coverage includes both
programmes/shells, keyboard completion, reload/reopen/recompletion, assessment
preservation, read-only peers, narrow layouts and five axe scans. Independent
payload review and the existing hosted certification workflow remain required;
this follow-up is not yet claimed as certified or deployed. No full local
release suite was run.

The following development records describe their original historical stages.

**2026-11-03 Pathways cross-programme correction — historical local candidate.**
`cx/pathways-cross-programme-20261103` starts at verified remote master
`aab749443ecd2a0c378d93c65bbfff1fc0c7e9ed` (merged PR #67), in a new isolated
worktree. The owner supersedes the Git pilot's third onboarding choice:
Pathways is available from Classic Dashboard and RPG Home for both CS50x and
Programvareutvikling. The five-icon RPG navigation is unchanged. Stable routes
are `/pathways`, `/pathways/git-github`, `/pathways/git-github/:itemId` and their
`/rpg` counterparts. Each includes a return to the active programme's home.
The composition route resolves the existing Git scope explicitly; it never
replaces app state or switches the active programme. Catalogue sync and
`enrolInProgramme()` each use the coordinated mutation/refresh boundary.

Git remains registered for compatibility: all catalogue, subject, evidence,
bookmark, enrolment and progress identities remain unchanged. Legacy Git-active
learners retain their work and can explicitly choose either study programme in
Settings, where recovery guidance is shown. Onboarding and switch targets offer
only the two study programmes. Git local completion and assessments stay scoped
to Git, award no XP, and preserve existing programme rewards. No authored lesson,
asset, schema, dependency, version, service worker or release control changes.
Only implemented Git content is offered; future tracks are not available.

Focused evidence: 40 route/onboarding/content/architecture tests and 64
persistence/switching/XP/achievement tests pass (three backup cases overlap).
Backup cases cover both active study programmes and legacy Git-active state,
including preservation of already-earned rows for both study programmes.
TypeScript, changed-file lint/format, production build and bundle budgets pass.
All 24 managed browser cases pass: both programmes and shells, all five lessons
in light/dark at 320px/200% root text, five axe scans, keyboard/clipboard,
read-only peers, reload/switch persistence and cold offline initialization/save.
Independent payload review and hosted certification remain the next release
steps; this local record does not claim production promotion. No extra local full release gate is run.
Hosted PR #68 run `41688187226` stopped at one stale Settings composition
assertion that still offered Git as a study-programme switch target. Its expected
options now name only the other primary study programme and explicitly reject
Git; both shell cases and the remaining switching/restore assertions are retained.
The historical pilot notes below describe their original implementation stage.

**2026-11-03 Git & GitHub — authorized local beginner pilot.** Dedicated
cx/pathways-git-foundations-20261103 starts at clean local cdcceb5e83af3c5da652d28ad75bf34914533ca6.
One independent programme adds five complete Bokmål lessons from zero Git/terminal
experience through safe Windows PowerShell 5.1 setup, a first snapshot, selective
staging, commit inspection, safe unstaging and a changed-condition exercise.
Future curriculum is a labelled roadmap, not empty catalogue items. Existing
CS50x default, shared identity, programme boundaries, schema 5, version 1.10.0,
backup format and offline mechanisms remain. This programme awards no XP;
external self-reports are recorded without a correctness claim. Focused real-Git,
application, persistence, browser, accessibility and offline checks pass; internal
review passes under the owner's scoped-PASS policy. No novice observation or
independent release certification is claimed. All changes remain uncommitted
and unpublished. Identities, source fit, evidence, limits and local preview:
[Git pilot handoff](PATHWAYS_GIT_PILOT_HANDOFF.md).

**2026-11-02 combined local test-debt candidate.** The previously
validated Utviklerblikk browser wait reduction (4c9790a) is now
combined with the separately validated Mikroøkt test-local guard-clock
improvement. Production behavior and release controls are unchanged.
Combined hosted certification has not been run.

**2026-11-02 bounded test-debt inspection — local verification.** Isolated
`cx/test-debt-20261102-135538` starts at live `origin/master`
`5dce7507e674a8d9a8b7a88714d46ad15fe4b6ec`. Only the Utviklerblikk E2E
action helper changes: count elapsed monotonic time before waiting the remainder
of its existing 430 ms interval; retain the full first wait for an untracked
entry click. The production 400 ms guard, real scheduling, all scenarios and
assertions remain. One local traced phone case falls from 77.1 to 48.2 s,
with the same 2,637 assertions and 164 clicks; requested waits fall from 34.83
to 7.30 s. This is not a hosted benchmark. Eleven focused browser cases,
six guard unit cases, TypeScript and changed-file lint/format pass. Existing
native master run #94 independently confirms actual ATTEST execution, with the
three expensive steps skipped after authentication of PR #63's certificate.
Local evidence is under ignored `artifacts/test-debt/`. No product, dependency,
worker, release-control or provider change; no publication or new certification.

**2026-11-02 bounded track-test clock — focused verification.** Separate
`cx/test-guard-clock` starts at certified/promoted master
`c56f3f2db5d588c190ff7dec29f8fda7d05c1218`. Only the route test harness uses
the existing real action guard/context with a reset test-local monotonic clock;
React, user-event, routing and IndexedDB keep real scheduling. All 62 original
cases/assertions remain; one new route oracle rejects immediate/399-ms successor
activation and accepts at 400 ms. All 123 focused route/guard/session tests pass,
as do TypeScript and changed-file lint/format. A temporary production guard bypass
fails the new oracle as intended; the production file is restored byte for byte.
One local before/after comparison measured route test-body time 258.315 s (62
cases) versus 70.683 s (63 cases), excluding setup/import/environment. This is
neither a hosted wall-time saving nor a controlled runner benchmark. Browser
geometry/accessibility/offline journeys and distinct large-loader fixtures are
retained; no product, dependency, schema, worker or release-control change.

Existing complete evidence, compared at `5e12d057` and `c802491b`, accounts
for growth from 207 to 214 unit files (seven new files: 2.842 s combined body time
in run #89) and 290 to 311 browser cases (18 in four new specs, three added to
existing specs). Same-tree #74/#75 and #89/#90 vary substantially in both suites;
new tests alone do not explain their runtime. No new full-suite baseline was run.

**2026-11-02 reuse activation transition verified.** PR #62's comprehensive
run `41393140707` and actual master run `41397305476` pass. Both execute
FULL; activation changes controls. Master `c56f3f2d` has reviewed tree
`6a1c2b3c92788a717873c429e09101b4b7de388b`. Vercel deployment
`dpl_C68D1ghD2RTHmfRyJFnhab6YCySh` was observed STAGED while its alias check
was pending, then PROMOTED with the public alias assigned after certification.
A fresh public `/rpg` load returns HTTP 200 and the expected onboarding redirect,
without page errors or failed requests. Existing-learner RPG behavior is outside
this nonmutating smoke. Active ATTEST execution is not claimed by this record;
a later eligible ordinary release must establish it from native step outcomes.

**2026-11-02 certification reuse activation candidate.** Isolated
`cx/release-reuse-active` starts at verified remote master
`c802491bd8f54d62db09699a6e819e48d6a4e99f`. The existing native
`Final candidate` job selects FULL, authenticated ATTEST, or mandatory BLOCK;
activation itself requires comprehensive PR and master runs because release
controls change. Independent payload review and actual hosted/provider results
remain distinct from focused preflight. Current CLI inspection directly confirms
the GitHub check blocks production alias assignment on `progress-pal`; no
provider settings, product bytes, schema, version or dependencies change.
Contract and recovery: [release reuse](release-reuse.md). This candidate record
does not assert integration, hosted success or production promotion.

**2026-11-01 Teknologioppslag — source-verified local correction, review-ready.** Isolated
`feat/technology-reference-20261101-203711` starts at clean local `master`
`9b2f5239728cafa1ac4ac43a0c222e36cf2edfec`. A secondary RPG Home link for both
programmes opens `/rpg/oppslag` and its canonical entry routes: 28 source-checked
Bokmål reference entries with deterministic search, aliases, topics and explained
relations. Whole technical terms and bounded question normalization separate direct
answers from labelled context/relations; API under Drift offers filter recovery,
and basic container running gives Docker first. The same 44-query oracle fails
on the starting model and passes after correction. Static imported text uses the
existing boot/offline graph; no curriculum,
database, backup, progression, Focus, EDU-04, provider, dependency, version,
service-worker or budget change. A measured three-entry slice and cold offline
pass preceded expansion. Final native sizes: JS gzip 430,860/470,000 B; largest
raw JS 470,334/500,000 B; CSS gzip 16,397 B. 118 focused tests and nine managed browser
cases pass, including both programmes, both themes, all 28 entries at 320px and
separate/combined 200% root-text stress. Extra npm audit exits 1 because its
advisory endpoint is unavailable; dependency security remains UNKNOWN.
The implementation was subsequently merged in PR #60 as
`90f701a374d8f1191409c7ca9c85e41e16d4f607` and is included in the
owner-confirmed master deployment of 2026-11-02. The preceding measurements
describe that implementation session, not the current deployment certificate.
Historical source provenance, search results and limitations:
[current correction handoff](TEKNOLOGIOPPSLAG_REMEDIATION.md).

**2026-11-02 Teknologioppslag — local UX/search candidate.** Isolated
`cx/reference-ux-overnight-20261102` starts at fetched `origin/master`
`cdcceb5e83af3c5da652d28ad75bf34914533ca6`; a fresh remote check is unavailable
in this sandbox. The two lookup routes reuse the HUD-free shell while preserving
Settings, primary navigation and coordination notices. Search precedes the
introduction; narrow titles stay readable at 320px/200% root-text stress.
Native live suggestion links distinguish identity, prediction, authored purpose
and spelling; bounded purpose phrases also support submitted questions.
REST, Docker and Kubernetes receive small source-checked clarifications; all 28
IDs remain. 115 focused tests and four browser cases pass, including cold offline
suggestions, both programmes and both themes. The locked 18-task UI comparison
and before/after screenshots are under ignored `artifacts/reference-ux/`.
Final JS gzip 432,405/470,000 B (+965), CSS gzip 16,499/40,000 B (+102), largest
raw JS 473,585/500,000 B (+3,194). This is local work, not independent review,
release certification or production. No push, PR, merge or deployment authorized.

**2026-10-31 ACH-02/ACH-03 — local visual corrections.** Branch
`cx/ach-02-03-visual-fixes` starts at refreshed `origin/master` `5e12d057`.
Twelve existing raster achievement illustrations now have transparent exterior
surrounds, using the existing same-origin static badge/offline path; their
original source files, award rules and unlock history are preserved. Circular
image clipping is removed. The owner additionally requested the compass shield
from supplied shield (2), coloured like supplied shield (1), as the shared Guild
emblem; its transparent export uses normal composition in both themes.
Unsupported movements, including Kickbacks, now use their existing names without
the Activity-level heart. A movement-specific Kickbacks image remains blocked:
the approved seven-icon pack contains no matching artwork. Schema, versions,
progression, backup contracts and provider configuration are unchanged.
Focused verification passes: 109 unit/integration tests, the six source-identity
tests rechecked after the final emblem alpha adjustment, and 29 browser tests
including the dedicated offline project. Lint, formatting, typecheck, build,
bundle budgets, circular check and dependency audit pass. Light/dark captures
cover 320/390/desktop and 100%/200% root text, with no measured horizontal
overflow; root-text scaling is not physical-device/browser-zoom certification.
One bounded self-review found no remaining implementation blocker; the missing
Kickbacks artwork remains explicit. No independent release review, publication
or production certification is claimed. Asset provenance: `docs/rpg-v2/ASSETS.md`;
local before/after evidence: `artifacts/ach-02-03/`.

**2026-10-31 KAN-01 — local board teaching, not release-certified.** Isolated `cx/kan-01-board-learning` starts at verified remote `master` `5e12d0572961758c06e78cf4c0965853d6d6e7da`. The existing Kanban activity `tsu-kanban-k02` now shows one fictional festival-app board before and after Billettkjøp and Varsler finish. Both existing Select decisions show their own state, the four-task limit, the blocked login task and the shared start/finish rules. Activity/card/answer IDs, progression, learner storage, XP, assets, schema and version are preserved. The only shared addition is an optional static board illustration on Learn/Select cards, validated for tracks; no new exercise engine or interaction is added. Focused regression: 286 tests in nine files pass. Five production browser cases pass, including all six Kanban activities at 360px, K02 at 320px/390px/desktop and 320px with 200% root text, keyboard/focus, axe, reduced motion and an offline reload. Root text scaling is a stress proxy, not native browser-zoom or physical-device certification. Lint, formatting, build, bundle, circular checks and audit pass (0 vulnerabilities); JavaScript gzip 466,603/470,000 B. Dependencies were reused through a local junction from an identical-lockfile worktree, with no installation. Ordinary `tsc -b` reports two inferred-type portability errors through that junction; both projects pass with `--preserveSymlinks --noEmit`. Synthetic screenshots are local in `artifacts/kan-01/`. Independent candidate-bound review remains required; no publication, release or provider change is claimed.

**2026-10-31 EDU-04 — local implementation, independent acceptance pending.** `cx/edu-04-technologies` starts at verified remote `master` `5e12d0572961758c06e78cf4c0965853d6d6e7da`. Five independent Bokmål activities add **Teknologier og rammeverk** to the existing Utviklerblikk registry (41 activities, seven categories). Existing content, routes, schemas, transient answer handling, learner records, XP, backup and offline delivery contracts are preserved. Focused content/registry/app/browser checks, typecheck/build/bundle and audit pass; no release certification or formal content acceptance is claimed. Final JS gzip is **469,977/470,000 B**, leaving **23 B**; integration must remeasure. Scope, sources, exact checks and limits: [EDU-04 handoff](utviklerblikk-teknologier.md). Local commit only; no push, PR, merge, deployment or version change.

**2026-10-31 DEV-01 — bounded copy-resilient evidence tests.** From clean `5e12d05`, `cx/dev-01-copy-resilient-tests` replaces prompt-substring exercise lookup in `tests/features/lessons/currentContentEvidence.test.tsx` with the existing numbered, named `group` roles. All eight tests retain their answer labels, result/retry, current-hash, history, checkpoint and once-per-task XP assertions. A temporary rendered-prompt rewrite (`Du endrer teksten i` → `Du gjør en tekstendring i`) reproduced the old selector failure and passed all eight revised tests; temporarily reversing `isCurrentEvidence` still failed on an incorrectly displayed stale result. Both source mutations were restored completely. The focused evidence/incorrect-feedback/learner-language run passed 320 tests; lint, formatting, typecheck, build and bundle checks passed. No application/content, persistence, dependency, CI or release-policy change. Browser/layout/offline checks and full release certification were not run for this test-only change. Local implementation self-review is not independent candidate-bound review; publication remains deferred until that evidence is available.

**2026-10-29 Task A shadow preparation:** isolated `cx/release-reuse-shadow` from verified upstream `3be2fcbdf7fb46125fa84997eb875904660bc1bc` (B merged). Additive source binding and bounded passive reuse analysis preserve the single unconditional comprehensive `Final candidate` gate. No enforcement, merge or provider-setting change. Independent payload review and hosted PR certification precede owner-authorized installation; a real ordinary shadow release and separately reviewed activation remain required. Contract, feasibility sample, decision reasons and rollback: [release reuse](release-reuse.md).

**2026-10-29 release diagnostic-policy correction:** dedicated `cx/release-diagnostic-policy` candidate from refreshed master `800e2c9`. Command outcomes and explicit validators govern release decisions; incidental text remains inspectable. Release-only structured test evidence preserves no-skip/no-retry enforcement. Focused verification and independent review are required before PR publication; no full local certification, merge or deployment is authorized by this task. Policy and manifest compatibility: `docs/ci.md`.

This is the single live execution-authority file for ProgressPal. Other status prose in older records is historical and carries a pointer back here. Authority order when sources conflict: latest explicit owner instruction, exact live Git/deployment state, later owner decisions in the repository, candidate-bound evidence, this file, then older records. For Programme #2 content and scope, the protected Programvareutvikling workspace authority (`00_CONTROL`, OD-P2-32, and `05_OUTPUT/21_PRODUCT_SCOPE_RECOVERY_AND_INTEGRATION_READINESS/`) ranks above the derived Pre-E reports in `docs/post-release/pre-e/`, which interpret it and never override it.

**Live identity is Git, not this file.** A file cannot name the commit that contains it. Read `git rev-parse HEAD`, `git rev-parse HEAD^{tree}` and the release manifest for the exact candidate. This file records the last released baseline, what has been added since and what is pending.

**2026-10-28 Activity achievements — implementation complete; bounded certification correction.** The owner approved the entire Guild of Moving Parts package and authorized scoped implementation, publication, genuine independent review and conditional release. Dedicated branch `cx/activity-achievements`, PR #48, starts at live remote `master` `ca16ea6d097a870cb4e296ed4cf05ec7fa66c61a`. Twelve shared zero-XP physical achievements use a separate pure evaluator and the existing atomic unlock store; schema 5, backup format 1, educational progression and application/cache version 1.10.0 are preserved. Exact artwork, offline mappings, narrative feedback and RPG/Classic discovery are included. The separately operating reviewer approved product `98746b52…`; native/hosted certification of evidence-only `f4174b45…` then failed on one existing A6 test's legacy global sort expectation. The test-only correction preserves legacy sorting plus the approved Activity sequence; all 14 A6 tests pass and application bytes remain unchanged. It needs a fresh independent binding and exact-candidate certification. After owner CLI sign-in, authenticated Vercel readback verified the existing GitHub `Final candidate` production check blocks `deployment-alias`, with `master` and automatic domain assignment on the correct project; no protection setting changed. Candidate/result identities, preserved failure and verification detail: [Activity achievements handoff](ACTIVITY_ACHIEVEMENTS_HANDOFF.md). No production change is claimed by this record.

**2026-10-28 authorized continuation — CONTENT GO; focused technical and bundle PASS.** WIP checkpoint 0b7b1e05b80d36725bb3d43752e601e8475ff1be (tree1e3f3c3c00a93bcb63f0596482c0f9178f741821) preserves the original nine paths. Owner authorized470,000 B total JS gzip; unchanged build467,691 B leaves2,309 B. All other thresholds remain unchanged; six budget tests pass. Prior218 unit/integration and7 browser passes, lint/typecheck/build remain applicable because no learner/runtime source changed. Original standard manifest verified; independent addendum confirms CONTENT GO for unchanged canonical53b35be14b07f4a3a70c490317f07e9cd48a40dd5d188e2d0199b6cb2f5b1da4. No empirical learner timing or human approval claimed. Remote master remainsc7f94e17f1727861c73e2ebf8ef9ecaba0878d2e. Candidate publication/certification follows independently bound review; production still requires the applicable exact-candidate owner release gate. Current details: [consolidated handoff](UTVIKLERBLIKK_EDUCATIONAL_REMEDIATION_HANDOFF.md).

Reconciled 2026-10-27 for the consolidated local integration. **Released baseline: v1.9.0**, commit `d14ebf6a508b94d362baf6892627da4895a9a947` (tree `ebcd5789832f90417dd7a345a1f06504afa98eff`). A read-only `git ls-remote origin refs/heads/master` in this task confirmed that exact remote SHA; the Activity source record previously confirmed its Vercel deployment. This task did not inspect or change the provider or deployment.

**Local v1.10.0 candidate — INTEGRATED — REVIEW READY.** Branch `integration/utviklerblikk-activity-20261027`, isolated worktree `C:/Users/alex_/.codex/worktrees/utviklerblikk-activity-integration/ProgressPal`, starts at Activity product/version commit `83a7031f9064bf909d890487bed8061d60f880b9` and retains the ordinary merges of UX/UU `c304b77a4dc734142c1a91c85b391b45d5d96396` and SQL/MySQL `09df6bc3ffc7b8ce3980992a773f2550f015ced6`. Six categories contain six activities each (36 total); both new banks and the original 24 are preserved. The accepted Activity artwork, logging, HUD content, persistence, offline mappings and navigation remain present. Mandated enlarged-text inspection found and narrowly corrected two existing shared presentation defects: the RPG skip link's fixed hiding offset left a fragment over Settings, and the Utviklerblikk close caption/counter split mid-label. CSS-only reflow corrections and regression assertions preserve the controls and learning behavior.

The owner authorized **v1.10.0** and a **465,000 B JS gzip ceiling** on 2026-10-27. Package, both root lockfile identities, `progresspal-cache-v1.10.0` and active test expectations agree. Database schema remains 5/native 50 and backup envelope format 1. The final native bundle checker passes without warnings: **459,064/465,000 B JavaScript gzip** (5,936 B remaining), **496,204/500,000 B largest raw JS**, CSS 15,831/40,000 B, curriculum 126,984/150,000 B and runtime 6,398,912/7,000,000 B. No other budget, content, static-import or offline architecture change was made.

Focused version/cache and budget tests, TypeScript, lint, formatting and production builds pass. The combined browser pass is 17/17; the directly affected post-correction passes are 2/2 Activity accessibility, 6/6 UX/UU+SQL and the final cold-offline UX/UU check. Representative 320px, 390px, desktop, light/dark and 320px/200% root-text screenshots were inspected; cold-offline learning, Activity records and all seven icons were exercised. Root-font scaling is a text stress proxy, not physical-device/browser-zoom certification. Full evidence, exact final commit/tree/payload lookup and limitations: [consolidated integration handoff](CONSOLIDATED_INTEGRATION_HANDOFF.md).

**2026-10-27 bounded release remediation — prepared for independent delta review.** Independent review approved the combined payload, but native pass 1 on `105800c83683d79f2582295f61d1cf6d291fc87f` failed: 3,512 unit/integration tests passed and 287/288 browser tests passed; the sole browser failure expected four Utviklerblikk categories instead of the accepted six. A separate remediation worktree corrects that assertion, adds Playwright `maxFailures: 1` and Vitest `--bail=1`, and preserves workers, retries, discovery, evidence, cleanup and timeouts. The corrected journey, 78 focused content/category/release-contract tests and native fail-fast failure probes pass their applicable criteria. Strict UTF-8 inspection of 847 tracked text files and 25 built text assets found no application mojibake; representative browser headings, category labels, questions and feedback render correctly. One malformed dash in the historical `docs/rpg-v2/VALIDATION_LOG.md` handoff example is retained. All 48 production build files are byte-identical to pass 1. The monitoring mojibake is reproduced by PowerShell 5.1 default Windows-1252 decoding of valid UTF-8 logs; explicit UTF-8 reads are correct. Pass-1 evidence is preserved. This changed test/configuration/documentation payload needs a new independent schema-v2 review binding before one new exact-commit native certification; the earlier approval cannot certify it. Version remains `1.10.0`. Publication and provider operations remain separately unauthorized.

**Optional manual cloud backup is present in the released baseline, off by default; schema-5 support is prepared only.** IndexedDB remains authoritative, with no synchronization. The dated Epic G notes below describe historical checkpoints, not today's deployment. No live Nhost inspection or generation-5 application was performed in this preparation pass.

## Historical release closure: v1.5.1

| Item                      | Value                                                                                                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `master`                  | `5cc4c85187ab0dd597d8ad5941d76a5e7162027f` (`docs: correct v1.5.1 review payload reference`), equal to `origin/master` on 2026-10-04                                |
| Root tree / `src` tree    | `ef80b15087d116eacde5a99cb2b3372ab7b29d6a` / `2e2401a5a79d068e7e46e1e81b526987e2f5b98e`                                                                             |
| Review binding            | payload tree `6934232c6f00f3a1264077baf0ca5c0dbd152f0f`, bound by `docs/release-reviews/epic-e-v1-5-1-hotfix.json`                                                  |
| GitHub Release validation | run `37205764872`, job `111446507065` (`Final candidate`), succeeded. Job 27 m 42 s of its 30-minute ceiling: unit and integration 9 m 52 s, end-to-end 15 m 48 s   |
| Production                | Vercel `dpl_857MQtJ26ppSRVZZ5jays5nQ1kSo` from that commit, alias `progress-pal-seven.vercel.app` (owner-confirmed and independently platform-verified, 2026-10-04) |
| Release                   | annotated tag `v1.5.1` (tag object `1c3a3f56e4cdf8bec6d4e35e625d9b81f1927b17`) on that commit, and GitHub Release "ProgressPal v1.5.1" (Latest)                     |

`v1.5.0` (`ac0d7c8`) is immutable historical release-candidate evidence: its hosted release validation failed, and v1.5.1 supersedes it. Never move, recreate or delete that tag or its release.

Closed work, preserved and not to be reopened without a reproduced defect or a new owner instruction:

- Epic A (read safety), Epic B (shared contracts), Epic C C0–C7 (programme platform, ownership migration, multi-programme enrolment and switching), Epic D (navigation and compact HUD), the CI timeout-budget repairs, the reward-moment notification feature and **Pre-E** (hardening, source fit, E-SCHEMA-1 acceptance).
- **Epic E** (Programvareutvikling, schema v4, programme-scoped XP, packaged content and Python runtime), released as v1.5.1 together with the lesson-code keyboard fix, the release-version and cache-identity coherence fix, and the hosted timeout hierarchy of 20/21/22 minutes (Playwright global, managed end-to-end wrapper, release command). Prose in `docs/post-release/` that describes a branch, a candidate or "not promoted" describes the time it was written.
- C8 (reusable presentation abstraction) is **conditional and not activated**.
- **Epic F** (data-lifecycle and cloud architecture) was accepted by the owner on 2026-10-07 as the Nhost contract `EpicF_Nhost_CorrectedFrozen_20261007-215535.zip` (SHA-256 `3ed5795bedad4a2deceab5084fa29dd7d09e343c96b351fa2576d66ee57c6521`; kept outside the repository). It is an architecture acceptance, not a release. The earlier Firebase/Firestore direction, synchronization, an outbox and inbound reconciliation are superseded and historical only.

## Historical v1.9.0 preparation facts

These preparation-stage descriptions are retained as evidence; the verified released identity and schema are recorded above.

- Application version: released `1.8.0`; local candidate `1.9.0` in package/lockfile, with `progresspal-cache-v1.9.0` in the service worker. A minor increment reflects the new optional Activity feature. The application version is independent of database schema and backup format.
- Database: released IndexedDB `progresspal-cs50-edition`, schema v4/native 40, with programme-owned XP under E-SCHEMA-1A. The candidate uses owner-authorized schema v5/native 50: additive live v4 → v5 upgrade, four initially empty Activity stores, preserved educational records/XP/mastery and unchanged database identity. This preparation changes neither schema number nor backup envelope format 1.
- Offline cache identity moves with the package version by contract (`CACHE_VERSION` in `public/sw.js`, pinned by `tests/architecture/serviceWorker.test.ts`); its `progresspal-cache-` prefix is stable. The service worker caches the boot set, the fixed static files and the listed programme content at install, and each listed Python runtime file the first time it is used online.
- Programme registry: **`cs50x`** (the explicit default) and **`programvareutvikling`**. A fresh learner explicitly chooses the starting programme during onboarding (nothing preselected); existing and restored learners are never re-prompted. Enrolling in or switching to the other programme stays in Settings → Programme.
- Programme content language: CS50x stays English. Programvareutvikling ships its authored Bokmål; v1.7.1 uses content v3 from source SHA-256 `4334588c…`. The v3 change is the bounded learner-feedback correction tranche: filename-extension/type wording, `ls`/`dir`, text-frame explanation, exact-output presentation, command near-miss feedback, and duplicated answer-format cleanup. Code, commands, identifiers and technical terms stay English.
- Shell brand: CS50 shows "ProgressPal CS50 Edition"; Programvareutvikling and the first run before a programme is chosen show "ProgressPal" (OD-6).
- Programme content storage: lesson bodies, the programme index and evaluator data are versioned, content-addressed same-origin assets under `public/content/`, verified by SHA-256 against a small bundled catalogue; they ship with the build and are not remote course data.
- Executable evaluation: a pinned Pyodide 314.0.7 runtime (CPython 3.14) is packaged under `runtime/pyodide-314.0.7/` and runs learner programs in a dedicated worker without network or storage access; the production CSP adds only `'wasm-unsafe-eval'` to `script-src`. Learner code never leaves the browser. The boundary is the empty `jsglobals` object plus the capabilities the worker removes after loading, not the `sys.modules` import sentinels; `e2e/python-worker-isolation.spec.ts` proves it against the packaged worker under the production CSP.
- Backups: the released baseline accepts native schema-4 exports. The candidate accepts complete schema-5 exports only, including Activity; historical schema-4 file/remote restores are intentionally refused before writes, with no conversion. Live databases upgrade in place. Old files and provider rows are retained. File size remains 25 MiB; remote payload size remains 10 MiB. See `docs/releases/backup-compatibility-matrix.md` and `infra/nhost/README.md` for rollout interruption and constrained recovery.
- Frozen product decisions: registration is not enrolment; RPG is the primary experience and Classic is secondary. **XP and level are per programme** (E-SCHEMA-1A): switching never moves XP. Shared achievements, study sessions, Insights, profile and weekly target stay learner-global. v1.7.0 introduced the seven Programvareutvikling programme-bound achievements; v1.7.1 rebinds those unchanged achievement rules to content version 3.
- Programvareutvikling checkpoints and retries follow the owner rules its content carries: K-4 (a module checkpoint clears, at level D and never S, only when every gating checkpoint task has a correct, unsupported, counting result; no averaging) and K-3 (a retry is a new attempt on the same task; success after failure reaches at most Practised from that task).
- Product boundary: IndexedDB is the only working learner-state authority. The released baseline includes optional Nhost authentication and explicit manual recovery snapshots, off by default; opening Settings or signing in does not upload the database. No synchronization, telemetry or automatic exercise detection exists. Learner Python is evaluated locally. Schema-5 cloud backups are not operational until separately approved provider rollout and live validation. `PRIVACY.md` describes credential storage and reset limitations.

## Historical PWA implementation record (now released)

The following candidate-lineage record describes the earlier PWA tranche, already included in the v1.7.0 production baseline. Its branch-specific pending actions are historical.

**Installable PWA** (owner instruction 2026-10-04, roadmap: v1.5.1 closure → PWA installability → Epic F data-lifecycle/cloud architecture → Epic G cloud implementation), branch `feat/pwa-installability` from `5cc4c85`, application version `1.6.0`.

Scope: installability and offline-client hardening only. A web app manifest with a stable root identity, standalone display and install icons generated from the existing character artwork; iOS touch icon and title; the install files in the existing service worker's explicit precache. No new dependency or service-worker framework, no schema or learner-data change, and no viewport, layout or browser-mode change. Out of scope: notifications, background sync, cloud, auth, native wrappers or stores, install-promotion UI. Design, decisions, platform caveats and evidence: `docs/pwa.md`.

Status and candidate lineage (owner sequencing, 2026-10-04):

1. `86aebad` is the **product-bearing parent**: version identity (`2fa591d`), the PWA implementation (`0cfe4a6`) and this file's first reconciliation. The complete local product regression ran on that exact commit (tree `546c9f33c6d3fdecc3ef9fcff46b1cf2ed13b7cd`, clean before and after): `npm ci`, release-gate unit tests, lint, format check, typecheck, build, bundle budget, 132/132 unit and integration files with 1997/1997 tests, 146/146 end-to-end tests, circular check and audit (0 vulnerabilities), all exit 0 with no skip, retry or warning. `verify:release` was not run, because it fails closed without independent review evidence, by design. The implementer never writes that evidence.
2. `86aebad` is not the final candidate. Two non-product deltas follow it: `0b4d1c4` raises only the GitHub `Final candidate` job ceiling from 30 to 40 minutes (owner decision; the 20/21/22-minute inner hierarchy is unchanged), and the commit containing this text corrects documentation (`docs/ci.md` timeout ladder, this file). Each had only directly invalidated cheap validation, not a repeat of the product regression.
3. Candidate and release identity are established by Git plus candidate-bound review evidence. This file does not claim hosted results for unpublished work.

Open owner decision carried by the tranche: ProgressPal has no logo, so the install icons reuse the shipped character artwork. A dedicated product mark is a branding decision; replacing the icon is a one-input change to `scripts/generate-pwa-icons.mjs`.

## Active work

The consolidated v1.10.0 integration above is complete for implementation and focused verification. The measured budget HOLD is closed by the explicit owner decision and passing native budget check. The local product is ready for independent review; certification and publication are separate subsequent decisions.

### Historical workstream records

The following dated notes retain their original workstream facts and measurements. Their old pending/uncommitted wording does not describe the integrated checkpoint above. Original branch handoffs remain available as provenance.

**Activity visual identity and daily overview (owner instruction 2026-10-26; final supplied-art integration 2026-10-27; local only).** Existing isolated worktree `C:/Users/alex_/.codex/worktrees/activity-visual-refinement/ProgressPal`, branch `feat/activity-visual-refinement`, remains at released `d14ebf6a`. The owner's supplied ECG heart now identifies Activity in the HUD/profile and page; the five supplied exercise pictograms and completed-goal checkmark replace the rejected vector artwork. One faithful alpha extraction prepares seven static PNGs, presented with existing RPG gold and included in the existing offline asset list. The compact level badge, daily summary and inline logging remain; enlarged-text tab/name corrections are retained and verified. Calculations, writes, schema/persistence/backup contracts, educational progression, cloud and navigation are unchanged. Focused tests and actual-file light/dark/application evidence: `docs/ACTIVITY_VISUAL_REFINEMENT_HANDOFF.md`. Owner review of the integrated result is next. Changes remain unstaged and uncommitted; no release or provider operation is authorized.

The consolidated preparation, original Activity, shared HUD and mobile-navigation entries below describe pre-release work now included in `d14ebf6a`. They remain dated evidence, not the current execution queue.

**Consolidated release preparation (owner instruction 2026-10-26; local only).** Candidate v1.9.0 preserves the completed Activity/HUD/navigation design. Zod 4.6.6 and development-only Undici 7.30.1 replace the affected locked versions; backup collections stop at the first invalid row without arbitrary history limits. The owner authorized a JavaScript gzip ceiling of 448,000 B after the patched build measured 447,162 B; all other budgets are unchanged. Privacy and provider recovery wording are reconciled. `docs/RELEASE_CANDIDATE_HANDOFF.md` is the current consolidated handoff; earlier surface handoffs remain dated evidence. Independent exact-candidate review is next, not release certification or provider rollout.

**Activity side-system (owner instruction 2026-10-25; isolated local worktree at `c7f04b8`; local implementation, not released).** A subordinate `/rpg/movement` screen and compact Activity Level/Aktivitetsnivå HUD link, individual records, custom activities, goals and historical totals. The owner-authorized additive schema 5 adds four Activity stores; educational records and progression are unchanged. The revised backup decision supports complete schema-5 backups only and refuses older exported backups before writes; live v4 databases upgrade in place. Provider format-1/schema-5 SQL is prepared locally under the single-generation policy, not applied; cloud uploads require later coordinated rollout. The owner authorizes a JavaScript gzip ceiling up to 445,000 B; other budgets are unchanged. Verification and limitations: `docs/ACTIVITY_HANDOFF.md`. The owner-requested UI remediation (2026-10-26) organizes Activity into Today/History/Settings, improves quick-log focus and copy, and makes success feedback transient; ACT-01/ACT-02 and persistence/calculations remain preserved. Verification and pending owner visual/functional acceptance: `docs/ACTIVITY_UX_HANDOFF.md`. The subsequent bounded mobile-totals and inline-goal-entry correction is locally implemented; current evidence and pending owner acceptance: `docs/ACTIVITY_TARGETED_UI_HANDOFF.md`. No commit, push, deployment or version change is authorized.

**Shared mobile RPG HUD (owner goal 2026-10-26; same isolated local worktree, not released).** The phone HUD now keeps identity, XP, Activity Level, Settings and the existing quest action visible, with secondary facts in a native disclosure. Source ownership, quest logic, Activity data/UI, desktop and Hero Profile are preserved. Verified measurements show the 320px full HUD reduced from 383.75 to 215.38px; focused visual review is complete per owner; consolidated exact-candidate review is next. Consumers, before/after evidence, validation and limits: `docs/MOBILE_HUD_HANDOFF.md`. No commit, push, merge, deployment or provider change is authorized.

**Mobile navigation enlarged-text correction (owner instruction 2026-10-26; same local worktree, not released).** The confirmed 320px/200% text label collision is corrected by a mobile, text-relative CSS container query that presents the same five named icons when labels cannot fit. Normal mobile and desktop navigation retain labels; compact HUD and Activity implementation are preserved. Focused verification and screenshots: `docs/MOBILE_NAV_ENLARGED_TEXT_HANDOFF.md`. Current next action: consolidated exact-candidate review after the bounded release preparation. No release or provider operation is authorized.

**Utviklerblikk ACT 18 integration (historical implementation record, integrated in released v1.8.0 at the baseline above).** The 18 finalized Scrum, Kanban and Smidig samarbeid activities are preserved alongside the existing Generelt activities (24 total). The static `content-utviklerblikk` boot chunk, owner-selected content adaptations and offline architecture remain unchanged by the Activity candidate and this preparation. Earlier implementation/review history is retained in Git; it is not an active development queue.

### Historical v1.7 and learner-feedback checkpoints

The following implementation-stage branch labels, version-specific facts and budgets are retained as dated evidence. They do not supersede the current released baseline or reopen completed work.

**Utviklerblikk UX og universell utforming (2026-10-26, `cx/utviklerblikk-ux-uu`, isolated from `c7f04b816cfa8b155df0b4a6986ddac86668ba77`; local implementation, awaiting independent review).** Six original UXUU activities add one category to the existing track (30 activities, five categories). The original 24 activities, track title/summary, renderer, routes and learner storage are unchanged. The new typed content uses the existing static `content-utviklerblikk` chunk and offline boot cache; no dependency, budget, version or packaging policy changed. Focused content/domain/renderer/architecture/app tests and browser journeys cover the addition; sources, competency decisions and verification limits are in `docs/utviklerblikk-ux-uu.md`. JavaScript gzip is 434,936 of 435,000 B (baseline 429,222 B); only 64 B headroom remains. The unchanged lockfile has two high audit findings (`zod`, `undici`): carried baseline findings, unresolved and blocking a later release pass. Next action is independent source/learner-experience review; release certification and integration require separate owner authorization. No push, merge or deployment is part of this work.

**Tagged baseline v1.7.0.** Commit `3241c741b7a29131e3433dcf9e743d93f3f8ff38` (tree `73c9402d774a37a0fe3c0797b79fc1d894e4b7b8`) includes the navigation/IA consolidation, selectable avatars and the seven evidence-backed Programvareutvikling achievements. Exact Git/deployment identity outranks older candidate prose.

**Learner-feedback successor v1.7.1 (on `master`).** Bounded corrections only: shared lesson readability/semantics, copy affordances, `Fortsett` continuation behavior, completion/XP clarification, the Home glyph, and Programvareutvikling content v3. No database schema, cloud, CSP, service-worker fetch-policy or broad lesson-flow redesign is included.

**M01/M02 learner-feedback remediation (branch `remediation/p2-m01-m02-learner-feedback-20261010`, local only; created at the accepted Epic G repair `e6b3914`; unreviewed; no merge, push or deployment authorized).** Bounded correction of the 2026-10-08 learner feedback, Programvareutvikling content v4: programme wording, copy/paste and Explorer wording, `Mode`, `cd ..`, folder state, `print()` arguments and quotation marks, first wrong answers that no longer print the answer, Task 6 (build the order from one list, with per-place results and retained correct places) and Task 7 (situation-to-evidence matching, one use per answer), stage changes that move focus and scroll to the new stage, an end-of-lesson "where next" section, and evidence-honest recap wording. Content was corrected in the canonical authoring workspace and re-exported; the exporter ships S1-M01 and S1-M02 only (S1-M03 is an unreviewed candidate and is excluded). XP rules, achievement rules, schema and the CSS budget are unchanged. Reproduced and **not** changed: reward notices already show inside the viewport when scrolled (LF-016). Report-only: XP is role-based (formative 5, practical 8, retrieval 6, checkpoint 8, optional 2). Deferred with reasons: module grouping (LF-030) and two-column layout (LF-031).

**Learner-feedback continuation (branch `remediation/lf-progression-20261010`, local only; created at the reviewed-but-not-accepted `bc2bc9a`, which stays unchanged; owner authorization 2026-10-10; unreviewed; no merge, push or deployment authorized).** Four checkpoints. (A1) The lesson card and a closed lesson's "already correct" note present only evidence bound to the exercise's current content hash, as XP and mastery already did; earlier-version answers stay stored. (A2) Task 6 only, by Programvareutvikling's content-provider setting: "Sjekk så langt" says, at most twice per card (from 4 placed steps, then from 7 with 3 places changed, never with at most one step left), how many placed steps stand right, never which, and writes no evidence, XP or mastery; placed steps move up or down; "Plassert: n av 10"; the scored "Sjekk svaret" is unchanged. Every other ordering and matching task keeps its widget. (B) Programvareutvikling has its own XP rubric and level curve (CS50x unchanged): choice tasks 1 XP less and program, diagnose, trace, test-table tasks and Task 6 4 XP more than their family's value, and 40 XP for level 2 with 15 more per next level; bonuses unchanged, achievements still award no XP, no schema change, no backfill (a stored total derives its level on the new curve). (C) The Hero Profile shows the three newest earned badges with a link to the gallery; Guild, Class and Path values have equal emphasis; the HUD is unchanged in content and height. CSS gzip 12,472 of 12,500 B (three unused selectors removed). The simulation and its calibration targets are `tests/programmes/xpCalibration.test.ts`.

**Learner-feedback delta (same branch, owner direction 2026-10-11; unreviewed; local only).** (1) Task 6 rows put the position and name on the left and one right-hand cluster (↑, ↓, "Fjern"; "Riktig plass"/"Feil plass" after a scored answer) that wraps whole on narrow widths; the check copy is everyday Bokmål with one state-aware line (what remains: choose more steps, change the order, or both) and a result of the form "2 av 4 står riktig." with one next action. The rules, limits and records are unchanged. (2) Programme #2 XP and level curve rebalanced together: a solved task earns 8 (standard), 6 (choice) or 13 (program, diagnose, trace, test table, Task 6) in a lesson, practical work 14/12/19, retrieval 11, checkpoint 12; level 2 needs 55 XP and each next level 20 more; bonuses lesson 12, checkpoint 60, module 30. The same task earns the same at every level; CS50x unchanged; the comparison with 8560194 is generated by `tests/programmes/xpCalibration.test.ts`. (3) The learner-facing programme name is `Programvareutvikling 1`, owned by `programvareutviklingDisplayName` in `src/programmes/programvareutvikling/terminology.ts` (definition title, Hero path and the programme's sentences); the programme ID, catalogue identity, routes and authored M01/M02 content are unchanged. The Hero Profile no longer carries the Rank note: an (i) beside Rank explains it on demand; Guild, Class and Path values use weight 600. CSS gzip 12,494 of 12,500 B.

### Historical Epic G implementation checkpoints (2026-10-08)

The following dated branch statuses, pending gates and evidence are historical records. Current release identity is the verified v1.8.0 baseline above. These records do not restart earlier development stages; current schema-5 provider prerequisites are in `infra/nhost/README.md` and `docs/RELEASE_CANDIDATE_HANDOFF.md`.

- Decisions in force: Epic F architecture accepted (2026-10-07); provider **Nhost Cloud**, Starter plan, **Stockholm `eu-north-1`** (the region observed and owner-selected at provisioning; it amends the earlier `eu-central-1` assumption), one project `progresspal-g0`, no paid spend. Stage 1 is **optional manual remote backup only**: Dexie/IndexedDB remains the only learner-state authority, the cloud holds up to five complete backup snapshots as a recovery copy, and there is **no synchronization**, outbox, inbound reconciliation, dirty tracking or automatic backup. No real external-tester data may enter the cloud project.
- G0/G1 bounded spike: complete for implementation entry (owner closure 2026-10-08). Carried gates: permission-based account self-delete is unproven (G7 entry); the full compare-and-swap suite on the real stack with fail-closed transport classification is **closed** (G3 live validation below); the GraphQL allow-list is untested (G9/G10); Starter automatic-pause behaviour is unobserved (T17/G11). Observed limits: 10 MiB remote payload accepted, 17.5/25 MiB refused at the gateway (remote ceiling is therefore 10 MiB; the 25 MiB local file backup limit is unchanged); GraphQL rate limit 100 per minute.
- First tranche (this branch, code only): the optional account foundation (`src/lib/cloud/`: exact `@nhost/nhost-js` 4.9.0 behind one adapter, session-scoped sign-in by default, explicit trusted-device opt-in, PKCE-only email links with a single-use verifier and URL scrubbing, no UI yet), the reviewable Stage-1 database artifacts (`infra/nhost/`: named CHECK gates, server-owned metadata trigger, permissions, rollback, an owner-run live validation harness), and the exact CSP `connect-src` change to the two Stockholm Nhost origins. Cloud is **off by default** and nothing in the application imports it yet; with cloud off the browser makes no Nhost request (proved by `e2e/cloud-off-zero-traffic.spec.ts`).
- Review correction (2026-10-08, HEAD `11de98a`): an independent review of the first tranche found seven defects (sign-out cleanup and an unearned `confirmed`, opaque callback code and scrubbing of every callback-shaped address, no PKCE email without a stored verifier, harness cleanup after an abort, a fail-closed owner script, an unproven "revokes all sessions" claim, an unverifiable evidence package). All are closed, test-first, with the full repository gate green (150 unit files / 2,303 tests, 158 E2E, audit 0). The G3 SQL, permissions and apply helper were re-read and needed no change.
- G3 live validation (2026-10-08, owner-run, harness at `11de98a`): the Stage-1 schema and Hasura permissions are applied on the real Nhost project and the validation harness passed **23 of 23** checks with the synthetic rows cleaned up (`result: PASS`, `cleanup: complete`; evidence `live-validation-1791459666984.json`, SHA-256 `03d33359a257ecafb40a6acfa233359b46ad127e06653aa7717a353b1c42e71a`). Observed on the real stack: empty-slot insert, occupied-slot replacement (delete + insert in one request) and the current generation succeed; a payload of exactly 10 MiB is accepted; a lost race fails on `backup_slots_pkey` without overwriting; an unsupported generation or format, and a wrong, missing or 31-byte expected hash, are each refused by the **named** gate (`backup_slots_generation_gate`, `backup_slots_exact_bytes_gate`) with the inventory unchanged; slot 5 is refused by `backup_slots_slot_range`; **10 MiB + 1 byte is refused by the database constraint `backup_slots_payload_ceiling`, not merely by the gateway**; cross-user read and delete are empty, a forged `user_id`, a selected `expected_sha256` and anonymous access are impossible; a payload with `\u0000` escapes, an emoji and a combining mark round-trips byte for byte; two inserts in one transaction get increasing `stored_at` (`clock_timestamp()`). Audit trail: the first run was inconclusive (sign-in HTTP 401 because the synthetic users were not yet verified; evidence `live-validation-1791459368636.json`, SHA-256 `ed715258912bd0c686ad824aebbf41e99e270a417eda55316f5f886a05fc6de5`, `cleanup: not-attempted`, zero checks); the owner reports that an accidental full re-run stopped safely at the schema step ("relation already exists") before any permission or validation step, and that the passing run was the reviewed validation-only run. The apply outputs themselves are owner-reported, not part of the evidence file. The evidence file does not record the commit it ran against; that is the owner script's pinned HEAD. This closes G3 live validation. It does **not** cover live account flows (G2: email delivery, redirects, the real code exchange, whether a password change revokes other sessions), the callback route or any UI, or anything from G5 onwards. Independent review of the corrected branch is still the next gate.
- Independent review of `epic-g/g2-g3-stage1` (owner-reported verdict, 2026-10-08): **pass**. The G2/G3/G4 branch is accepted for the next owner decision, G3 live validation is closed, and no code correction was required before G5/G6. The next-tranche proposal needed a bounded prompt correction before authorization (the owner's authorization text supplied it). One P3 is carried: **the callback URL source of truth must be closed before any route or UI wiring.**
- G5/G6 domain logic (branch `epic-g/g5-g6-domain`, created from the reviewed `e52c011d24c641e67988f3e0c9e176b36ac5f6ad`; owner authorization 2026-10-08, code only; **unreviewed**): the provider-neutral `CloudBackupStore` and its single Nhost implementation (`src/lib/cloud/backupPort.ts`, `nhost/backupStore.ts`; the account and the store share one SDK client), and the new `src/lib/cloudBackup/` (manual backup and restore). It adds no UI, no route, no stylesheet, no dependency, no schema change and no CSP change, and nothing in the application imports it. Invariants kept and test-pinned: exact-byte upload (the existing export, hashed over the very string sent; remote ceiling 10 MiB checked locally first, the 25 MiB file limit unchanged); free slot first, then the oldest by **server** `stored_at` (never the uploader's `exported_at`); one delete-and-insert request; success only on the server's own confirmation with a matching hash; a database refusal is final; a lost race is retried once; an unclear outcome is reconciled by backup id **and** server hash (an id alone is never success), at most two writes per call, no timers; restore verifies slot, generation, server hash and then the existing strict parser, each failing as its own outcome, and writes only through the existing atomic restore with an explicit acknowledgement whenever the device holds learner data; no cloud-versus-local recency comparison anywhere. Evidence: adapter, domain and end-to-end suites (the end-to-end suite runs the real service, adapter and SDK against the extended offline simulated stack), 24 of 24 deliberate defects caught by the tests, and the full repository gate recorded in the review package. **Not proven:** no request was made to the real provider; the inventory, find and download documents were not run live (the replace document is identical to the live-validated one); a live G5/G6 validation is a separate owner decision. See `src/lib/cloudBackup/README.md` and `infra/nhost/README.md`.
- Callback route and Settings cloud UI (branch `epic-g/callback-settings-ui`, created from the accepted G5/G6 product source `0fbe1f48771953c0e2a24cea643afe963c517631`, which the owner reports as independently reviewed; owner authorization 2026-10-08; **unreviewed**): it closes the carried P3 first. `completeEmailLink()` now takes no address and `takeCloudCallback` parses and scrubs one read of the browser location, so the address that is cleaned is the address that is exchanged (test-first: the new tests failed on the previous code, where a differing supplied address was exchanged). It adds the route `/cloud/callback` (outside both shells; the redirect path and the route path are one constant) and the minimal Settings cloud card, identical in Classic and RPG Settings: off by default and silent; email and password sign-in, account creation, the explicit stay-signed-in choice and sign-out; one manual Back up now with factual outcomes (an unknown outcome is its own state, with Check again); the server's list of backups as facts only; and manual restore (download and check, destructive warning and acknowledgement, the existing local export offered first, the existing atomic restore), disabled while this tab cannot write locally. It adds no dependency, no schema, CSP or service-worker change, no stylesheet byte (the CSS budget is untouched) and no navigation, HUD, dashboard or onboarding control. Evidence: callback, account, backup and restore, whole-app, architecture and service-worker suites, and a browser spec against a simulated provider (`e2e/cloud-settings.spec.ts`); the full gate is recorded in the review package. **Not proven:** the real account flows (email delivery, redirect, code exchange) have not been run against the provider, and the provider's redirect settings are the owner's step (`infra/nhost/README.md`, "Callback URLs"); no request was made to the real provider. (The local-only wording elsewhere that this branch left alone, and the missing password recovery, were findings of the independent review; the repair below addresses them.)
- Callback and Settings UI repair 01 (branch `epic-g/callback-settings-ui-repair-01`, created at exactly the reviewed-and-not-accepted `35aa6db5bd402296619985a284477da2ad646c17`; owner authorization 2026-10-08 after the independent review; additive and **unreviewed**; it is not an acceptance, a publication authorization or a start of G7–G10). Four bounded findings: (1) the card is headed **Remote backup — Alpha** in every state and opens with a short disclosure (experimental; manual, not automatic synchronization, nothing uploaded by opening Settings or signing in; working data stays on this device; the cloud provider and the service operator can read uploaded backups; a file export is a separate way to keep a copy) with no claim of encryption, protection or retention; (2) the learner-visible wording that said the app is local-only ("Offline only", "no account, no cloud sync", "stored only", "never shared", "Nothing is synced or stored remotely", and the Bokmål equivalents) now states what holds with the optional backup off **and** on, with the shell's mode label `Local-first` (no status model was added; repository documents `README.md`, `PRIVACY.md`, `SECURITY.md` are G9's); (3) the minimal password recovery through the existing port: a signed-out **Forgot password?** that asks for a reset link and answers identically whether or not an account exists, and, after a successful reset exchange on the existing `/cloud/callback`, a new-password form whose success is reported only when the provider acknowledged the change (then this device is signed out; nothing is claimed about other sessions); (4) the destructive restore is unavailable while the learner's own local export is pending. No dependency, stylesheet, schema, CSP, service-worker, port, adapter or backup-domain change. Not proven: live email delivery, the provider's redirect handling for a reset (a refused redirect is indistinguishable from "no such account" in the UI by design), the HTTP 429 semantics, and what the provider does with other sessions after a change. Still deferred and required: the onboarding entry for restoring a remote backup (`ONBOARDING_CLOUD_RESTORE_ENTRY: DEFERRED_REQUIRED`), the external-alpha privacy text and rollout (G9/G10). See `src/features/settings/README.md` and `infra/nhost/README.md`.
- Not done and not authorized here: account deletion (G7), a password change from inside Settings, status/failure UX beyond the factual notices above (G8), privacy/legal text and the external-alpha personal-data gate (G9), rollout (G10), live Nhost mutation by an automated agent, merge, deployment, Pro spend.

Backlog (recorded, not part of this tranche):

- **FAQ / help.** One shared FAQ source reachable from Settings and the relevant menu, covering: choosing and changing programme, XP and programme-specific levels, where progress is stored, offline behaviour and installation, backup and restore, hints and retry, what ProgressPal can and cannot check outside the browser, reset and recovery, privacy and local storage, and reporting a problem. Deferred.
- **Report a problem.** A menu, Settings or help action that opens email through `mailto:`. **Destination address: TBD** (the owner has not supplied one; none is invented). Deferred.
- Further programme-specific achievements for Programvareutvikling beyond the seven already in production still need an owner decision.
- **Shell/UI localization and a language selector; translated curriculum variants.** Deferred. Invariant for any future language work: changing the UI language must not reset or alter learner progress, XP, evidence, attempts, lesson position, enrolment or programme state. A translated curriculum variant is a different content identity and needs a separate, explicit decision on identity and on whether evidence is shared between variants.
- **Programme-owned or localized rank vocabulary** (for example a future "Lærling"). Deferred; the shared rank engine stays as is until then.
- **Avatar customization beyond the fixed choices.** Deferred. Selecting one of the four fixed avatars is already in production; free-form customization is not.
- **Drag-and-drop sorting.** Deferred. Prefer a live "Din rekkefølge" preview or an accessible reorder interaction before adopting drag and drop.
- **Programme-selective reset.** Desired concept: reset one programme's progress without touching another's. Not implemented until the ownership of programme-owned versus learner-global data (sessions, achievements, Insights, profile) is explicitly defined.
- **Neutral or RPG-styled onboarding shell.** Deferred redesign of the first run.
- **Programme-specific Focus mechanics.** Deferred. The shared study-session engine stays; only programme and contextual presentation may differ unless future evidence establishes a separate mechanic.

## Release model

Validated before production (`docs/ci.md`).

- **Repository side:** the release gate resolves review evidence by its binding to the candidate's payload tree and fails closed otherwise; the workflow and the `Final candidate` check name are pinned by tests.
- **Platform side (active):** Vercel Deployment Check `Final candidate` (`chk_405a1c74-57c8-4f43-b2d8-ac38d03de6e7`) blocks `deployment-alias` for target `production`. The v1.5.1 promotion of `5cc4c85` passed through it.
- **Hosted headroom:** the v1.5.1 hosted release passed in 27 m 42 s against its 30-minute GitHub job ceiling, leaving only 2 m 18 s (about 7.7 %) of headroom. Owner decision 2026-10-04: the `Final candidate` job ceiling is 40 minutes from `feat/pwa-installability` onwards (now included in `master`), as an outer safety envelope, not a runtime target. The nested limits stay at 20 / 21 / 22 minutes (Playwright global, managed end-to-end wrapper, release command). CI performance work (duplicate installs, serialisation, sharding) is separate maintenance, not part of this tranche.

## STOP conditions and next actions

- Genuine implementer self-review is permitted with accurate provenance. Candidate-bound review evidence must be valid and the authoritative release gate must pass before release. No force push, forced promotion or weakened gate is authorized.
- Activity visual refinement handoff (`docs/ACTIVITY_VISUAL_REFINEMENT_HANDOFF.md`). Git integration outside PR #89, provider generation migration, synthetic live validation and production promotion require their own owner authorization. Do not apply generation-5 SQL or describe schema-5 cloud backup as operational. A push to `master` is a Production deployment. Historical Epic G branch-stage instructions above do not restart earlier development work.
- Do not begin C8 or S1-M03+ without a new owner instruction. Installation must not be described as a backup or protection against storage clearing; manual remote backup availability must accurately distinguish the released generation from prepared schema-5 support.

## Document map

Current: this file, `AGENTS.md` (agent operating rules), `README.md`, `SECURITY.md`, `PRIVACY.md`, `docs/ci.md`, `docs/storage-safety.md`, `docs/pwa.md` (installable PWA), `infra/nhost/README.md` and `src/lib/cloud/README.md` (provider contracts; generation-5 preparation unreleased), `docs/post-release/pre-e/` (the Pre-E reports), the accepted schema contract `docs/post-release/epic-e/E_SCHEMA_CHANGE_DECISION_RECORD.md` (E-SCHEMA-1) and `docs/releases/backup-compatibility-matrix.md` (current-state note).

Historical evidence, retained unchanged: `docs/post-release/epic-a|b|c/`, `docs/rpg-v2/`, `docs/remediation/`, `docs/releases/` (apart from the compatibility matrix's current-state note), `docs/audits/`, `docs/archive/`, `docs/modules/`. Their "current state" lines describe the date they were written. The status-bearing files among them carry an insert-only banner pointing here; the rest are dated records and do not.
