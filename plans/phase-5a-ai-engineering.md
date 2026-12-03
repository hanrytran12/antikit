# Plan — phase-5a-ai-engineering

## Goal
Implement the 5 AI Engineering V1 skills (`llm-integration`, `prompt-engineering`, `context-engineering`, `structured-output`, `llm-evaluation`) and `bundles/ai-engineering.json`, updating `registry/skills.json` (18 sorted skills), `NOTICE`, `THIRD_PARTY_LICENSES.md`, and adding `tests/domain-skills.test.mjs`.

## Acceptance Criteria
1. `skills/ai-engineering/{llm-integration,prompt-engineering,context-engineering,structured-output,llm-evaluation}/` exist, satisfy `docs/SKILL_STANDARD.md` (`<=350` desc chars, `<=250`L target, `<500`L/`<=20,000`B cap, explicit negative triggers & on-demand conditional references, pure LF, zero banned patterns), remain strictly model-agnostic, distinguish deterministic workflows from agentic loops, and preserve crisp activation boundaries (`llm-integration` vs `structured-output`; `prompt-engineering` vs `context-engineering`; `llm-evaluation` vs `verification` / Harness Evaluator).
2. `context-engineering` (`ADAPT` MIT `addyosmani/agent-skills`) includes verbatim `LICENSE.txt` and `NOTICE.txt` per Decision B3; the 4 research-driven `AUTHOR` skills cite verified official documentation under `Apache-2.0`; root `NOTICE` and `THIRD_PARTY_LICENSES.md` stay synchronized and `<200` lines.
3. `bundles/ai-engineering.json` (`requiredBundles: ["core"]`, all 5 V1 AI skills in `skills[]`) and `registry/skills.json` (18 sorted skills, exact measured `contextBudget`, `STATIC_VALIDATED`/`DOCS_VERIFIED`/`NOT_RUN`) pass `npm run validate`.
4. `tests/domain-skills.test.mjs`, `npm run validate`, `npm run check`, `npm test`, and all mandatory Harness gates exit 0.

## Planned Files
- `plans/phase-5a-ai-engineering.md`
- `skills/ai-engineering/llm-integration/SKILL.md`
- `skills/ai-engineering/llm-integration/references/resilience-and-streaming.md`
- `skills/ai-engineering/prompt-engineering/SKILL.md`
- `skills/ai-engineering/prompt-engineering/references/prompt-patterns-and-defense.md`
- `skills/ai-engineering/context-engineering/SKILL.md`
- `skills/ai-engineering/context-engineering/references/context-budget-and-hygiene.md`
- `skills/ai-engineering/context-engineering/LICENSE.txt`
- `skills/ai-engineering/context-engineering/NOTICE.txt`
- `skills/ai-engineering/structured-output/SKILL.md`
- `skills/ai-engineering/structured-output/references/validation-retry-and-evolution.md`
- `skills/ai-engineering/llm-evaluation/SKILL.md`
- `skills/ai-engineering/llm-evaluation/references/rubrics-and-ab-harness.md`
- `bundles/ai-engineering.json`
- `registry/skills.json`
- `NOTICE*`
- `THIRD_PARTY_LICENSES.md`
- `tests/domain-skills.test.mjs`
- `feature_list.json`

## Verification Plan
- `npm run validate`
- `npm run check`
- `npm test`
- `bash init.sh`
- `bash tools/audit-harness.sh .`
- `bash tools/ci-verify.sh --static .`
- `bash tools/ci-verify.sh --state .`
- `npx harness scope-check --json`
- `npx harness verify --json`
