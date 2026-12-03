# Feature Plan — phase-8-minimal-installer

## Objective
Implement a minimal, zero-dependency ESM installer (`src/installer/` + `bin/antikit.mjs`) for Google Antigravity workspaces (Standalone and Harness V2 profiles), verify distribution independence from the development-only `antigravity-harness` `devDependency` (`package.json` + `docs/DISTRIBUTION.md`), and validate all security, idempotency, conflict-preservation, and atomic rollback guarantees via automated tests.

## Acceptance Criteria
1. `src/installer/` modules (each `< 200` lines, pure ESM, named exports only, pure LF, zero external runtime dependencies, zero `any`) and `bin/antikit.mjs` support `list`, `plan` / `--dry-run`, `install` (`--target`, `--profile standalone|harness`, `--bundles`, `--skills`, `--conflict`), and `validate` using flattened `.agents/skills/<skill-id>/` and SHA-256 `.agents/.antikit-manifest.json`.
2. Installer strictly enforces path traversal rejection, destination containment, symlink and Windows junction rejection, manifest integrity, user-modified file preservation (`preserve-user-skip` and `preserve-user-sidecar` via `.agents/.antikit-conflicts/`), protected Harness path refusal, `activeReviewGuard` checks (`.harness/runtime-state.json` and `feature_list.json`), standalone `LICENSE.txt`/`NOTICE.txt` preservation, idempotency, atomic rollback on partial failure, and zero script or network execution.
3. `tests/installer.test.mjs` and `tests/installer-security.test.mjs` (each `< 200` lines, pure LF) verify fresh install, repeated idempotent install, deduplicated `core + security` install, user-edit conflict skip/sidecar, malformed manifest rejection, path traversal, Windows junction/symlink escape, protected Harness target, `activeReviewGuard` refusal, partial-failure rollback, standalone target without Harness, and CLI end-to-end behavior.
4. `package.json` (`bin`, `files` excluding `skills/harness-creator/**`, zero runtime `dependencies`, `"private": true`), `scripts/verify-repo.mjs` (`bin/` line-limit enforcement), `docs/DISTRIBUTION.md` (lockfile/fresh-checkout & `npm pack --dry-run` audit), and all mandatory Harness gates exit `0` without modifying Harness Core or publishing.

## Planned Files
- `plans/phase-8-minimal-installer.md` (new)
- `src/installer/safety.mjs` (new)
- `src/installer/resolve.mjs` (new)
- `src/installer/manifest.mjs` (new)
- `src/installer/plan.mjs` (new)
- `src/installer/engine.mjs` (new)
- `src/installer/validate-target.mjs` (new)
- `src/installer/index.mjs` (new)
- `bin/antikit.mjs` (new)
- `package.json` (modified)
- `scripts/verify-repo.mjs` (modified)
- `docs/DISTRIBUTION.md` (new)
- `tests/installer.test.mjs` (new)
- `tests/installer-security.test.mjs` (new)
- `feature_list.json` (modified: evidence record)
- `loop-state.md` (modified: Maker-Checker submission log)
- `evaluation-request.md` (transient handoff artifact)

## Out of Scope
- Modifying Antigravity Harness Core (`node_modules/antigravity-harness`, `init.sh`, `tools/audit-harness.sh`, `tools/ci-verify.sh`).
- Public release, `npm publish`, removing `"private": true`, or remote Git operations (Decision B9).
- Implementing V2/V3 skills, root `README.md`, or Phase 9 pilot docs (handled in `phase-9-pilot-readiness`).
