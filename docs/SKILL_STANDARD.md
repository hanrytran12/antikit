# AntiKit Skill Standard

> Status: `PROPOSED` (Phase 2 Specification awaiting Gate B Approval; aligned to live `antigravity.google/docs/skills.md` and `agentskills.io/specification.md`).

## 1. Canonical Directory Layout
Every distinct AntiKit skill has exactly one canonical source directory:
```text
skills/<owner-bundle>/<skill-id>/
  SKILL.md                 # Required: concise activation frontmatter + core workflow/guidance
  references/              # Optional: deep on-demand technical docs (1 level deep only)
  templates/               # Optional: copyable output/artifact templates (1 level deep)
  examples/                # Optional: concrete worked examples (1 level deep)
  assets/                  # Optional: non-executable supporting files (1 level deep)
  scripts/                 # Optional: deterministic local helpers ONLY when strictly justified
  LICENSE.txt              # Required when adapted/reused from an upstream component (license text)
  NOTICE.txt               # Required when upstream notices, attribution, or modification statements apply
```
- Per Decision B3, `LICENSE.txt` (upstream license text) and `NOTICE.txt` (upstream copyright, attribution, modification notices) serve distinct legal roles and are **never** treated as interchangeable; a reused or adapted skill may require **both**, and standalone installation preserves both inside `.agents/skills/<skill-id>/`.
- `<skill-id>` must be lowercase kebab-case (`^[a-z0-9]+(?:-[a-z0-9]+)*$`, `1..64` chars) and match frontmatter `name`.
- Subdirectories are created **only** when needed (no empty placeholder folders). All references must stay **one level deep** from `SKILL.md` using forward-slash relative paths (`references/foo.md`).
- Installation into consumer projects flattens `<owner-bundle>/<skill-id>/` into `<target>/.agents/skills/<skill-id>/` because Antigravity scans `.agents/skills/` strictly one level deep (`VERIFIED`).

## 2. Frontmatter Contract
Supported fields follow Antigravity official docs (`name`, `description`) and Agent Skills Spec:
```yaml
---
name: fastapi
description: Build and review production FastAPI services using Pydantic v2, async/sync safety, Depends() DI, lifespan hooks, and httpx tests. Use when implementing or reviewing FastAPI endpoints. Don't use for Django, Flask, or generic REST spec design without FastAPI.
---
```
- **`name`** (required): Exact match to `<skill-id>` directory name.
- **`description`** (required): Third-person, concrete activation triggers **plus** explicit `"Don't use for..."` negative trigger clause.
  - **Recommended target**: `<= 350` characters (protects Antigravity's shared 20,000-token customization budget).
  - **Hard static cap**: `<= 1,024` characters (Agent Skills Spec ceiling).
- **Optional fields**: `license` and minimal `metadata` are permitted only when accurate; never duplicate full registry fields into frontmatter.
- **Forbidden security reliance**: Never rely on experimental `allowed-tools` frontmatter for security enforcement (`UNKNOWN` runtime support in Antigravity).

## 3. Size Caps, Progressive Disclosure & Context Efficiency
- **`SKILL.md` Body**:
  - **Target**: `<= 250` lines (prefer `< 200` lines whenever lossless).
  - **Hard cap**: `< 500` lines AND `<= 20,000` bytes (stays safely below Antigravity's verified 24,000-byte preload truncation and 800-line / 46,080-byte per-read ceiling).
- **Each `references/*.md` File**: Target `<= 250` lines; hard cap `< 500` lines AND `<= 20,000` bytes for guaranteed single-read ingestion.
- **Explicit Load Triggers**: Every supporting reference must be linked from `SKILL.md` with an explicit condition (`"Read references/async-and-dependencies.md only when designing async endpoints, background tasks, or Depends() lifecycles"`). Never force upfront reading of all references on trivial tasks.
- **Line Endings & Encoding**: Pure UTF-8, LF (`\n`, zero CR bytes), trailing newline.

## 4. Required Structure by Primary Skill Type
Every skill declares one primary type (`PROCESS`, `KNOWLEDGE`, or `EVALUATION`) and includes clear sections:
1. **Scope & Composition**: What the skill owns, what it composes with, and explicit out-of-scope boundaries.
2. **Type-Specific Core**:
   - **`PROCESS`**: Ordered decision/execution workflow, entry/exit conditions, explicit stop/approval gates (e.g., `project-ideation` stops before coding), and structured handoff outputs.
   - **`KNOWLEDGE`**: Stack/domain invariants, explicit engineering decision rules, practical implementation patterns, and concrete anti-patterns/failure modes.
   - **`EVALUATION`**: Severity taxonomy, evidence-backed rubric, false-positive verification rules, read-only audit boundary, and required output report format.
3. **Verification & Evidence Requirements**: Exact checks/artifacts required before claiming completion (rejecting vague claims like `"looks good"`).
4. **Harness & Safety Boundaries**: Statement that the skill provides advisory guidance, respects active Harness scope, never self-authorizes feature `PASS`, and never auto-commits or executes unauthorized network/shell actions.

## 5. Research-Driven `AUTHOR` & Permissive `REUSE` Rules
- **Research-Driven `AUTHOR` (Mandatory)**: Independently authored skills MUST NOT be generic prose from model memory. Every `AUTHOR` skill must cite:
  1. Verified official technical documentation URLs and inspected version/revision dates.
  2. Explicit engineering trade-offs and decision criteria.
  3. Practical, non-trivial implementation guidance.
  4. Concrete common failure modes and edge cases.
  5. Objective verification guidance and clearly stated assumptions.
- **Permissive `REUSE` (Explicitly Permitted)**: When an upstream skill satisfies AntiKit's standard, permissive license allowlist, Antigravity compatibility, and Harness non-interference without defects, classify it as `REUSE` verbatim. Never force artificial edits merely to relabel a skill as `ADAPT`.
- **Forbidden Content**: Model-specific prompts/IDs (e.g., hardcoded DeepSeek/Claude/GPT defaults), Claude/Codex/Cursor tool names (`AskUserQuestion`, `WebFetch`, `CLAUDE.md`, `${selection}`), compiled binaries, telemetry, silent `npx --yes` / `curl | sh` auto-downloads, root `AGENTS.md` mutation, or competing lifecycle orchestrators.
