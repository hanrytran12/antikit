# Phase 1: Licensing and Attribution Audit

> Inspection Date: 2026-12-02 | Policy: Public GitHub visibility never implies redistribution rights. Every reused or adapted component requires verified license text, preserved notices, and documented modifications.

## 1. Repository & Component License Matrix (`VERIFIED`)
| Source | Verified License | Evidence Inspected | Redistribution Verdict | Required Obligations |
|--------|------------------|--------------------|------------------------|----------------------|
| `addyosmani/agent-skills` (`e997ac5b9a74`) | **MIT** | Root `LICENSE` (Copyright (c) 2025 Addy Osmani) | **APPROVED** (`ADAPT`) | Retain MIT copyright & permission notice in `NOTICE` / `THIRD_PARTY_LICENSES.md` and skill provenance |
| `obra/superpowers` (`22f0b463e7a5`) | **MIT** | Root `LICENSE` (Copyright (c) 2025 Jesse Vincent) | **APPROVED** (`ADAPT`, selective) | Retain MIT copyright & permission notice; strip telemetry & conflicting orchestration |
| `anthropics/skills` (`6e83444fface`) — 18 skills w/ `LICENSE.txt` | **Apache-2.0** | Verified `LICENSE.txt` in `mcp-builder`, `webapp-testing`, `frontend-design`, `skill-creator`, `claude-api`, `pdf`, `docx` | **APPROVED** (`ADAPT`, verified skills only) | Include Apache-2.0 text, preserve copyright notices, state prominent modification notice per Section 4(b) |
| `anthropics/skills` (`6e83444fface`) — `doc-coauthoring`, `template` | **NONE** | No `LICENSE.txt` in directory; no repo root `LICENSE` | **`LICENSE_BLOCKED`** | Do **not** copy or adapt |
| `microsoft/skills` (`47eb3888eb42`) | **MIT** | Root `LICENSE` + per-plugin `LICENSE` files | **APPROVED** (`ADAPT`, selective) | Retain Microsoft MIT copyright notice; verify individual plugin `THIRD_PARTY_NOTICES.txt` if touching Foundry/Azure plugins |
| `huggingface/skills` (`b76dfd959d2b`) | **Apache-2.0** | Root `LICENSE` | **APPROVED** (`ADAPT`, selective) | Preserve Apache-2.0 license, notices, and modification statements |
| `supabase/agent-skills` (`c9be0e931b79`) | **MIT** | Root `LICENSE` | **APPROVED** (`ADAPT`) | Retain Supabase MIT copyright & permission notice |
| `expo/skills` (`a857fb536453`) | **MIT** | Root `LICENSE`, `plugins/expo/LICENSE` | **APPROVED** (`ADAPT`) | Retain Expo MIT copyright & permission notice |
| `vuejs-ai/skills` (`198f0cd8f7f9`) | **MIT** | Root `LICENSE` | **APPROVED** (`ADAPT`) | Retain `vuejs-ai` MIT copyright & permission notice |
| `microsoft/playwright-cli` (`bca79d3697a7`) | **Apache-2.0** | Root `LICENSE` | **APPROVED** (`ADAPT`) | Preserve Apache-2.0 license, notices, and modification statements |
| `pbakaus/impeccable` (`4832897cc839`) | **Apache-2.0** | Root `LICENSE`, `NOTICE.md` | **APPROVED** (`ADAPT`, prose only; exclude binary) | Preserve Apache-2.0 + `NOTICE.md` attributions & modification notices |
| `github/awesome-copilot` (`248b8a4c2574`) | **MIT** | Root `LICENSE` (Copyright GitHub, Inc.) | **APPROVED** (`ADAPT`, verify per-skill metadata) | Retain GitHub MIT notice; audit per-skill `metadata` for upstream links (e.g., `eval-driven-dev` rejected for `pixie-qa` coupling) |
| `openai/skills` (`49f948faa925`) — curated skills w/ `LICENSE.txt` | **Apache-2.0** | Verified `LICENSE.txt` in `aspnet-core`, `playwright`, `security-best-practices` | **APPROVED** (`ADAPT`, verified skills only) | Preserve Apache-2.0 license, notices, and modification statements; strip Codex-specific wording |
| `cloudflare/skills` (`2487fd59c1c1`) | **Apache-2.0** | Root `LICENSE` | **APPROVED** (`ADAPT`, selective) | Preserve Apache-2.0 license, notices, and modification statements |
| `agentskills/agentskills` (`83021e2be457`) | **Apache-2.0** | Root `LICENSE`, `docs/LICENSE`, `skills-ref/LICENSE` | **APPROVED** (spec reference) | Attribute Agent Skills Specification |
| `vercel-labs/agent-skills` (`5a37a6329fba`) | **AMBIGUOUS** (`MIT` in README & 4 frontmatters; **no `LICENSE` file**) | Inspected `README.md`, `package.json`, all 9 `SKILL.md` | **`LICENSE_BLOCKED` (Conservative Hold)** | Missing full MIT license text & copyright holder. **Zero** AntiKit skills depend on Vercel for `REUSE`/`ADAPT`; await Gate A decision or upstream `LICENSE` file before any reuse |
| `dat-hoangnguyentuandat/basedkit` (`a58373b6b5c4`) — original launcher/installer | **MIT** | Root `LICENSE` (Copyright (c) 2026 TDat) + `NOTICE` | **REFERENCE ONLY** | Only architectural pattern (`ManagedInstaller` SHA-256 tracking) studied; AntiKit installer will be independently authored for Antigravity |
| `dat-hoangnguyentuandat/basedkit` — unattributed ClaudeKit skills (17+ skills) | **UNVERIFIED / NONE** | `NOTICE` lines 34-36 confirm `mrgoonie/claudekit-skills` had no repo-wide license; 17+ `SKILL.md` lack `license:` | **`LICENSE_BLOCKED`** | Do **not** copy or adapt (`code-review`, `debugging`, `frontend-development`, `problem-solving`, `ui-ux-pro-max`, `app-debug`, etc.) |
| `dat-hoangnguyentuandat/basedkit` — `pdf-translate`, `media-processing`, `ui-styling` fonts | **AGPL-3.0** / **GPL-3.0** (FFmpeg) / **SIL OFL 1.1** | `NOTICE`, `THIRD_PARTY_NOTICES.md`, `pdf-translate/LICENSE` | **`EXCLUDE`** | Strong copyleft (AGPL/GPL) and font licenses are out of scope and incompatible with lightweight permissive skill distribution |
| `trailofbits/skills` (`149d7b21f406`) | **CC-BY-SA-4.0** | Full 427-line `LICENSE` (Section 3(b) ShareAlike) | **`LICENSE_BLOCKED`** | ShareAlike requires adapted works to be released under CC-BY-SA-4.0; incompatible with permissive MIT/Apache toolkit. Do **not** copy or adapt |
| `hanrytran12/antigravity-harness` (`e6a67fcab108` / `77224287513d`) | **NONE** | No `LICENSE` file in repo tree | **INTEGRATION TARGET ONLY** | Do not copy Harness source/skills into AntiKit; recommend adding an explicit `LICENSE` to `antigravity-harness` separately |

