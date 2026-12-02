# Phase 0 (Gate A Reconciled): Antigravity and Harness Compatibility Report

> Status tags: `VERIFIED` (docs/code) | `RUNTIME_VERIFIED` | `ASSUMPTION` | `PROPOSED` | `UNKNOWN` | `NOT_RUN`
> Sources: Live `https://antigravity.google/docs/{skills,customization-discovery,plugins,rules}.md`, built-in `agy-customizations` & `antigravity-guide` skills, `https://agentskills.io/specification.md`, and `node_modules/antigravity-harness` v2.0.0.

## 1. Antigravity Skill Discovery Specification (`VERIFIED` via Official Docs)
| Capability | Official Verified Behavior | Evidence Source |
|------------|----------------------------|-----------------|
| Workspace skill root | `<workspace-root>/.agents/skills/<skill-name>/SKILL.md` (backward-compatible legacy `.agent/skills/`, `_agents/skills/`, `_agent/skills/`) | `antigravity.google/docs/skills.md`, `customization-discovery.md` |
| Personal / Global root | `~/.gemini/config/skills/<skill-name>/SKILL.md` (shared by App, CLI, IDE; legacy IDE/CLI fallback paths documented) | `antigravity.google/docs/skills.md`, `customization-discovery.md` |
| Plugin skill root | `.agents/plugins/<plugin>/skills/<skill-name>/SKILL.md` or `~/.gemini/config/plugins/<plugin>/skills/` (namespaced `<plugin>:<skill>`) | `antigravity.google/docs/plugins.md`, `customization-discovery.md` |
| Discovery manifest | `.agents/skills.json` (`entries[]`, `inherits[]`, `include_only[]`, `exclude[]`); scans directories **one level deep**; wildcards **not** supported; `~` not expanded | `antigravity.google/docs/customization-discovery.md` |
| Scan depth | Strictly **one level deep** inside `skills/`. Nested category paths like `.agents/skills/backend/fastapi/SKILL.md` are **skipped** unless flattened or listed in `.agents/skills.json` `include_only` | `antigravity.google/docs/customization-discovery.md` |
| Precedence order | 1. Repo personal dir (`.gemini/config.json`) > 2. Workspace `.agents/` & manifests > 3. Global `~/.gemini/config/` > 4. Built-in skills (CLI `~/.gemini/skills/` overrides all) | `antigravity.google/docs/customization-discovery.md` |
| Required frontmatter | `description` required by Antigravity (`name` optional, defaults to dir name); Agent Skills Spec requires both `name` (1-64 chars, `a-z0-9-`, matches dir name) and `description` (1-1024 chars) | `antigravity.google/docs/skills.md`, `agentskills.io/specification.md` |
| Supported subdirs | `references/`, `scripts/`, `examples/`, `resources/` (Antigravity docs) and `assets/` (Agent Skills Spec); keep references one level deep from `SKILL.md` | `antigravity.google/docs/skills.md`, `agentskills.io/specification.md` |
| Activation modes | Autonomous model decision from `name` + `description`, or manual `/<skill-name>` slash command (App & CLI; CLI supports `/skills reload`) | `antigravity.google/docs/skills.md`, `customization-discovery.md` |

## 2. Antigravity Runtime Limits & Context-Efficiency Dimensions (`VERIFIED` Docs / `PROPOSED` Metrics)
| Constraint | Verified Platform Limit | AntiKit Context-Efficiency Dimension |
|------------|-------------------------|--------------------------------------|
| Per-read file ceiling | **800 lines** or **46,080 bytes** (45 KiB) | Keep `SKILL.md` and each `references/*.md` `< 500` lines and `<= 20,000` bytes for guaranteed single-read ingestion |
| Preloaded body limit | **24,000 bytes** (truncated from bottom; `agy plugin validate` warns) | Enforce `<= 20,000` bytes hard cap on `SKILL.md` bodies; target `<= 250` lines (prefer `< 200` when lossless) |
| Shared customization budget | **20,000 tokens** shared by all active skills (`name` + path + `description`), subagents, workflows, and MCP tools (overflow evicts largest descriptions to name-only) | Track **6 distinct metrics**: (1) installed skill count, (2) discovery metadata size, (3) active skill description tokens (`<= 350`-char target), (4) loaded `SKILL.md` content, (5) loaded references, (6) total effective context consumption |

