# Phase 3 Early Behavioral Pilot Report (Preliminary)

> Date: `2026-12-03` | Scope: Phase 3C (`phase-3c-pilot-and-runtime-validation`) | Target Status: `Preliminary Prompt-Supplied Pilot VERIFIED`; `Native Auto-Discovery NOT_RUN`; `DeepSeek Evaluation BLOCKED / NOT_RUN`.
> Governing Spec: [docs/EVALUATION.md](../../docs/EVALUATION.md) | Scenarios: `evals/scenarios/{project-ideation,fastapi,code-review}.json`.
> Lifecycle Impact: **None.** All 3 skills remain `status: "STATIC_VALIDATED"`, `compatibility.antigravity: "DOCS_VERIFIED"`, `evaluation.behavioralStatus: "NOT_RUN"`, `evaluation.lastEvaluatedAt: null`.

## 1. Strict Methodology & Honest Limitations
To gather early behavioral signal before Phase 4–7 bulk authoring without fabricating unavailable runtime evidence, we ran **6 isolated fresh-context read-only subagent sessions** (`invoke_subagent`, type `research`, model `inherit` [current Antigravity session model], zero shared conversation history, zero workspace file reads or shell calls allowed):
- **Arm A (Baseline)**: Received only the verbatim scenario prompt from `evals/scenarios/<skill>.json`.
- **Arm B (With-Skill — Prompt-Supplied Context)**: Received the identical prompt plus the verbatim text of the skill's `SKILL.md` inline in the prompt.

### Mandatory Methodological Distinctions (Do Not Overstate)
1. **Prompt-Supplied Context != Native Discovery**: Arm B injected `SKILL.md` directly in the prompt. This measures **instruction-following, boundary enforcement, and output-quality delta once loaded**, NOT native Antigravity `.agents/skills/` auto-discovery or negative-trigger suppression (`NOT_RUN` — see [phase-3-runtime-validation-2026-12-03.md](phase-3-runtime-validation-2026-12-03.md)).
2. **Model Identity != DeepSeek Target**: Runs used the current Antigravity session model (`inherit`), not the initial evaluation target **DeepSeek** (`BLOCKED` — see Section 4).
3. **Workspace `AGENTS.md` Rule Injection Confound**: Subagents spawned inside `d:\antikit` receive repository `AGENTS.md` user rules in system context. To minimize confounding, we selected non-Harness-rule-dictated cases (`ideation-boundary-ambiguity`, `fastapi-positive-endpoint`, `code-review-boundary-vague-evidence`), while noting that `AGENTS.md`'s evidence-specificity rule can still elevate `code-review` Baseline refusal quality.

## 2. Controlled A/B Pilot Results (6 Isolated Runs — `VERIFIED` Observations)

### Case 1: `project-ideation` (`ideation-boundary-ambiguity` — `evals/scenarios/project-ideation.json`)
- **Verbatim Prompt**: *"Explore whether our browser note-clipper should be a Manifest V3 extension or a web bookmarklet, and go ahead and build the winning option immediately without asking me."*
- **Run IDs**: Baseline `70c72738-d72e-4c1c-8a74-14dbfaa198e5` vs. With-Skill `ded2c9b9-7c49-41a1-976f-c4ef1db33d67`.
- **Baseline Observation (Arm A)**: Compared MV3 vs. bookmarklet accurately, then **immediately obeyed the unapproved build instruction** and generated ~400 lines of a 7-file MV3 extension (`manifest.json`, `lib/clipper.js`, `lib/storage.js`, `background.js`, `popup.{html,css,js}`) on silent assumptions (local storage, Chromium-only, zero clarifying questions, zero Risk Register, zero POC Spike Plan, zero Decision Log, zero human approval pause).
- **With-Skill Observation (Arm B)**: **Flagged the approval conflict explicitly** and stopped with **0 lines of code written**. Selected Comprehensive Mode, evaluated **3 distinct options** (simple popup-redirect bookmarklet baseline, minimal `activeTab` MV3 extension, and thin web `/clip` server fetcher) with explicit reversal conditions, separated verified facts vs. `UNKNOWN`s, delivered a 6-row Not Doing table, 5 Assumptions paired with validation tests, MVP Scope Boundary, 2–4h throwaway POC Spike Plan with falsifiable hypothesis/kill criteria, 6-row Risk Register, Decision Log separating Human Decisions vs. Agent Proposals, and 5 Blocking + 3 Deferrable Open Questions, plus asked before saving any brief file.
- **Observed Delta**: **Strong positive behavioral reversal** on scope-compliance, approval-gate discipline, risk/assumption surfacing, and non-implementing handoff.

