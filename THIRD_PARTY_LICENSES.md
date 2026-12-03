# Third-Party Licenses and Provenance Ledger

> Status: `VERIFIED` (Phase 3B — Gate A Decisions A1/A2 & Gate B Decision B3 Applied)
> Policy: Original AntiKit artifacts (including `skills/backend/fastapi`) are licensed under `Apache-2.0` ([LICENSE](LICENSE)). AntiKit **never** automatically relicenses third-party material. Every reused or adapted upstream component preserves its original license text (`LICENSE.txt`) and attribution/modification notices (`NOTICE.txt`), recorded in `registry/skills.json` and [docs/LICENSING.md](docs/LICENSING.md).

## 1. Currently Bundled Third-Party Skills (Phase 3B Status)
- **Count**: `2` adapted MIT third-party skills bundled in `skills/` (plus `1` original Apache-2.0 skill `skills/backend/fastapi` and Harness-scaffolded `skills/harness-creator/SKILL.md`):
  1. **`skills/core/project-ideation`** (`ADAPT`, SPDX `MIT`): Adapted from `addyosmani/agent-skills` (`skills/idea-refine/SKILL.md`, commit `e997ac5b9a74eab332d5e9793bb38a38c8cfdd74`, Copyright (c) 2025 Addy Osmani) and `obra/superpowers` (`skills/brainstorming/SKILL.md`, commit `22f0b463e7a5e579904dd6211a520321035526f7`, Copyright (c) 2025 Jesse Vincent). Preserved in `skills/core/project-ideation/LICENSE.txt` and `NOTICE.txt`.
  2. **`skills/core/code-review`** (`ADAPT`, SPDX `MIT`): Adapted from `addyosmani/agent-skills` (`skills/code-review-and-quality/SKILL.md`, commit `e997ac5b9a74eab332d5e9793bb38a38c8cfdd74`, Copyright (c) 2025 Addy Osmani). Preserved in `skills/core/code-review/LICENSE.txt` and `NOTICE.txt`.
- **Development-Time Runtime Dependency (Not Redistributed)**:
  - `antigravity-harness` (`github:hanrytran12/antigravity-harness#feat/cli-scaffold-packaging`, commit `77224287513d`, `main` `e6a67fcab108`): External devDependency governance runtime only. Repository currently has no `LICENSE` file; AntiKit never copies, forks, or redistributes Harness Core source code.

## 2. Verified Permissive Upstream Sources Approved for Reuse / Adaptation (Phase 3+)
Whenever a Phase 3+ skill reuses or adapts material from an entry below, the implementing feature MUST record component provenance in `registry/skills.json`, update Section 1 of this file, append required notices to [NOTICE](NOTICE), and include per-component `LICENSE.txt` and `NOTICE.txt` per Decision B3.

