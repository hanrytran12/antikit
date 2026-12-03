# AntiKit Skill Authoring Guide

Concise step-by-step workflow for adding or updating a skill in AntiKit without violating `docs/SKILL_STANDARD.md`, licensing obligations, or Antigravity context budgets.

## 1. Before You Author
1. **Check the Catalog First**: Inspect `research/skill-inventory.json` and `registry/skills.json` to confirm the capability does not duplicate an existing skill or an absorbed capability reference (e.g., `content-script` belongs under `browser-extension-development/references/`).
2. **Verify Licensing & Provenance (`docs/LICENSING.md`)**:
   - **Original (`AUTHOR`)**: Ground strictly in verified official documentation (live HTTP `200` URLs), license under `Apache-2.0`, set `origin.originType = "ORIGINAL"`.
   - **Adapted (`ADAPT`)**: Only use verified permissive upstream sources (never `LICENSE_BLOCKED` repos such as `vercel-labs/agent-skills` under Decision A2). Pin exact upstream commit SHA in `registry/skills.json` and place verbatim upstream `LICENSE.txt` **and** `NOTICE.txt` inside the skill directory (Decision B3), plus update root `NOTICE` and `THIRD_PARTY_LICENSES.md`.

## 2. Directory Layout & Hard Budgets
Create `skills/<owner-bundle>/<skill-id>/` using lowercase `kebab-case` and pure LF (`\n`, zero CR bytes):

```text
skills/<owner-bundle>/<skill-id>/
  SKILL.md                     # Required: < 500 lines, <= 20,000 bytes (< 24,000 preload cap)
  LICENSE.txt                  # Required for ADAPT/REUSE (verbatim upstream license)
  NOTICE.txt                   # Required for ADAPT/REUSE (copyright & modification notice)
  references/                  # Optional on-demand docs (max 1 directory level deep)
    <topic>.md                 # Forward-slash links only; explicit load trigger in SKILL.md
```

- **Frontmatter (`SKILL.md`)**: Include `name` (must match folder ID) and `description` (`<= 350` chars, stating both positive activation cues and negative non-triggers). Never include `allowed-tools` or non-Antigravity Claude-only fields.
- **Required Sections**: Purpose & Scope, When to Use / When NOT to Use (citing high-overlap sibling skills explicitly), Step-by-Step Workflow, Reference Loading Conditions (explicit conditions for every `references/*.md`), Output / Verification Contract, and Boundaries & Non-Interference.
- **Prohibited Content**: Zero `curl | sh`, `Invoke-Expression`, `npx --yes` auto-installs, hardcoded vendor model IDs (`gpt-4*`, `claude-*`, `gemini-*`, `deepseek-*`), project-specific DOM selectors, `AGENTS.md` mutations, or `feature_list.json` `status = "pass"` bypass instructions.

## 3. Register, Bundle & Author Evaluation Scenario
1. **Update `registry/skills.json`**: Insert the skill entry in deterministic alphabetical `id` order with **exact measured** `contextBudget` (`descriptionChars`, `skillLines`, `skillBytes`, `referenceCount`, `totalReferenceBytes`). Keep honest lifecycle defaults (`status: "STATIC_VALIDATED"`, `compatibility.antigravity: "DOCS_VERIFIED"`, `evaluation.behavioralStatus: "NOT_RUN"`) until live evidence exists.
2. **Update `bundles/<bundle-id>.json`**: Add the canonical `id` to `skills` (sorted). Shared references (like `security-review` in `core` + `security`) reference the single canonical directory without duplicating folders.
3. **Author `evals/scenarios/<skill-id>.json`**: Follow `schemas/eval-scenario.schema.json` (Draft 2020-12) with positive, negative, boundary, and Harness non-interference test cases, keeping `executionStatus: "NOT_RUN"` until executed and linking `evaluation.scenarioPath` in `registry/skills.json`.

## 4. Validate Before Submitting
Run every local gate and confirm zero issues:

```bash
npm run validate
npm run check
npm test
node bin/antikit.mjs plan --target /tmp/scratch --profile standalone --skills <skill-id> --json
```

When working inside AntiKit's own repository under Antigravity Harness V2, follow `AGENTS.md` (single feature scope, `plans/<feature-id>.md`, independent fresh-context Evaluator via `invoke_subagent`, `npx harness gate`).