Reducing skill count alone does **not** guarantee lower effective context usage if descriptions or always-loaded bodies grow; progressive disclosure and selective bundle installation govern effective context.

## 3. Harness V2 Integration, Line Limits & Security Boundaries (`VERIFIED`)
1. **Directory Non-Collision**: Harness V2 (`init.sh`, `tools/audit-harness.sh`) checks root `skills/*/SKILL.md` (`skills/harness-creator/SKILL.md`), while Antigravity scans `.agents/skills/*/SKILL.md`. Flattening installed AntiKit skills into `<target>/.agents/skills/<skill-id>/` avoids all collision with zero Harness Core changes.
2. **Evaluation Directory Isolation**: `node_modules/antigravity-harness/dist/src/shared/snapshot-hash.js` excludes root `evaluations/**` from `snapshotHash`. AntiKit therefore stores skill behavioral evaluation assets under snapshot-bound `evals/` rather than inside Harness's `evaluations/`.
3. **Line-Limit Policy Alignment**: `tools/audit-harness.sh` enforces `< 200` lines only on 15 core Harness files; AntiKit keeps all repo source/test/script/plan/research/`docs/*.md` `< 200` lines while applying the AntiKit Skill Content Policy (`<= 250` target, `< 500` lines & `<= 20,000` bytes hard cap) strictly to `skills/<bundle>/<skill-id>/SKILL.md` with zero Harness Core modifications.
4. **Snapshot & Scope Safety**: `snapshot-hash.js` hashes `.agents/**`, so installing AntiKit skills into a Harness-governed repo MUST occur between feature runs (never after `harness submit` while `awaiting_review`), or be explicitly declared in the active feature plan.
5. **Security Boundary Distinction**: Markdown skill instructions, negative triggers, and frontmatter are **advisory behavioral guidance**, NOT trusted security enforcement. Enforcement relies on static validation, Harness V2 runtime gates, human authorization, and OS-level isolation.

## 4. Compatibility Status & Early Phase 3 Live Runtime Validation (`UNKNOWN` / `NOT_RUN` Until Phase 3)
| Area | Current Status | Evidence / Phase 3 Live Validation Plan |
|------|----------------|-----------------------------------------|
| Antigravity paths, frontmatter, byte/token budgets | `VERIFIED` (docs) | Fetched live `antigravity.google/docs/{skills,customization-discovery,plugins,rules}.md` (2026-12-02) |
| Agent Skills Open Standard compliance | `VERIFIED` (docs) | Fetched live `agentskills.io/{specification,best-practices,evaluating-skills}.md` (2026-12-02) |
| Harness V2 runtime invariants & isolation | `VERIFIED` (code) | Inspected `node_modules/antigravity-harness/dist/src/**`; executed `init.sh`, `audit-harness.sh`, `ci-verify.sh`, `harness gate` |
| Live `.agents/skills/` discovery, activation, negative activation, reference resolution, progressive disclosure, Windows paths, Harness interaction, standalone vs Harness usage | `UNKNOWN` / `NOT_RUN` | **Early Phase 3 Validation**: Explicit 10-point live procedure defined in Phase 2C (`docs/RUNTIME_VALIDATION_PLAN.md`) and executed in Phase 3 on the 3 representative skills (`project-ideation`, `fastapi`, `code-review`) when Antigravity runtime is accessible |
| `allowed-tools` experimental frontmatter enforcement | `UNKNOWN` | Not in Antigravity's supported frontmatter table; never rely on it for security |
| DeepSeek / multi-model behavioral pilot | `NOT_RUN` | Defined in Phase 2C (`docs/EVALUATION.md`) and executed as an early lightweight pilot in Phase 3 when model access is available; otherwise reported honestly as `NOT_RUN` or `BLOCKED` |
