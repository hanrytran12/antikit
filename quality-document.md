# Quality Document — antikit

> Tracks verified milestones, automated checks, and Maker-Checker evaluations for `antikit`.

## Baseline Verification
- **Harness Runtime**: `antigravity-harness` V2 (`npx harness verify --json`)
- **Mandatory Local Gates**: `npm run check`, `npm test`, `bash init.sh`, `bash tools/audit-harness.sh .`, `bash tools/ci-verify.sh .`
- **CI Enforcement**: `.github/workflows/harness-ci.yml` (`ubuntu-latest` + `windows-latest`, least-privilege `contents: read`)

## Verified Feature Score Summary
| Feature ID | Passing Iteration | Avg Score | Min / Evidence | Evaluation Report |
|------------|-------------------|-----------|----------------|-------------------|
| `initial-setup` | `initial-setup-iter-1` | `4.89 / 5.00` | `4` / `5 (SPECIFIC)` | [evaluation-report-initial-setup-iter-1.md](evaluations/evaluation-report-initial-setup-iter-1.md) |
| `phase-0-1-research` | `phase-0-1-research-iter-2` | `4.89 / 5.00` | `4` / `5 (SPECIFIC)` | [evaluation-report-phase-0-1-research-iter-2.md](evaluations/evaluation-report-phase-0-1-research-iter-2.md) |
| `phase-2a-gate-a-reconciliation` | `phase-2a-gate-a-reconciliation-iter-1` | `4.78 / 5.00` | `4` / `5 (SPECIFIC)` | [evaluation-report-phase-2a-gate-a-reconciliation-iter-1.md](evaluations/evaluation-report-phase-2a-gate-a-reconciliation-iter-1.md) |
| `phase-2b-standards-and-licensing` | `phase-2b-standards-and-licensing-iter-1` | `4.78 / 5.00` | `4` / `4 (SPECIFIC)` | [evaluation-report-phase-2b-standards-and-licensing-iter-1.md](evaluations/evaluation-report-phase-2b-standards-and-licensing-iter-1.md) |
| `phase-2c-schemas-and-evaluation` | `phase-2c-schemas-and-evaluation-iter-1` | `4.78 / 5.00` | `4` / `5 (SPECIFIC)` | [evaluation-report-phase-2c-schemas-and-evaluation-iter-1.md](evaluations/evaluation-report-phase-2c-schemas-and-evaluation-iter-1.md) |
| `phase-3a-validator-and-manifests` | `phase-3a-validator-and-manifests-iter-1` | `4.67 / 5.00` | `4` / `4 (SPECIFIC)` | [evaluation-report-phase-3a-validator-and-manifests-iter-1.md](evaluations/evaluation-report-phase-3a-validator-and-manifests-iter-1.md) |
| `phase-3b-representative-skills` | `phase-3b-representative-skills-iter-1` | `4.67 / 5.00` | `4` / `4 (SPECIFIC)` | [evaluation-report-phase-3b-representative-skills-iter-1.md](evaluations/evaluation-report-phase-3b-representative-skills-iter-1.md) |
| `phase-3c-pilot-and-runtime-validation` | `phase-3c-pilot-and-runtime-validation-iter-1` | `4.67 / 5.00` | `4` / `4 (SPECIFIC)` | [evaluation-report-phase-3c-pilot-and-runtime-validation-iter-1.md](evaluations/evaluation-report-phase-3c-pilot-and-runtime-validation-iter-1.md) |
| `phase-4a-core-planning-and-research` | `phase-4a-core-planning-and-research-iter-1` | `4.78 / 5.00` | `4` / `4 (SPECIFIC)` | [evaluation-report-phase-4a-core-planning-and-research-iter-1.md](evaluations/evaluation-report-phase-4a-core-planning-and-research-iter-1.md) |
| `phase-4b-core-execution-and-quality` | `phase-4b-core-execution-and-quality-iter-1` | `4.78 / 5.00` | `4` / `4 (SPECIFIC)` | [evaluation-report-phase-4b-core-execution-and-quality-iter-1.md](evaluations/evaluation-report-phase-4b-core-execution-and-quality-iter-1.md) |
| `phase-5a-ai-engineering` | `phase-5a-ai-engineering-iter-1` | `4.78 / 5.00` | `4` / `4 (SPECIFIC)` | [evaluation-report-phase-5a-ai-engineering-iter-1.md](evaluations/evaluation-report-phase-5a-ai-engineering-iter-1.md) |
| `phase-5b-backend-frontend-testing-security` | `phase-5b-backend-frontend-testing-security-iter-2` | `5.00 / 5.00` | `5` / `5 (SPECIFIC)` | [evaluation-report-phase-5b-backend-frontend-testing-security-iter-2.md](evaluations/evaluation-report-phase-5b-backend-frontend-testing-security-iter-2.md) |
| `phase-5c-browser-extension` | `phase-5c-browser-extension-iter-1` | `5.00 / 5.00` | `5` / `5 (SPECIFIC)` | [evaluation-report-phase-5c-browser-extension-iter-1.md](evaluations/evaluation-report-phase-5c-browser-extension-iter-1.md) |
| `phase-6-integration-validation` | `phase-6-integration-validation-iter-2` | `5.00 / 5.00` | `5` / `5 (SPECIFIC)` | [evaluation-report-phase-6-integration-validation-iter-2.md](evaluations/evaluation-report-phase-6-integration-validation-iter-2.md) |
| `phase-7-behavioral-evaluation` | `phase-7-behavioral-evaluation-iter-2` | `5.00 / 5.00` | `5` / `5 (SPECIFIC)` | [evaluation-report-phase-7-behavioral-evaluation-iter-2.md](evaluations/evaluation-report-phase-7-behavioral-evaluation-iter-2.md) |
| `phase-8-minimal-installer` | `phase-8-minimal-installer-iter-1` | `4.89 / 5.00` | `4` / `5 (SPECIFIC)` | [evaluation-report-phase-8-minimal-installer-iter-1.md](evaluations/evaluation-report-phase-8-minimal-installer-iter-1.md) |
| `phase-9-pilot-readiness` | `phase-9-pilot-readiness-iter-1` | `5.00 / 5.00` | `5` / `5 (SPECIFIC)` | [evaluation-report-phase-9-pilot-readiness-iter-1.md](evaluations/evaluation-report-phase-9-pilot-readiness-iter-1.md) |
