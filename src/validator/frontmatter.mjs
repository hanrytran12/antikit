import * as fs from "node:fs";
import * as path from "node:path";
import { hasCrlfBytes, lstatOrNull, readSafeUtf8File, resolveContainedFile } from "./path-safety.mjs";

const MAX_DESC_CHARS = 1024;
const MAX_SKILL_LINES = 500;
const MAX_SKILL_BYTES = 20000;
const BANNED_PATTERNS = [
  { name: "piped-curl-shell", re: /\bcurl\b[^\n|]*\|\s*(?:ba)?sh\b/i },
  { name: "powershell-iex", re: /\bInvoke-Expression\b/i },
  { name: "silent-npx-install", re: /\bnpx\s+(?:--yes|-y)\b/i },
  { name: "claude-md-ref", re: /\bCLAUDE\.md\b/ },
  { name: "claude-tool-ref", re: /\bAskUserQuestion\b/ },
  { name: "claude-webfetch-ref", re: /\bWebFetch\b/ },
  { name: "copilot-selection-var", re: /\$\{selection\}/ },
  { name: "superpowers-prefix", re: /\bsuperpowers:[a-z0-9-]+/i },
  { name: "expo-agents-setup", re: /\bagents:setup\b/ }
];
const NEGATIVE_TRIGGER_RE = /(?:Don't use|Do not use|Not for|Exclude)/i;

export function countLines(text) {
  if (text.length === 0) return 0;
  const trimmed = text.endsWith("\n") ? text.slice(0, -1) : text;
  return trimmed.split("\n").length;
}

export function parseSkillFrontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { ok: false, error: "SKILL.md must begin with valid LF YAML frontmatter delimited by ---" };
  const rawYaml = match[1];
  const body = match[2];
  const fields = {};
  const lines = rawYaml.split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) return { ok: false, error: `Malformed frontmatter line: '${line}'` };
    const key = kv[1];
    let val = kv[2].trim();
    if (val === "|" || val === ">" || val === "|-" || val === ">-") {
      const block = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || lines[i + 1].trim() === "")) {
        i += 1;
        block.push(lines[i].replace(/^\s{2}/, ""));
      }
      val = (val.startsWith(">") ? block.join(" ") : block.join("\n")).trim();
    } else if (val === "" && i + 1 < lines.length && (/^\s+[A-Za-z0-9_-]+:\s*/.test(lines[i + 1]) || /^\s+#/.test(lines[i + 1]))) {
      const nested = {};
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || !lines[i + 1].trim() || lines[i + 1].trim().startsWith("#"))) {
        i += 1;
        const trimmed = lines[i].trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const nkv = trimmed.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (!nkv) return { ok: false, error: `Malformed nested frontmatter line: '${lines[i]}'` };
        nested[nkv[1]] = nkv[2].trim().replace(/^['"]|['"]$/g, "");
      }
      val = nested;
    } else if ((val.startsWith("'") && val.endsWith("'")) || (val.startsWith('"') && val.endsWith('"'))) {
      val = val.slice(1, -1);
    }
    fields[key] = val;
  }
  return { ok: true, fields, body };
}

