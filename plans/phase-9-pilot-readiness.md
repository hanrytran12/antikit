# Feature Plan — phase-9-pilot-readiness

## Objective
Author production V1 user/authoring/troubleshooting/pilot documentation (`README.md`, `docs/AUTHORING_GUIDE.md`, `docs/TROUBLESHOOTING.md`, `docs/PILOT_SCENARIOS.md`), verify realistic skill compositions across all 5 required project categories plus the optional Zalo Smart Scheduler planning/composition pilot via automated installer dry-run/install tests (`tests/pilot-scenarios.test.mjs`), fold in the two Phase 8 non-blocking polish items, and verify every Gate C acceptance criterion honestly without modifying Harness Core or publishing.

## Acceptance Criteria
1. Root `README.md` (`< 200` lines, pure LF) plus `docs/AUTHORING_GUIDE.md`, `docs/TROUBLESHOOTING.md`, and `docs/PILOT_SCENARIOS.md` (each `< 200` lines, pure LF) provide quick-start, installation, complete 27-skill catalog, 7-bundle overview, Standalone & Antigravity Harness V2 usage, skill authoring workflow, evaluation results pointers, troubleshooting, Apache-2.0 + component-level licensing/attribution, and honest known limitations / `CONDITIONAL_READY` verification debt.
2. `docs/PILOT_SCENARIOS.md` and `tests/pilot-scenarios.test.mjs` (`< 200` lines, pure LF) demonstrate real installer `planInstall` / `installSkills` / `validateTarget` compositions across all 5 required project categories (Traditional CRUD/business app, Backend API service, AI-enabled app, Browser extension MV3, Existing codebase maintenance) plus the optional Zalo Smart Scheduler planning/composition pilot without building Zalo product code or placing Zalo selectors/assumptions inside any reusable `skills/` file.
3. Fold in Phase 8 non-blocking polish cleanly: update `docs/DISTRIBUTION.md` (`package.json L33` ref & post-`README.md` `114`-entry tarball audit) and move `subStat?.isSymbolicLink()` ahead of `references` skip in `src/installer/validate-target.mjs` (covered by an automated regression check in `tests/pilot-scenarios.test.mjs`).
4. All Gate C criteria verified honestly (exact 27 distinct V1 skills / 30 capabilities, zero V2/V3 skills, zero Harness Core edits, `"private": true` preserved, zero remote pushes, honest `CONDITIONAL_READY` classification), and `npm run validate`, `npm run check`, `npm test`, `bash init.sh`, `bash tools/audit-harness.sh .`, `bash tools/ci-verify.sh`, and `npx harness verify --json` all exit `0`.

## Planned Files
- `plans/phase-9-pilot-readiness.md` (new)
- `README.md` (new)
- `docs/AUTHORING_GUIDE.md` (new)
- `docs/TROUBLESHOOTING.md` (new)
- `docs/PILOT_SCENARIOS.md` (new)
- `docs/DISTRIBUTION.md` (modified: Phase 8 non-blocking line-ref & README tarball count update)
- `src/installer/validate-target.mjs` (modified: Phase 8 non-blocking symlink check before `references` skip)
- `tests/pilot-scenarios.test.mjs` (new)
- `feature_list.json` (modified: evidence record)
- `loop-state.md` (modified: Maker-Checker submission log)
- `evaluation-request.md` (transient handoff artifact)

## Out of Scope
- Implementing Zalo Smart Scheduler application/extension code or embedding Zalo selectors/endpoints inside any reusable AntiKit skill.
- Implementing V2/V3 backlog skills or promoting untested/unverified skills past `STATIC_VALIDATED` / `DOCS_VERIFIED` / `NOT_RUN`.
- Modifying Antigravity Harness Core, removing `"private": true`, publishing packages, or running `git push` (blocked pending explicit human Gate C authorization).
