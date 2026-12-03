# Antigravity Harness V2 Integration and Security Boundary Specification

> Status: Harness V2 internals `VERIFIED` (`node_modules/antigravity-harness` v2.0.0); Integration rules `PROPOSED` (awaiting Gate B Approval).

## 1. Strict Governance Boundary (`VERIFIED`)
Antigravity Harness V2 owns **execution governance**; AntiKit owns **engineering knowledge**. AntiKit MUST NEVER:
- Modify Antigravity Harness Core (`node_modules/antigravity-harness`) or require Harness Core patches.
- Mutate `.harness/runtime-state.json`, `.harness/lock.json`, `.harness/events/**`, or immutable `evaluations/evaluation-*` artifacts.
- Set `feature_list.json` `status = "pass"` or bypass `npx harness gate` (only an independent fresh-context Evaluator may authorize `PASS`).
- Mutate root `AGENTS.md`, `ANTIGRAVITY.md`, `init.sh`, `tools/audit-harness.sh`, `tools/ci-verify.sh`, or `.github/workflows/harness-ci.yml`.
- Introduce competing lifecycle orchestrators, subagent loops, git-worktree mandates, or automatic `git commit`/`git push` instructions.

## 2. Directory Non-Collision & Snapshot Invariance (`VERIFIED`)
| Area | Harness V2 Owner | AntiKit Owner | Interaction Rule |
|------|------------------|---------------|------------------|
| Repo-root skills check | `skills/harness-creator/SKILL.md` (`init.sh` & `audit-harness.sh` check `skills/*/SKILL.md`) | Consumer installs go to `<target>/.agents/skills/<skill-id>/` | Zero file collision; Harness root `skills/` stays untouched |
| Evaluation artifacts | `evaluations/evaluation-{report,record}-*` (excluded from `snapshotHash` by `snapshot-hash.js`) | `evals/{scenarios,rubrics,reports}/` (included in `snapshotHash`) | Complete directory separation; AntiKit evals stay snapshot-bound |
| Line-limit checks | `tools/audit-harness.sh` checks `< 200` lines on 15 core Harness files | `scripts/verify-repo.mjs` checks `< 200` lines on `docs/research/scripts/src/tests/plans`; Skill Standard caps `SKILL.md` at `< 500` lines & `<= 20,000` bytes | Zero policy conflict and zero Harness Core modifications |
| Snapshot hashing | `snapshot-hash.js` hashes `.agents/**`, `skills/**`, `evals/**` | Future installer writes `.agents/skills/` and `.agents/.antikit-manifest.json` | Never install/update AntiKit skills after `harness submit` while `awaiting_review`/`under_review`/`quality_gate` (would cause `ERR_SNAPSHOT_STALE`) |

## 3. Five-Layer Security Boundary Model (Mandatory Distinction)
Skill Markdown instructions, negative triggers, and YAML frontmatter are **advisory behavioral guidance**, NOT a trusted security enforcement mechanism. AntiKit explicitly distinguishes five security layers:
1. **Advisory Instructions (Untrusted / Best-Effort)**: `SKILL.md`, `references/*.md`, negative triggers, and frontmatter descriptions guide model reasoning but can be ignored or prompt-injected; never claim they enforce security.
2. **Static Validation (Deterministic Pre-Execution Checks)**: `scripts/verify-repo.mjs` and future `src/validator/` enforce schema validity, pure LF, byte/line caps, SPDX license allowlists, provenance SHAs, and ban unsafe instruction patterns (`curl | sh`, `Invoke-Expression`, `npx --yes` auto-installs, `AGENTS.md` mutation).
3. **Runtime Governance Enforcement (Harness V2)**: `antigravity-harness` enforces single-feature locking, dependency checks, `plans/<feature-id>.md` scope checks, SHA-256 snapshot binding, independent Evaluator separation, and bounded retries.
4. **Human Authorization (Final Authority)**: Explicit human approval governs Gate A–C transitions, scope expansions, security/auth modifications, VCS pushes/releases, and external script/package execution.
5. **OS-Level & Process Isolation**: Filesystem permissions, sandboxed tool boundaries, container/process isolation, and path-containment (`realpathSync` + `lstatSync`) enforce hard system security.

## 4. Mandatory Security Controls for Future Executable Components (Phase 3 / Phase 8)
Every future validator, manifest tool, or installer module under `src/` MUST implement and unit-test:
- **Path traversal rejection** (`..`, absolute paths, Windows drive letters, UNC paths, NUL bytes).
- **Symlink & Windows junction rejection** (`lstatSync` / `realpathSync` verification on every path segment).
- **Destination containment** (canonical target strictly inside allowed install root before write/delete).
- **SHA-256 manifest integrity** & **user-modified file preservation** (refuse overwrite if current hash != manifest hash).
- **Untrusted upstream isolation** & **zero unauthorized script execution** (never run downloaded or upstream shell/Node/Python scripts automatically).

## 5. Conflict Resolution Hierarchy
When instructions conflict across layers or composed skills, agents resolve strictly in descending priority:
1. Platform and safety constraints
2. Human-approved project requirements and explicit authorization
3. Antigravity Harness V2 governance and approved active feature scope
4. Project-specific engineering conventions
5. Task-specific AntiKit skill instructions
6. General recommendations and optional best practices

If a conflict cannot be resolved cleanly within this hierarchy, stop the affected action and report the conflict explicitly to the human.
