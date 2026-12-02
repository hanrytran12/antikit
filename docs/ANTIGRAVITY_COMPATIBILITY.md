# Google Antigravity Compatibility Specification

> Status: Documentation facts `VERIFIED` (2026-12-02); Live runtime behaviors `UNKNOWN` / `NOT_RUN` (validated early in Phase 3 via `docs/RUNTIME_VALIDATION_PLAN.md`).

## 1. Platform Scope (`VERIFIED`)
- Google Antigravity is the **sole** target Agent execution platform for AntiKit.
- AntiKit does **not** ship Claude Code, Codex, Cursor, Windsurf, or multi-provider adapter layers.
- AntiKit skills are **model-agnostic** across models available inside Antigravity (never hardcoding DeepSeek, Gemini, Claude, or OpenAI model IDs or provider-specific tool names).

## 2. Verified Antigravity Discovery Specification (`VERIFIED` via Live Docs)
Sources: `antigravity.google/docs/{skills,customization-discovery,plugins,rules}.md` and built-in `agy-customizations` skill.
- **Workspace Skill Directory**: `<workspace-root>/.agents/skills/<skill-name>/SKILL.md` (backward-compatible legacy `.agent/skills/`, `_agents/skills/`, `_agent/skills/`).
- **Personal / Global Skill Directory**: `~/.gemini/config/skills/<skill-name>/SKILL.md` (shared by App, CLI, IDE; CLI also reads `~/.gemini/skills/`).
- **Scan Depth Constraint**: Antigravity scans skill directories **strictly one level deep**. Nested paths like `.agents/skills/backend/fastapi/SKILL.md` are skipped unless flattened or individually declared in `.agents/skills.json`.
- **Optional Manifest (`.agents/skills.json`)**: Supports `entries[]`, `inherits[]`, `include_only[]`, `exclude[]`. **Does NOT support wildcards** and **does NOT expand `~`**.
- **Precedence Order**: (1) Repo personal dir (`.gemini/config.json`) > (2) Workspace `.agents/` & manifests > (3) Global `~/.gemini/config/` > (4) Built-in skills (CLI `~/.gemini/skills/` overrides all).
- **Activation Modes**: Autonomous model matching using frontmatter `name` + `description`, or explicit `/<skill-name>` slash invocation (CLI supports `/skills reload`).

## 3. Decoupled Source Layout vs Installed Consumer Layout (`PROPOSED`)
- **AntiKit Source Repository**: `skills/<owner-bundle>/<skill-id>/SKILL.md` — clean bundle ownership for maintainers (not directly pointed at by Antigravity one-level workspace scanning).
- **Installed Consumer Target**: Flattened `<target>/.agents/skills/<skill-id>/SKILL.md` (with 1-level `references/`, `templates/`, `examples/`, `assets/`, `scripts/` preserved inside each skill folder).
- **Zero Root Rule Mutation**: AntiKit never edits a target repository's `AGENTS.md`, `GEMINI.md`, or `.agents/rules/`.

## 4. Platform Limits & Measurable Context-Efficiency Strategy (`VERIFIED` Limits / `PROPOSED` Targets)
| Antigravity Hard Limit (`VERIFIED`) | AntiKit Measurable Metric | Target / Hard Cap |
|-------------------------------------|---------------------------|-------------------|
| Shared **20,000-token** customization budget across active skills, subagents, workflows, MCP tools (evicts largest descriptions to name-only on overflow) | 1. Installed skill count<br>2. Discovery metadata bytes/tokens<br>3. Active skill description chars | Selective bundle install (never bulk-install 113 skills); description `<= 350` chars target (`1,024` hard cap) |
| **24,000-byte** preloaded body limit (truncates bottom; `agy plugin validate` warns) | 4. Loaded `SKILL.md` lines & bytes | Target `<= 250` lines (prefer `< 200` when lossless); hard cap `< 500` lines and `<= 20,000` bytes |
| **800-line / 46,080-byte** per-read file ceiling | 5. On-demand loaded reference size<br>6. Total effective context per task | Each `references/*.md` `< 500` lines & `<= 20,000` bytes; explicit load-trigger conditions prevent unneeded reads |

Reducing skill count alone does not guarantee lower effective context usage if descriptions or always-loaded skill bodies bloat. Context efficiency is measured across all 6 metrics above during Phase 3 static validation and behavioral pilots.

## 5. Cross-Platform Portability (Windows, macOS, Linux)
- Pure UTF-8 with LF (`\n`, zero CR bytes) across all Markdown, JSON, JS/MJS/TS, YAML, and `.sh` files (`.gitattributes` enforces `eol=lf`).
- Forward-slash relative paths inside all `SKILL.md` links (`references/foo.md`), never OS-specific backslashes or hardcoded drive letters.
- Shell examples must avoid unguarded POSIX-only assumptions (`mktemp`/`umask` without cross-platform note) and respect Windows PowerShell quoting rules where relevant.

## 6. Unverified Runtime Assumptions (`UNKNOWN` / `NOT_RUN` Until Phase 3)
The following behaviors are documented by Antigravity or assumed from docs and MUST be live-verified in Phase 3 (`docs/RUNTIME_VALIDATION_PLAN.md`) before advancing any skill to `RUNTIME_VERIFIED` or `RELEASE_READY`:
1. Live `.agents/skills/<skill-id>/SKILL.md` discovery & activation in Antigravity App/CLI/IDE on Windows paths.
2. Live negative-trigger suppression (`"Don't use for..."`) and on-demand `references/` progressive disclosure.
3. Optional `.agents/skills.json` relative forward-slash loading on Windows.
4. Runtime behavior of `allowed-tools` frontmatter (`UNKNOWN` — never relied upon for security).
