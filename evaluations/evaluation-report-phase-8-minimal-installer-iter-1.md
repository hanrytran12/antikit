# Independent Evaluation Report — phase-8-minimal-installer (Iteration 1)

## Verdict: PASS

- **Feature ID**: `phase-8-minimal-installer`
- **Feature Name**: Phase 8: Safe Zero-Dependency Minimal Installer & Distribution Independence
- **Run ID**: `run-20261203070559-a9752f80`
- **Iteration**: `1` (`phase-8-minimal-installer-iter-1`)
- **Evaluated At**: `2026-12-03T07:22:00.000Z`
- **Evaluated By**: Independent fresh-context Evaluator (`evaluator`)
- **Bound Snapshot Hash**: `sha256:24b591c69d518c03c0d5bdf13943516640a429889fa73a6c804a95f1ed4ce67f` (`fileCount: 213`)
- **Git Head**: `c34cb021131c4821dc31b231237f9b75f5f79819`
- **Record Path**: `evaluations/evaluation-record-phase-8-minimal-installer-iter-1.json`
- **Rubric Average**: `4.89 / 5.00` (min score `4`, Evidence Quality `5` / `SPECIFIC`, `0` blocking issues, `0` automatic FAIL conditions)

## 1. Binding, Scope & Integrity Verification

- `npx harness snapshot --json` matched the handoff binding and `evaluation-request.md` verbatim (`sha256:24b591c69d518c03c0d5bdf13943516640a429889fa73a6c804a95f1ed4ce67f`, `fileCount: 213`, `gitHead: c34cb021131c4821dc31b231237f9b75f5f79819`).
- `git rev-parse HEAD` returned `c34cb021131c4821dc31b231237f9b75f5f79819`.
- `npx harness verify --json` returned `valid: true`, `issues: []`, `activeFeatureId: "phase-8-minimal-installer"`, `activePhase: "awaiting_review"`.
- `npx harness scope-check --json` returned `inScope: true`, `violations: []`, `approvedExpansions: []` across all `19` checked files.
- Verified zero modifications to Harness Core (`init.sh`, `tools/`, `AGENTS.md`, `ANTIGRAVITY.md`, `.github/`), zero edits to historical `evaluations/*`, `"private": true` preserved in `package.json`, and zero remote pushes or publishing operations.

## 2. Independent Verification Commands

| Command | Exit | Result Summary |
|---------|------|----------------|
| `npx harness snapshot --json` | `0` | Matched `sha256:24b591c69d518c03c0d5bdf13943516640a429889fa73a6c804a95f1ed4ce67f`, `fileCount: 213`, `gitHead: c34cb021131c4821dc31b231237f9b75f5f79819` |
| `npx harness verify --json` | `0` | `valid: true`, `issues: []`, `activeFeatureId: phase-8-minimal-installer`, `activePhase: awaiting_review` |
| `npx harness scope-check --json` | `0` | `inScope: true`, `violations: []` across `19` checked files |
| `npm run validate` | `0` | `[OK] AntiKit validation passed (27 skills, 7 bundles, 2 profiles, 28 scenarios, 0 issues).` |
| `npm run check` | `0` | `[OK] Repository static check passed (259 files inspected, 0 issues).` |
| `npm test` | `0` | `45/45` pass (`0` fail, `0` skipped, `8807.2048ms`) including all `11` installer & security tests |
| `npm pack --dry-run --json` | `0` | `entryCount: 113`, `bundled: []`, `27` `SKILL.md`, `12` `LICENSE.txt`, `12` `NOTICE.txt`, `0` `harness-creator`/`.harness`/`evaluations`/`tests` |
| `bash init.sh` | `0` | `Passed: 27 \| Failed: 0 \| Skipped: 1 \| N/A: 0` (`Result: PASSED`) |
| `bash tools/audit-harness.sh .` | `0` | `Passed: 35 \| Failed: 0` (`Audit Result: PASSED`, `skills/ contains 1 skill(s)`) |
| `bash tools/ci-verify.sh --static .` | `0` | `Passed: 12 \| Failed: 0` |
| `bash tools/ci-verify.sh --state .` | `0` | `Passed: 2 \| Failed: 0` |

## 3. Code Hygiene, Line/Byte Counts & Packaging Audit

- Measured disk counts matched `evaluation-request.md` verbatim, all pure LF (`hasCr: false`) and `< 200` lines:
  - `src/installer/safety.mjs` (`187`L, `7,775`B), `src/installer/resolve.mjs` (`188`L, `6,426`B), `src/installer/manifest.mjs` (`152`L, `6,370`B), `src/installer/plan.mjs` (`127`L, `4,370`B), `src/installer/engine.mjs` (`110`L, `4,675`B), `src/installer/validate-target.mjs` (`105`L, `4,397`B), `src/installer/index.mjs` (`23`L, `607`B), `bin/antikit.mjs` (`140`L, `5,299`B).
  - `package.json` (`35`L, `822`B), `scripts/verify-repo.mjs` (`98`L, `3,721`B), `docs/DISTRIBUTION.md` (`36`L, `4,122`B), `plans/phase-8-minimal-installer.md` (`34`L, `3,252`B), `tests/installer.test.mjs` (`171`L, `7,974`B), `tests/installer-security.test.mjs` (`195`L, `9,116`B).
