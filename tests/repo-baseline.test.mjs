import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { test } from "node:test";
import { countLines, hasCrlfBytes, verifyRepository } from "../scripts/verify-repo.mjs";

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "antikit-baseline-"));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("hasCrlfBytes detects CR bytes and accepts pure LF", () => {
  assert.equal(hasCrlfBytes(Buffer.from("line1\nline2\n", "utf8")), false);
  assert.equal(hasCrlfBytes(Buffer.from("line1\r\nline2\r\n", "utf8")), true);
});

test("countLines counts newline-delimited lines accurately", () => {
  assert.equal(countLines(""), 0);
  assert.equal(countLines("one\n"), 1);
  assert.equal(countLines("one\ntwo\nthree\n"), 3);
});

test("verifyRepository passes on the live antikit workspace", () => {
  const result = verifyRepository(process.cwd());
  assert.equal(result.ok, true, `Unexpected errors: ${result.errors.join("; ")}`);
  assert.ok(result.checkedCount > 0);
});

test("verifyRepository fails on CRLF, invalid JSON, and >= 200-line script files", () => {
  withTempDir((dir) => {
    fs.mkdirSync(path.join(dir, "scripts"), { recursive: true });
    fs.writeFileSync(path.join(dir, "package.json"), "{ invalid json", "utf8");
    fs.writeFileSync(path.join(dir, "feature_list.json"), "{\"features\":[]}\r\n", "utf8");
    fs.writeFileSync(path.join(dir, "scripts", "too-long.mjs"), `${"export const x = 1;\n".repeat(200)}`, "utf8");

    const result = verifyRepository(dir);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.includes("Invalid JSON in package.json")));
    assert.ok(result.errors.some((e) => e.includes("CRLF detected in feature_list.json")));
    assert.ok(result.errors.some((e) => e.includes("scripts/too-long.mjs has 200 lines")));
  });
});

test("verifyRepository fails when required JSON manifests are missing", () => {
  withTempDir((dir) => {
    const result = verifyRepository(dir);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.includes("Missing required file: package.json")));
    assert.ok(result.errors.some((e) => e.includes("Missing required file: feature_list.json")));
  });
});
