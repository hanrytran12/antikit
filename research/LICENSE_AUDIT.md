# Phase 1 (Gate A Reconciled): Licensing and Attribution Audit

> Inspection Date: 2026-12-02 | Reconciled with Gate A Decisions A1 & A2: 2026-12-03 | Policy: Public GitHub visibility never implies redistribution rights. Original AntiKit artifacts use **Apache-2.0**; upstream components strictly retain their original licenses, copyright notices, and obligations without automatic relicensing.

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
| `github/awesome-copilot` (`248b8a4c2574`) | **MIT** | Root `LICENSE` (Copyright GitHub, Inc.) | **APPROVED** (`ADAPT`, verify per-skill metadata) | Retain GitHub MIT notice; audit per-skill `metadata` for upstream links (`eval-driven-dev` rejected for `pixie-qa` coupling) |
| `openai/skills` (`49f948faa925`) — curated skills w/ `LICENSE.txt` | **Apache-2.0** | Verified `LICENSE.txt` in `aspnet-core`, `playwright`, `security-best-practices` | **APPROVED** (`ADAPT`, verified skills only) | Preserve Apache-2.0 license, notices, and modification statements; strip Codex-specific wording |
| `cloudflare/skills` (`2487fd59c1c1`) | **Apache-2.0** | Root `LICENSE` | **APPROVED** (`ADAPT`, selective) | Preserve Apache-2.0 license, notices, and modification statements |
| `agentskills/agentskills` (`83021e2be457`) | **Apache-2.0** | Root `LICENSE`, `docs/LICENSE`, `skills-ref/LICENSE` | **APPROVED** (spec reference) | Attribute Agent Skills Specification |
| `vercel-labs/agent-skills` (`5a37a6329fba`) | **UNCERTAIN** (`MIT` declared in `README.md` & 4 of 9 frontmatters; no root `LICENSE` file/text) | Inspected `README.md`, `package.json`, all 9 `SKILL.md` | **`LICENSE_BLOCKED` (Gate A Decision A2 Conservative Hold)** | Absence of a root `LICENSE` file is **not** conclusive proof individual components are unlicensed, but full license text and copyright holder are currently unverified for redistribution. Independently author React/Next.js/React Native from official docs and reconsider periodically when new upstream evidence appears |
| `dat-hoangnguyentuandat/basedkit` (`a58373b6b5c4`) — original launcher/installer | **MIT** | Root `LICENSE` (Copyright (c) 2026 TDat) + `NOTICE` | **REFERENCE ONLY** | Only architectural pattern (`ManagedInstaller` SHA-256 tracking) studied; AntiKit installer will be independently authored |
| `dat-hoangnguyentuandat/basedkit` — unattributed ClaudeKit skills (17+ skills) | **UNVERIFIED / NONE** | `NOTICE` lines 34-36 confirm `mrgoonie/claudekit-skills` had no repo-wide license; 17+ `SKILL.md` lack `license:` | **`LICENSE_BLOCKED`** | Do **not** copy or adapt |
| `dat-hoangnguyentuandat/basedkit` — `pdf-translate`, `media-processing`, `ui-styling` fonts | **AGPL-3.0** / **GPL-3.0** (FFmpeg) / **SIL OFL 1.1** | `NOTICE`, `THIRD_PARTY_NOTICES.md`, `pdf-translate/LICENSE` | **`EXCLUDE`** | Strong copyleft (AGPL/GPL) and font licenses are out of scope |
| `trailofbits/skills` (`149d7b21f406`) | **CC-BY-SA-4.0** | Full 427-line `LICENSE` (Section 3(b) ShareAlike) | **`LICENSE_BLOCKED`** | ShareAlike copyleft requires derivative works under CC-BY-SA-4.0; incompatible with permissive toolkit |
| `hanrytran12/antigravity-harness` (`e6a67fcab108` / `77224287513d`) | **NONE** | No `LICENSE` file in repo tree | **INTEGRATION TARGET ONLY** | Do not copy Harness source/skills into AntiKit |

## 2. Clean-Room & Anti-Evasion Policy (`VERIFIED`)
- Rewriting is **never** used to evade license obligations. Any skill whose candidate source is `LICENSE_BLOCKED` is independently authored (`AUTHOR`) from verified official technical documentation or adapted strictly from an independently verified MIT / Apache-2.0 source.
- Zero skills in [`research/skill-inventory.json`](skill-inventory.json) assign `REUSE`, `ADAPT`, or `MERGE` to any `LICENSE_BLOCKED`, AGPL, GPL, CC-BY-SA, or unverified source (enforced by explicit permissive allowlist in [`tests/research-inventory.test.mjs`](../tests/research-inventory.test.mjs)).

## 3. Gate A Licensing Decisions Applied (`VERIFIED`)
- **Decision A1 (Repository License)**: **Apache-2.0 APPROVED** for original AntiKit artifacts. Upstream reused/adapted material is **never** automatically relicensed; component-level SPDX licenses, copyright notices, and modification statements are preserved in root `LICENSE`, `NOTICE`, `THIRD_PARTY_LICENSES.md`, component `LICENSE.txt` where required, and `registry/skills.json`.
- **Decision A2 (Vercel Hold)**: **Option A — Conservative Hold APPROVED**. Treat unverified `vercel-labs/agent-skills` components as `LICENSE_BLOCKED` for redistribution while explicitly noting the nuance above and scheduling periodic re-evaluation whenever upstream license text is clarified.
