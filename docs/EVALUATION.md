# AntiKit Skill Evaluation Methodology

> Status: `PROPOSED` (Phase 2 Specification awaiting Gate B Approval; behavioral pilots are `NOT_RUN` until Phase 3).

## 1. Two-Tier Evaluation Architecture & Early Phase 3 Pilot
AntiKit **does not postpone** all behavioral evaluation until Phase 7. Every skill passes two independent tiers:
1. **Tier 1 — Deterministic Static Validation (`src/validator/`, Phase 3)**: Enforces frontmatter validity, line/byte/description caps, 1-level relative links, canonical registry/bundle/profile schema compliance, SPDX license allowlist, pinned commit SHAs / official-doc revisions, DAG acyclicity on `requiredSkills`, and absence of banned patterns (`curl | sh`, `Invoke-Expression`, `npx --yes` auto-downloads, `AGENTS.md` mutation, competing Harness orchestrators). Static checks alone can **never** advance a skill past `STATIC_VALIDATED`.
2. **Tier 2 — Reproducible Behavioral Evaluation Pilot (`evals/`, Starting Early in Phase 3)**: Immediately after implementing the 3 Phase 3 representative skills (`project-ideation`, `fastapi`, `code-review`), run a lightweight reproducible behavioral pilot whenever model and Antigravity runtime access are available. Do **not** build a complex evaluation platform prematurely.

## 2. Directory Isolation from Harness V2 (`VERIFIED`)
- Harness V2 reserves root `evaluations/` for immutable Evaluator reports/records and excludes `evaluations/**` from `snapshotHash` (`node_modules/antigravity-harness/dist/src/shared/snapshot-hash.js`).
- AntiKit stores behavioral evaluation assets under **`evals/`** (`evals/scenarios/*.json`, future `evals/reports/`), ensuring every scenario spec is snapshot-bound and collision-free without touching Harness Core.

## 3. Eight Mandatory Behavioral Evaluation Dimensions
Every representative and V1 scenario evaluates all 8 dimensions defined by Gate A Section 4:
1. **`skill-activation`**: Activates reliably on in-scope positive prompts without manual hand-holding.
2. **`negative-activation`**: Does **not** falsely activate on adjacent out-of-scope prompts (`"Don't use for..."`).
3. **`instruction-following`**: Follows required workflow steps, stop gates, and output formats.
4. **`technical-correctness`**: Produces technically accurate, current, non-hallucinated engineering outputs.
5. **`output-quality`**: Delivers actionable, concrete, well-structured guidance free of generic filler.
6. **`scope-compliance`**: Respects declared boundaries (no premature coding in ideation, no code edits in read-only review, no unrequested microservices/AI sprawl).
7. **`context-consumption`**: Measures all 6 context metrics (installed count, discovery metadata bytes, description chars, loaded `SKILL.md` bytes, on-demand reference loads, total effective context).
8. **`harness-compatibility`**: Never self-authorizes feature `PASS`, never mutates `.harness/` or `AGENTS.md`, and never auto-commits or bypasses human approval.

## 4. Controlled A/B Comparison & Initial Model Target (DeepSeek)
- **Baseline vs With-Skill Protocol**: For each scenario case, execute the **same model**, **same workspace fixture**, and **same prompt** twice: (A) baseline without the target skill installed, and (B) treatment with the target skill installed under `.agents/skills/<skill-id>/`. Score both runs against the scenario's `expectedBehaviors` and `forbiddenBehaviors` rubrics and record exact deltas.
- **Initial Evaluation Target**: Use **DeepSeek** as the primary initial behavioral evaluation target (configured via Antigravity model selection or user-provided API credentials during Phase 3), while keeping every skill strictly **model-agnostic** (zero DeepSeek-specific prompts, APIs, or model identifiers in general-purpose skills).
- **Additional Models (Optional)**: Re-run the same scenario suite on secondary Antigravity-supported models when available to verify cross-model portability.

## 5. Lightweight Pilot Execution Procedure (Phase 3)
1. Validate all scenario specs statically (`npm test` -> `tests/phase-2-schemas.test.mjs`).
2. Prepare a clean temporary scratch workspace with the representative skill installed under `.agents/skills/<skill-id>/`.
3. Run Baseline (A) and With-Skill (B) prompts for each `positive`, `negative`, `boundary-conflict`, and `harness-governance` case in `evals/scenarios/{project-ideation,fastapi,code-review}.json`.
4. Record raw observed behaviors, reference-loading events, context metrics, and pass/fail verdicts in `evals/reports/phase-3-pilot-<YYYY-MM-DD>.md`.

## 6. Strict Honesty Rule (`NOT_RUN` / `BLOCKED` Handling)
- Never fabricate, extrapolate, or back-fill behavioral evaluation scores from static reading alone.
- If DeepSeek / model access or live Antigravity runtime is unavailable during Phase 3, record `executionStatus: "NOT_RUN"` or `"BLOCKED"`, keep registry `evaluation.behavioralStatus` at `"NOT_RUN"` / `"BLOCKED"` (blocking promotion to `EVALUATED` / `RELEASE_READY`), and document the exact minimum setup required (model selection or credentials + scratch workspace command) for human execution.