export function extractRelativeLinks(markdown) {
  const withoutFences = markdown.replace(/^```[\s\S]*?^```/gm, "");
  const links = [];
  const re = /\[[^\]]+\]\(([^)]+)\)/g;
  for (const m of withoutFences.matchAll(re)) {
    const raw = (m[1] ?? "").trim().split("#")[0].trim();
    if (!raw || /^(?:https?:|mailto:|#)/i.test(raw)) continue;
    links.push(raw);
  }
  return [...new Set(links)];
}

export function scanBannedPatterns(text, label, errors) {
  for (const rule of BANNED_PATTERNS) {
    if (rule.re.test(text)) errors.push(`${label}: forbidden pattern '${rule.name}' detected`);
  }
}

export function validateSkillDirectory(rootDir, skillEntry) {
  const errors = [];
  const skillDirRel = `skills/${skillEntry.ownerBundle}/${skillEntry.id}`;
  let skillFile;
  try {
    skillFile = readSafeUtf8File(rootDir, skillEntry.canonicalPath);
  } catch (err) {
    return { errors: [`${skillEntry.id}: ${err instanceof Error ? err.message : String(err)}`], metrics: null };
  }
  const parsed = parseSkillFrontmatter(skillFile.text);
  if (!parsed.ok) return { errors: [`${skillEntry.id}: ${parsed.error}`], metrics: null };

  const { fields } = parsed;
  if (fields.name !== skillEntry.id) errors.push(`${skillEntry.id}: frontmatter name '${String(fields.name)}' != id`);
  if (typeof fields.description !== "string" || !fields.description.trim()) errors.push(`${skillEntry.id}: frontmatter description must be a non-empty string`);
  if (Object.prototype.hasOwnProperty.call(fields, "allowed-tools")) {
    errors.push(`${skillEntry.id}: experimental 'allowed-tools' frontmatter is forbidden`);
  }
  const desc = typeof fields.description === "string" ? fields.description.trim() : "";
  if (desc.length > MAX_DESC_CHARS) errors.push(`${skillEntry.id}: description (${desc.length} chars) exceeds ${MAX_DESC_CHARS}`);
  if (!NEGATIVE_TRIGGER_RE.test(desc)) errors.push(`${skillEntry.id}: description must include explicit negative trigger`);

  const skillLines = countLines(skillFile.text);
  const skillBytes = skillFile.buffer.length;
  if (skillLines >= MAX_SKILL_LINES) errors.push(`${skillEntry.id}: SKILL.md has ${skillLines} lines (must be < ${MAX_SKILL_LINES})`);
  if (skillBytes > MAX_SKILL_BYTES) errors.push(`${skillEntry.id}: SKILL.md has ${skillBytes} bytes (must be <= ${MAX_SKILL_BYTES})`);
  scanBannedPatterns(skillFile.text, skillEntry.canonicalPath, errors);

  for (const relLink of extractRelativeLinks(parsed.body)) {
    if (relLink.includes("..") || relLink.startsWith("/") || relLink.includes("\\")) {
      errors.push(`${skillEntry.id}: unsafe relative link '${relLink}'`);
      continue;
    }
    if (relLink.split("/").length > 2) {
      errors.push(`${skillEntry.id}: relative link '${relLink}' must be <= 1 directory level deep`);
    }
    try {
      resolveContainedFile(rootDir, `${skillDirRel}/${relLink}`);
    } catch (err) {
      errors.push(`${skillEntry.id}: broken or unsafe reference '${relLink}': ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  let referenceCount = 0;
  let totalReferenceBytes = 0;
  const refsAbs = path.join(path.resolve(rootDir), skillDirRel, "references");
  const refStat = lstatOrNull(refsAbs);
  if (refStat) {
    if (refStat.isSymbolicLink() || !refStat.isDirectory()) {
      errors.push(`${skillEntry.id}: references/ must be a real directory, not a symlink`);
    } else {
      for (const entry of fs.readdirSync(refsAbs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        if (entry.isSymbolicLink()) {
          errors.push(`${skillEntry.id}: symlink rejected in references/${entry.name}`);
          continue;
        }
        if (entry.isDirectory()) {
          errors.push(`${skillEntry.id}: nested directory references/${entry.name} violates 1-level depth rule`);
          continue;
        }
        if (!entry.name.endsWith(".md")) continue;
        const refRel = `${skillDirRel}/references/${entry.name}`;
        try {
          const rf = readSafeUtf8File(rootDir, refRel);
          referenceCount += 1;
          totalReferenceBytes += rf.buffer.length;
          const rLines = countLines(rf.text);
          if (rLines >= MAX_SKILL_LINES) errors.push(`${refRel}: ${rLines} lines (must be < ${MAX_SKILL_LINES})`);
          if (rf.buffer.length > MAX_SKILL_BYTES) errors.push(`${refRel}: ${rf.buffer.length} bytes (must be <= ${MAX_SKILL_BYTES})`);
          scanBannedPatterns(rf.text, refRel, errors);
        } catch (err) {
          errors.push(`${skillEntry.id}: ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    }
  }

  for (const cap of Array.isArray(skillEntry.absorbedCapabilities) ? skillEntry.absorbedCapabilities : []) {
    if (typeof cap?.referencePath === "string") {
      try {
        resolveContainedFile(rootDir, `${skillDirRel}/${cap.referencePath}`);
      } catch (err) {
        errors.push(`${skillEntry.id}: missing or unsafe absorbedCapabilities reference '${cap.referencePath}': ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  for (const legalField of ["licenseFilePath", "noticeFilePath"]) {
    const legalRel = skillEntry.license?.[legalField];
    if (typeof legalRel === "string") {
      try {
        const lf = readSafeUtf8File(rootDir, legalRel);
        if (hasCrlfBytes(lf.buffer) || !lf.text.trim()) errors.push(`${skillEntry.id}: empty or CRLF ${legalRel}`);
      } catch (err) {
        errors.push(`${skillEntry.id}: missing or unsafe ${legalField} '${legalRel}': ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  const metrics = { descriptionChars: desc.length, skillLines, skillBytes, referenceCount, totalReferenceBytes };
  const cb = skillEntry.contextBudget;
  if (cb) {
    for (const key of Object.keys(metrics)) {
      if (cb[key] !== metrics[key]) errors.push(`${skillEntry.id}: contextBudget.${key} (${cb[key]}) != measured (${metrics[key]})`);
    }
  }
  return { errors, metrics };
}