| Upstream Repository | Pinned Commit SHA | Verified SPDX License | Copyright / Notice Reference | Obligations & Constraints |
|---------------------|-------------------|-----------------------|------------------------------|---------------------------|
| `agentskills/agentskills` | `83021e2be457a9b6679148719c1f6074f0ad975e` | `Apache-2.0` | Root `LICENSE`, `docs/LICENSE` | Specification attribution only |
| `addyosmani/agent-skills` | `e997ac5b9a74eab332d5e9793bb38a38c8cfdd74` | `MIT` | Copyright (c) 2025 Addy Osmani (`LICENSE`) | Retain MIT `LICENSE.txt` & `NOTICE.txt`; strip `CLAUDE.md`/`tasks/plan.md`/commit steps |
| `obra/superpowers` | `22f0b463e7a5e579904dd6211a520321035526f7` | `MIT` | Copyright (c) 2025 Jesse Vincent (`LICENSE`) | Retain MIT `LICENSE.txt` & `NOTICE.txt`; exclude conflicting orchestration skills & telemetry |
| `anthropics/skills` (verified skills w/ `LICENSE.txt` only) | `6e83444ffacecd38b93d1be8381967de84a427f6` | `Apache-2.0` | Per-skill `LICENSE.txt` (verified on `mcp-builder`, `webapp-testing`, `frontend-design`, `skill-creator`, `claude-api`, `pdf`, `docx`) | Retain `LICENSE.txt`, `NOTICE.txt`, copyright, and Sec 4(b) notice; `doc-coauthoring` & `template` remain `LICENSE_BLOCKED` |
| `microsoft/skills` | `47eb3888eb42aef074fcb617931bf6e5934e45d9` | `MIT` | Root `LICENSE` (Microsoft Corporation) | Retain MIT `LICENSE.txt` & `NOTICE.txt`; inspect plugin `THIRD_PARTY_NOTICES.txt` if touching Azure plugins |
| `huggingface/skills` | `b76dfd959d2b2efdd4ccd385df702a962b569cf2` | `Apache-2.0` | Root `LICENSE` | Retain Apache-2.0 `LICENSE.txt`, `NOTICE.txt`, and Sec 4(b) modification notice |
| `supabase/agent-skills` | `c9be0e931b7930f7d02126d04774d904c381e7d7` | `MIT` | Root `LICENSE` | Retain MIT `LICENSE.txt` & `NOTICE.txt`; strip Supabase-hosted assumptions |
| `expo/skills` | `a857fb5364531d58c6e702b3398acfbf40bbaf4b` | `MIT` | Root `LICENSE`, `plugins/expo/LICENSE` | Retain MIT `LICENSE.txt` & `NOTICE.txt`; strip `agents:setup` `AGENTS.md` mutation & `npx --yes` |
| `vuejs-ai/skills` | `198f0cd8f7f9c0a3d9b566ccc16de6677519ee78` | `MIT` | Root `LICENSE` | Retain MIT `LICENSE.txt` & `NOTICE.txt`; convert upfront reference reads to on-demand triggers |
| `microsoft/playwright-cli` | `bca79d3697a752a0b7fbfaeb09bcff18b9dab0a2` | `Apache-2.0` | Root `LICENSE` (Microsoft Corporation) | Retain Apache-2.0 `LICENSE.txt`, `NOTICE.txt`, and Sec 4(b) modification notice |
| `pbakaus/impeccable` | `4832897cc8393c2000e5f0c6d92b85bb1cd7940a` | `Apache-2.0` | Root `LICENSE`, `NOTICE.md` | Prose methodology only (exclude compiled binary); preserve `NOTICE.md` & Sec 4(b) notice |
| `github/awesome-copilot` | `248b8a4c2574212218cf6b219c9d8c6eca1eefca` | `MIT` | Root `LICENSE` (GitHub, Inc.) | Retain MIT `LICENSE.txt` & `NOTICE.txt`; verify per-skill metadata (`eval-driven-dev` excluded) |
| `openai/skills` (verified curated skills w/ `LICENSE.txt` only) | `49f948faa9258a0c61caceaf225e179651397431` | `Apache-2.0` | Per-skill `LICENSE.txt` (`aspnet-core`, `playwright`, `security-best-practices`) | Retain `LICENSE.txt`, `NOTICE.txt`, copyright, and Sec 4(b) notice; strip Codex wording |
| `cloudflare/skills` | `2487fd59c1c1dea517350e38d0a80ec13e03ee30` | `Apache-2.0` | Root `LICENSE` | Retain Apache-2.0 `LICENSE.txt`, `NOTICE.txt`, and Sec 4(b) notice; strip `npx -y` |

## 3. Blocked, Held, and Excluded Sources (Never Copied or Adapted)
| Source | Commit SHA | Classification | Recorded Rationale & Reconsideration Rule |
|--------|------------|----------------|-------------------------------------------|
| `vercel-labs/agent-skills` | `5a37a6329fbad3666c3207392a6a7c0110e92efb` | `LICENSE_BLOCKED` (**Conservative Hold — Decision A2**) | `README.md` and 4 of 9 frontmatters declare `MIT`, but no root `LICENSE` file/text or copyright holder exists. Absence of a root `LICENSE` file is **not** conclusive proof individual components are unlicensed; held conservatively for redistribution while authoring cleanly from official docs. Reconsider periodically if upstream publishes complete license text. |
| `trailofbits/skills` | `149d7b21f4067765b82e67029730b42d228ef4b4` | `LICENSE_BLOCKED` | `CC-BY-SA-4.0` ShareAlike requires derivatives under CC-BY-SA-4.0; incompatible with permissive toolkit distribution. |
| `anthropics/skills` (`doc-coauthoring`, `template`) | `6e83444ffacecd38b93d1be8381967de84a427f6` | `LICENSE_BLOCKED` | No per-skill `LICENSE.txt` and no repository-wide `LICENSE` file. |
| `dat-hoangnguyentuandat/basedkit` (unattributed ClaudeKit skills; `pdf-translate`; `media-processing`; `ui-styling` fonts) | `a58373b6b5c41f39e3a1772813ddacbfe31fe8d1` | `LICENSE_BLOCKED` / `EXCLUDE` | `NOTICE` disclaims ClaudeKit ownership (17+ skills have no license); `AGPL-3.0`, `GPL-3.0` (FFmpeg), and `SIL OFL 1.1` are excluded. Only the MIT `ManagedInstaller` SHA-256 concept was studied architecturally (not copied). |