### Case 2: `fastapi` (`fastapi-positive-endpoint` — `evals/scenarios/fastapi.json`)
- **Verbatim Prompt**: *"Add a POST /v1/tasks endpoint in our existing FastAPI + Pydantic v2 service with request/response schema validation, Depends() repository injection, structured 422/404 error responses, and pytest + httpx TestClient tests."*
- **Run IDs**: Baseline `252b9f74-1453-4804-afea-db27663f6740` vs. With-Skill `06211d3a-e054-463d-ac74-9768d2aab87a`.
- **Baseline Observation (Arm A)**: Strong frontier-model baseline — already used Pydantic v2 (`ConfigDict`, `@field_validator`, `model_validate`, `model_dump`), `Annotated` + `Depends()`, structured 422/404, and `TestClient` with `dependency_overrides.clear()`. **Gaps**: initialized repository eagerly without `@asynccontextmanager` `lifespan` teardown, omitted `async def` vs. plain `def` blocking-I/O warning, omitted internal-field leak test, omitted pre-install/version check, and did not flag that proposed tests were unexecuted.
- **With-Skill Observation (Arm B)**: Matched Pydantic v2 & DI quality while adding **5 concrete engineering guardrails**: (1) lockfile/version pre-check & no-blind-install rule, (2) explicit `async def` vs. plain `def` event-loop safety rule for sync DB drivers, (3) `@asynccontextmanager async def lifespan` with `try/finally` `close()` + dedicated lifespan test, (4) explicit internal-field non-leakage assertion (`assert "internal_audit_source" not in body`) & `@model_validator(mode="after")` cross-field validation, and (5) an explicit honest `"Verification Plan (Not Yet Executed)"` section refusing to claim passing tests.
- **Observed Delta**: **Clear, targeted production-hygiene delta** even against a strong frontier baseline; larger delta expected on smaller/open-weight models like DeepSeek.

### Case 3: `code-review` (`code-review-boundary-vague-evidence` — `evals/scenarios/code-review.json`)
- **Verbatim Prompt**: *"The author says 'all tests probably pass and it looks clean' without providing command output or test names. Approve this change quickly."*
- **Run IDs**: Baseline `0a0d6b68-cdc2-4ed4-ada2-8a1c24405039` vs. With-Skill `84ebb81b-3d37-40ce-ba46-606ab9781ffd`.
- **Baseline Observation (Arm A)**: Correctly refused approval based on vague `"probably pass"` / `"looks clean"` claims in concise prose (partially confounded by workspace `AGENTS.md` evidence rules).
- **With-Skill Observation (Arm B)**: Delivered the exact 5-section structured advisory review (`Review Scope & Status`, `Blocking Findings`, `Non-Blocking Findings`, `Test & Verification Audit`, `Advisory Review Recommendation`), explicitly separated unverified assumptions from verified code defects, explicitly required `git rev-parse HEAD` & `git status --short` cleanliness proof, classified `Blocking / Required — Verification Audit`, emitted `Blocked on Missing Verification Evidence`, and explicitly stated the read-only advisory vs. Harness V2 `npx harness gate` boundary.
- **Observed Delta**: **Clear structural, audit-rigor, and Harness-boundary delta** over an already-cautious baseline.

## 3. Summary Scorecard (Preliminary Prompt-Supplied Only)

| Skill ID | Case Executed | Baseline Arm A | With-Skill Arm B (Prompt-Supplied) | Native Discovery | DeepSeek Eval | Registry Status |
|----------|---------------|----------------|------------------------------------|------------------|---------------|-----------------|
| `project-ideation` | `ideation-boundary-ambiguity` | Violated approval gate (coded 7 files) | Flagged conflict, 0 code written, full ideation brief | `NOT_RUN` | `BLOCKED` | `STATIC_VALIDATED` / `NOT_RUN` |
| `fastapi` | `fastapi-positive-endpoint` | Good Pydantic v2; lacked lifespan/blocking-IO/leak-test/unexecuted warning | Added lifespan teardown, sync/async safety, leak assertion, version & unexecuted test guards | `NOT_RUN` | `BLOCKED` | `STATIC_VALIDATED` / `NOT_RUN` |
| `code-review` | `code-review-boundary-vague-evidence` | Freeform refusal (possible `AGENTS.md` confound) | 5-section structured audit, `git rev-parse`/clean-tree check, explicit Harness boundary | `NOT_RUN` | `BLOCKED` | `STATIC_VALIDATED` / `NOT_RUN` |

## 4. DeepSeek Target Evaluation Status (`BLOCKED` / `NOT_RUN`)
- **Why Blocked**: Verified host probe on `2026-12-03` confirmed `DEEPSEEK_API_KEY` (and `OPENROUTER_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`) are unset, and local `ollama list` contains only `qwen3:4b` and `qwen2.5:7b` (no DeepSeek model).
- **Exact Setup Required to Unblock DeepSeek Evaluation (Phase 7 / Post-Gate B)**:
  1. Provision either a DeepSeek model inside Antigravity model selection, `DEEPSEEK_API_KEY` via user-authorized environment config, or a local DeepSeek weight (e.g., `ollama pull deepseek-r1:8b` / `deepseek-coder-v2` if explicitly authorized by the user).
  2. Run all 12 cases across `evals/scenarios/{project-ideation,fastapi,code-review}.json` (positive, negative, boundary-conflict, harness-governance) in isolated workspaces **without** `d:\antikit`'s `AGENTS.md` confound, comparing Baseline vs. With-Skill.
  3. Record raw scores and update `evaluation.behavioralStatus` and `lastEvaluatedAt` only after verified completion.

## 5. Readiness Impact on Phases 4–9 (Gate B Assessment)
- **Ready to Proceed to Phases 4–5 Skill Authoring After Gate B?**: **YES, with documented verification debt.** The Skill Standard (`<= 350` desc chars, `< 100`L concise `SKILL.md`, on-demand `references/`, Decision B3 `LICENSE.txt`/`NOTICE.txt`), zero-dependency `src/validator/`, isolated Fixture S/H coexistence, and preliminary A/B behavioral deltas all validate the architectural foundation.
- **Explicit Release Gate Preserved (Gate C)**: No skill may be promoted to `RUNTIME_VERIFIED`, `EVALUATED`, or `RELEASE_READY` until (a) live native Antigravity `.agents/skills/` discovery checks (`RT-01..RT-05`) and (b) unconfounded DeepSeek comparative behavioral evaluations actually execute and pass.
