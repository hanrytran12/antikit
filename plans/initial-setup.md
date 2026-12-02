# Feature Plan: initial-setup

## Goal
Configure minimal, zero-dependency baseline verification (`check` and `test` scripts), align `docs/PRODUCT.md` and `docs/ARCHITECTURE.md` with AntiKit's Phase 0-1 mission and Harness separation, and register the Phase 0-1 research feature in `feature_list.json` so all mandatory Harness gates pass before Gate A research work begins.

## Acceptance Criteria
1. `package.json` defines passing non-placeholder `check` and `test` scripts using Node.js 22 built-ins without unnecessary runtime dependencies.
2. `docs/PRODUCT.md` and `docs/ARCHITECTURE.md` accurately reflect AntiKit's mission, non-goals, strict Antigravity/Harness/AntiKit responsibility boundaries, and approval-gated roadmap (marking unapproved design elements as `PROPOSED`).
3. `bash init.sh`, `bash tools/audit-harness.sh .`, `bash tools/ci-verify.sh --static .`, `bash tools/ci-verify.sh --state .`, and `npx harness verify --json` all exit `0`.
4. All created/modified scripts, tests, and docs use pure LF endings and stay strictly `< 200` lines.

## Planned Files
- `plans/initial-setup.md`
- `package.json`
- `scripts/verify-repo.mjs`
- `tests/repo-baseline.test.mjs`
- `docs/PRODUCT.md`
- `docs/ARCHITECTURE.md`
- `feature_list.json`

## Implementation Notes
- Do not modify `node_modules/antigravity-harness` or any Harness Core internals.
- Do not initialize or commit to git without human authorization; validate scope via `npx harness scope-check --files ... --json`.
- Keep all baseline tests genuine (both positive and negative test cases for JSON validity, CRLF detection, and line-length bounds).
