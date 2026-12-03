# Clean State Checklist

> Verify every applicable item before committing or handing off a completed feature.

## Build & Verification
- [x] `npm run validate`, `npm run check`, and `npm test` pass with zero errors (`23/23` tests pass)
- [x] `bash init.sh` exits 0 (read-only verification)
- [x] `bash tools/audit-harness.sh .` exits 0
- [x] `bash tools/ci-verify.sh --static .` and `bash tools/ci-verify.sh --state .` exit 0
- [x] `npx harness verify --json` reports `valid: true` (`8/8` features `pass`)

## Maker-Checker & Scope
- [x] Independent Evaluator `PASS` report and bound JSON record recorded under `evaluations/`
- [x] `feature_list.json` authorized `status = "pass"`, `verifiedBy = "evaluator"` via `npx harness gate`
- [x] Transient `evaluation-request.md` removed and completed events archived (`npx harness events --archive --json`)
- [x] `progress.md`, `session-handoff.md`, `loop-state.md`, and `quality-document.md` updated (< 200 lines, pure LF)
- [x] Stopped cleanly at **Consolidated Gate B (Foundation Approval)** with zero unapproved bulk V1 skills, zero installer code, and zero Harness Core modifications
- [x] `git status` is clean after local commit on `main` (zero remote push or publish)
