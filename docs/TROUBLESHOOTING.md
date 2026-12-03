# AntiKit Troubleshooting Guide

Concise diagnosis and resolution steps for common installation, Harness governance, Antigravity discovery, and Windows/cross-platform issues.

## 1. Installer Blocked by `activeReviewGuard`
- **Symptom**: `Active Harness review guard blocked installation: activeRun.phase='awaiting_review'` or `feature '<id>' is 'pending-review'`.
- **Cause**: Under `--profile harness`, writing into `.agents/skills/` while an independent Evaluator review is pending or active would change the repository SHA-256 snapshot and cause `ERR_SNAPSHOT_STALE`.
- **Fix**: Finish the active review gate (`npx harness gate`) or wait until `npx harness verify --json` reports `activePhase: "idle"` and zero `pending-review` features, then re-run `node bin/antikit.mjs install --profile harness ...`. Never bypass this guard during an active review.

## 2. User-Modified File Conflicts (`conflict-skip` / `conflict-sidecar`)
- **Symptom**: Installer reports `conflict-skip` or `conflict-sidecar`, or `antikit validate` warns `User-modified or drifted file`.
- **Cause**: AntiKit hashes every managed file in `.agents/.antikit-manifest.json` and refuses to overwrite user edits or pre-existing unmanaged skills.
- **Fix**:
  - Under `standalone` (`preserve-user-sidecar`), inspect the incoming copy in `.agents/.antikit-conflicts/<skill-id>/<file>` and merge manually into `.agents/skills/<skill-id>/<file>`.
  - Under `harness` (`preserve-user-skip`), re-run with `--conflict preserve-user-sidecar` if you want an incoming comparison copy written to `.agents/.antikit-conflicts/`.
  - To inspect strict drift programmatically, run `node bin/antikit.mjs validate --target <dir> --strict-hashes --json`.

## 3. Path Traversal, Symlink, or Windows Junction Rejection
- **Symptom**: `Symlink or junction rejected along path` or `Path traversal or empty segment rejected`.
- **Cause**: Every path segment from the target root through `.agents/skills/<skill-id>/` and `.agents/.antikit-manifest.json` is verified with `lstatSync` + `realpathSync` containment to prevent escaping the workspace root.
- **Fix**: Use a real, non-symlinked workspace directory and replace any symlinked `.agents/` or skill folders with regular directories before re-running `antikit install`.

## 4. Malformed `.agents/.antikit-manifest.json` or Nested Skill Layout
- **Symptom**: `Malformed JSON in .agents/.antikit-manifest.json` or `Nested 2-level skill directory rejected`.
- **Cause**: The installer fails closed on corrupt/tampered manifests, and Antigravity only scans 1 level deep under `.agents/skills/<skill-id>/SKILL.md`.
- **Fix**: Remove any stray nested `.agents/skills/<bundle>/<skill>/SKILL.md` directories, repair or back up and remove a corrupted `.agents/.antikit-manifest.json` (preserving any user-edited skills), then re-run `antikit plan` followed by `antikit install`.

## 5. `npm ci` Fails on Fresh Contributor Clone Without GitHub SSH Keys
- **Symptom**: `npm ci` fails fetching `git+ssh://git@github.com/hanrytran12/antigravity-harness.git`.
- **Cause**: `antigravity-harness` is a development-only `devDependency` pinned via SSH in `package-lock.json` (`docs/DISTRIBUTION.md`).
- **Fix**: Consumers and offline reviewers do not need `antigravity-harness` — run `npm ci --omit=dev` (or run `node bin/antikit.mjs`, `npm run validate`, `npm run check`, and `npm test` directly with Node.js `>= 22.0.0`). Contributors needing `npx harness` can configure GitHub SSH keys or rewrite `git+ssh://` to HTTPS locally.

## 6. Skill Not Discovered in Antigravity Desktop App
- **Symptom**: Installed skills do not activate or appear in Antigravity Desktop App.
- **Checks**:
  1. Run `node bin/antikit.mjs validate --target <dir>` to verify flattened `.agents/skills/<skill-id>/SKILL.md` layout (never 2 levels deep).
  2. Check total installed description tokens via `node bin/antikit.mjs plan ... --json` (`contextFootprint.estimatedDescriptionTokens`); install focused bundles rather than bulk-installing unused domains so total customizations stay comfortably below Antigravity's `20,000`-token budget.
  3. Follow the isolated scratch diagnostic checklist in `docs/MANUAL_NATIVE_VALIDATION.md`.

## 7. Windows CRLF or File Line-Limit Check Failures
- **Symptom**: `npm run check` or `npm run validate` fails with `CRLF detected` or `must be < 200`.
- **Fix**: Ensure `git config core.autocrlf false`, convert modified files to pure LF (`\n`), keep source/test/doc/script files strictly `< 200` lines, and keep `SKILL.md` files `< 500` lines and `<= 20,000` bytes.