- Static AST/regex scan across all `27` `.mjs` files (`src/`, `bin/`, `scripts/`, `tests/`): `0` default exports, `0` `any` annotations, `0` circular imports, `0` external non-`node:` dependencies, and `0` `child_process`/`node:http`/`node:https`/`fetch()`/`require()` calls in `src/installer/` and `bin/antikit.mjs`.
- `package.json` preserves `"private": true`, declares `"bin": { "antikit": "./bin/antikit.mjs" }`, omits `dependencies`, and excludes `!skills/harness-creator/**`. `package-lock.json` L13 (`git+ssh://...#7722428...`) and `antigravity-harness` `devDependencies` separation are accurately documented in `docs/DISTRIBUTION.md`.

## 4. Independent Adversarial Probes (Isolated `os.tmpdir()` Workspaces, Cleaned Up)

1. **Path Traversal & Target Validation**: Rejected `../x`, `a/../../b`, `./rel`, `C:/x`, `d:\x`, `\\srv\share`, NUL bytes, leading/trailing spaces, non-existent target dir, and file-as-target-dir.
2. **Windows Junction / Symlink Escape Defense**: Rejected junctions/symlinks at `.agents`, `.agents/skills`, `.agents/skills/<skill>/references` (both install and tracked `validateTarget`), `.agents/.antikit-conflicts` during sidecar writes, and `.agents/skills/evil-link` in `validateTarget`; `outside` target dir remained empty.
3. **Manifest Integrity**: Failed closed on `[]`, unsupported `schemaVersion`, wrong `toolkitName`, non-`.agents/skills` `installRoot`, invalid `profile`, traversal in `installedBundles` or `skills` keys, `C:/x` `canonicalPath`, empty `files`, and non-SHA-256 digests across both `installSkills` and `validateTarget`.
4. **Conflict Preservation, 2-Level Nesting & Legal Files**: Verified repeated `preserve-user-sidecar` writes preserve custom user `SKILL.md`, all-unmanaged collisions omit empty skill entries cleanly so manifest remains valid, `validateTarget` rejects missing `LICENSE.txt` on ADAPT skills (`code-review`) and nested 2-level `.agents/skills/backend/fastapi/SKILL.md`.
5. **Harness Guards & Live Repo Refusal**: Verified `activeReviewGuard` blocks all 4 phases (`awaiting_review`, `under_review`, `quality_gate`, `checkpointed`), corrupt `.harness/runtime-state.json` and `feature_list.json`, case-insensitive Windows protected paths (`agents.md`, `.HARNESS/lock.json`), live `node bin/antikit.mjs plan --target d:\antikit --profile harness --bundles core --json` (exit `1`), and clean non-review Harness fixture installs leaving `AGENTS.md` untouched.
6. **Standalone Live CLI Invocation**: Executed `node d:\antikit\bin\antikit.mjs` from an isolated `os.tmpdir()` directory with zero Harness files across `--help`, `list --json` (`27` skills), `plan --target . --bundles core,security,backend,browser-extension --json` (`18` skills, `security-review` deduplicated, zero `.agents` writes), `install`, repeated idempotent `install` (`writesPerformed: 0`, `manifestUpdated: false`), `validate --strict-hashes` (`intact: true`, failing exit `1` after drift), and invalid arg errors (exit `1`).

## 5. Rubric Scores

| Criterion | Score | Notes |
|-----------|-------|-------|
| 1. Build & Compile | 5 | `validate`, `check`, `test` (`45/45`) pass; `27` `.mjs` files pure LF, `< 200`L, `0` default exports/`any`/cycles/external deps |
| 2. Harness Completeness | 5 | All 6 subsystems pass (`init` `27/0/1-skip`, `audit` `35/0`, `ci` `12/0` & `2/0`, `verify` valid); 12 Harness paths + `activeReviewGuard` enforced |
| 3. Documentation Quality | 4 | Clear `< 200`L pure-LF `docs/DISTRIBUTION.md` & plan; minor stale `package.json L17` -> `L33` ref in `docs/DISTRIBUTION.md` L22 |
| 4. State Management | 5 | Valid Harness state + `.agents/.antikit-manifest.json` integrity, atomic rollback, and strict hash verification |
| 5. Verification Mechanisms | 5 | `11` functional/security tests (`tests/installer*.test.mjs`), `npm pack --dry-run` (`113` entries), and `6+` isolated adversarial probe suites pass |
| 6. Scope Control | 5 | `scope-check` `inScope: true` (`19` files, `0` violations), `"private": true`, `0` Harness Core edits, `0` V2/V3 skills, `0` publishes |
| 7. Session Lifecycle | 5 | Exact bound snapshot (`sha256:24b591c6...`, `213` files, `c34cb021...`), clean transitions, `0` tmpdir leftovers |
| 8. Maker-Checker Loop | 5 | Fresh-context Evaluator isolation, sanitized handoff packet, immutable Iter-1 artifacts, strict `npx harness gate` |
| 9. Evidence Quality | 5 | `SPECIFIC` — exact file paths, measured lines/bytes, `11` verbatim test names, and verbatim hashes/outputs 100% reproduced |
| **Average** | **4.89** | **PASS** — `0` blocking issues, `2` non-blocking notes, `0` automatic FAIL conditions |

## 6. Issues

### Blocking Issues
- None.

### Non-Blocking Notes
1. `docs/DISTRIBUTION.md` (line `22`): References `package.json L17` for `devDependencies["antigravity-harness"]`, which shifted to line `33` after adding `"bin"` and `"files"` to `package.json` (minor wording drift only; update during Phase 9).
2. `src/installer/validate-target.mjs` (line `34`): `if (sub.name === "references") continue;` runs before checking `subStat?.isSymbolicLink()`. While `installSkills()` and tracked `validateTarget()` files reject `references/` junctions, checking `subStat?.isSymbolicLink()` before skipping `references` would also catch an unmanaged or empty symlinked `references/` folder.
