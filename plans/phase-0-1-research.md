# Feature Plan: phase-0-1-research

## Goal
Deliver complete, verified Phase 0 (Repository & Platform Inspection) and Phase 1 (Source Inventory, License Audit, Gap & Overlap Analysis, 120-Skill Inventory, Architecture Proposal, and V1 Backlog Proposal) research artifacts plus automated schema/provenance validation tests to prepare for Gate A human approval.

## Acceptance Criteria
1. `research/REPOSITORY_ASSESSMENT.md` and `research/COMPATIBILITY_REPORT.md` document verified Phase 0 repository, Harness V2 internals, `project-ideation` audit, and Antigravity discovery/limits findings with explicit `VERIFIED` / `ASSUMPTION` / `PROPOSED` / `UNKNOWN` / `BLOCKED` / `NOT_RUN` labels.
2. `research/SOURCE_INVENTORY.md` and `research/LICENSE_AUDIT.md` document all 7 primary candidate repos, `agentskills/agentskills`, official Antigravity/Agent Skills docs, and 10 discovered open-source skill repos with exact commit SHAs, actually inspected file paths, and per-skill license classifications.
3. `research/skill-inventory.json` and `research/SKILL_INVENTORY.md` cover all 12 bundles and all 120 proposed skills with all 18 required fields populated and zero unverified or license-blocked sources assigned to `REUSE`, `ADAPT`, or `MERGE`.
4. `research/GAP_ANALYSIS.md`, `research/ARCHITECTURE_PROPOSAL.md`, and `research/V1_BACKLOG_PROPOSAL.md` document capability gaps, skill overlaps, proposed consolidations, proposed AntiKit architecture, prioritized V1 backlog, open questions, and required Gate A human decisions.
5. `tests/research-inventory.test.mjs` validates all 120 entries, schema invariants, provenance rules, and pure LF / `< 200` line limits on all `research/*.md` docs, and `npm run check`, `npm test`, `bash init.sh`, `bash tools/audit-harness.sh .`, `bash tools/ci-verify.sh --static .`, `bash tools/ci-verify.sh --state .`, `npx harness scope-check --files ... --json`, and `npx harness verify --json` all exit `0`.

## Planned Files
- `plans/phase-0-1-research.md`
- `research/REPOSITORY_ASSESSMENT.md`
- `research/COMPATIBILITY_REPORT.md`
- `research/SOURCE_INVENTORY.md`
- `research/LICENSE_AUDIT.md`
- `research/SKILL_INVENTORY.md`
- `research/skill-inventory.json`
- `research/GAP_ANALYSIS.md`
- `research/ARCHITECTURE_PROPOSAL.md`
- `research/V1_BACKLOG_PROPOSAL.md`
- `tests/research-inventory.test.mjs`

## Implementation Notes
- Do not create any `skills/` implementations, `registry/skills.json`, `bundles/`, or installer code before Gate A approval.
- Do not modify Antigravity Harness Core (`node_modules/antigravity-harness`) or commit/push without explicit human authorization.
- Keep all `research/*.md` documents and `tests/research-inventory.test.mjs` strictly `< 200` lines with pure LF endings; `research/skill-inventory.json` stores the full 18-field machine-readable dataset for all 120 skills.
