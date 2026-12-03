import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { test } from "node:test";
import { parseSkillFrontmatter, validateSkillDirectory } from "../src/validator/frontmatter.mjs";
import { validateToolkit } from "../src/validator/index.mjs";
import { hasCrlfBytes } from "../src/validator/path-safety.mjs";

const ROOT = process.cwd();
const EXPECTED_IDS = ["code-review", "fastapi", "project-ideation"];

function readLfText(relPath) {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  assert.equal(hasCrlfBytes(buf), false, `CRLF detected in ${relPath}`);
  return buf.toString("utf8");
}

test("only the 3 approved Phase 3B representative skills exist and pass strict Skill Standard budgets", () => {
  const res = validateToolkit(ROOT);
  assert.equal(res.ok, true, `Toolkit validation failed:\n${res.errors.join("\n")}`);

  const reg = JSON.parse(readLfText("registry/skills.json"));
  const ids = reg.skills.map((s) => s.id).sort();
  assert.deepEqual(ids, EXPECTED_IDS);

  for (const s of reg.skills) {
    assert.equal(s.status, "STATIC_VALIDATED", `${s.id} must remain STATIC_VALIDATED`);
    assert.equal(s.compatibility.antigravity, "DOCS_VERIFIED", `${s.id} must remain DOCS_VERIFIED`);
    assert.equal(s.evaluation.staticStatus, "PASS");
    assert.equal(s.evaluation.behavioralStatus, "NOT_RUN", `${s.id} must not claim behavioral PASS yet`);
    assert.equal(s.evaluation.lastEvaluatedAt, null);
    assert.ok(s.contextBudget.descriptionChars <= 350, `${s.id} description exceeds 350-char target`);
    assert.ok(s.contextBudget.skillLines <= 250, `${s.id} SKILL.md exceeds 250-line target`);
    assert.ok(s.contextBudget.skillBytes <= 20000, `${s.id} SKILL.md exceeds 20,000-byte cap`);
    assert.ok(s.contextBudget.referenceCount >= 1, `${s.id} must use progressive on-demand references`);

    const check = validateSkillDirectory(ROOT, s);
    assert.deepEqual(check.errors, [], `Directory errors for ${s.id}: ${check.errors.join("; ")}`);
    assert.deepEqual(check.metrics, s.contextBudget);

    const parsed = parseSkillFrontmatter(readLfText(s.canonicalPath));
    assert.equal(parsed.ok, true);
    assert.match(parsed.fields.description, /Don't use for/i);
  }
});

test("Decision B3 legal artifacts (LICENSE.txt, NOTICE.txt, root NOTICE, THIRD_PARTY_LICENSES.md) are complete", () => {
  const ideLic = readLfText("skills/core/project-ideation/LICENSE.txt");
  const ideNot = readLfText("skills/core/project-ideation/NOTICE.txt");
  assert.ok(ideLic.includes("Copyright (c) 2025 Addy Osmani") && ideLic.includes("Copyright (c) 2025 Jesse Vincent"));
  assert.ok(ideNot.includes("e997ac5b9a74eab332d5e9793bb38a38c8cfdd74") && ideNot.includes("22f0b463e7a5e579904dd6211a520321035526f7"));

  const revLic = readLfText("skills/core/code-review/LICENSE.txt");
  const revNot = readLfText("skills/core/code-review/NOTICE.txt");
  assert.ok(revLic.includes("Copyright (c) 2025 Addy Osmani") && revLic.includes("MIT License"));
  assert.ok(revNot.includes("e997ac5b9a74eab332d5e9793bb38a38c8cfdd74"));

  assert.equal(fs.existsSync(path.join(ROOT, "skills/backend/fastapi/LICENSE.txt")), false);
  assert.equal(fs.existsSync(path.join(ROOT, "skills/backend/fastapi/NOTICE.txt")), false);

  const rootNotice = readLfText("NOTICE");
  const thirdParty = readLfText("THIRD_PARTY_LICENSES.md");
  for (const needle of ["project-ideation", "code-review", "e997ac5b9a74eab332d5e9793bb38a38c8cfdd74", "22f0b463e7a5e579904dd6211a520321035526f7"]) {
    assert.ok(rootNotice.includes(needle), `NOTICE missing ${needle}`);
    assert.ok(thirdParty.includes(needle), `THIRD_PARTY_LICENSES.md missing ${needle}`);
  }
});

test("each representative skill satisfies required domain depth, conditional ref triggers, and Harness non-interference", () => {
  const ideation = readLfText("skills/core/project-ideation/SKILL.md");
  for (const token of ["Lightweight Mode", "Comprehensive Mode", "POC", "MVP", "Not Doing", "Decision Log", "STOP before coding", "npx harness gate", "references/ideation-artifact-templates.md"]) {
    assert.ok(ideation.includes(token), `project-ideation SKILL.md missing '${token}'`);
  }

  const fastapi = readLfText("skills/backend/fastapi/SKILL.md");
  const fastapiAsyncRef = readLfText("skills/backend/fastapi/references/async-lifespan-and-db.md");
  const fastapiTestRef = readLfText("skills/backend/fastapi/references/testing-security-and-errors.md");
  for (const token of ["https://fastapi.tiangolo.com/", "https://docs.pydantic.dev/latest/", "ConfigDict", "field_validator", "model_dump", "Annotated", "Depends", "asynccontextmanager", "Do not over-architect", "references/async-lifespan-and-db.md", "references/testing-security-and-errors.md"]) {
    assert.ok(fastapi.includes(token), `fastapi SKILL.md missing '${token}'`);
  }
  assert.ok(fastapiAsyncRef.includes("lifespan") && fastapiAsyncRef.includes("BackgroundTasks"));
  assert.ok(fastapiTestRef.includes("ASGITransport") && fastapiTestRef.includes("dependency_overrides"));

  const review = readLfText("skills/core/code-review/SKILL.md");
  for (const token of ["Strictly Read-Only", "Blocking", "Non-Blocking", "False Positives", "npx harness gate", "never edit", "references/review-checklist-and-remedies.md"]) {
    assert.ok(review.toLowerCase().includes(token.toLowerCase()), `code-review SKILL.md missing '${token}'`);
  }

  const coreBundle = JSON.parse(readLfText("bundles/core.json"));
  const backendBundle = JSON.parse(readLfText("bundles/backend.json"));
  assert.deepEqual([...coreBundle.skills].sort(), ["code-review", "project-ideation"]);
  assert.deepEqual(backendBundle.skills, ["fastapi"]);
  assert.equal(fs.existsSync(path.join(ROOT, "src/installer")), false, "Installer must not exist in Phase 3B");
  assert.equal(fs.existsSync(path.join(ROOT, "bin")), false, "CLI bin/ must not exist in Phase 3B");
});