## 2. Clean-Room & Anti-Evasion Policy (`VERIFIED`)
- Rewriting is **never** used to evade license obligations. Any skill whose candidate source is `LICENSE_BLOCKED` (`trailofbits/skills`, BasedKit's unattributed ClaudeKit skills, `anthropics/skills/doc-coauthoring`, or `vercel-labs/agent-skills` pending a `LICENSE` file) is authored independently from verified official technical documentation (`AUTHOR`) or adapted solely from an independently verified MIT / Apache-2.0 source.
- Zero skills in `research/skill-inventory.json` assign `REUSE`, `ADAPT`, or `MERGE` to any `LICENSE_BLOCKED`, AGPL, GPL, CC-BY-SA, or unverified source (enforced programmatically in `tests/research-inventory.test.mjs`).

## 3. Planned Attribution Artifacts (Phase 2-3, Pending Gate A/B)
- Root `NOTICE` (preserving Apache-2.0 attribution notices and modification logs).
- Root `THIRD_PARTY_LICENSES.md` (mapping every adapted skill to upstream repo, pinned commit SHA, SPDX license, copyright holder, and summary of modifications).
- Component `LICENSE.txt` inside adapted skill folders where upstream Apache-2.0 requires preservation, plus machine-readable `origin` and `license` fields in `registry/skills.json`.

## 4. Original AntiKit License Selection (`PROPOSED` — Requires Human Approval at Gate A)
Per Section 10, no repository-wide license is applied to original AntiKit material without human approval. Recommended options compatible with both **MIT** and **Apache-2.0** adapted components:
1. **Apache-2.0 (Recommended)**: Matches Agent Skills Spec (`agentskills/agentskills`), Anthropic Skills, OpenAI curated skills, Playwright CLI, and Hugging Face Skills; includes explicit patent grant and clean `NOTICE` handling; cleanly incorporates MIT-licensed adaptations.
2. **MIT**: Simpler terms for original AntiKit code/skills, while Apache-2.0 adapted skills retain Apache-2.0 per-skill terms and notices in `NOTICE` / `THIRD_PARTY_LICENSES.md` (creating a dual-license distribution).
