import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseJSONL } from "../../archive/jsonlTreeViewer/parseJsonl.ts";

test("test_parseJSONL_keeps_valid_lines_and_skips_malformed_and_blank_lines", () => {
    // Scenario: parseJSONL reads one entry per valid line and records each raw line.
    // Steps: write a file with one valid line, one blank line, and one malformed line.
    const directory = mkdtempSync(join(tmpdir(), "jsonl-tree-"));
    const filePath = join(directory, "in.jsonl");
    writeFileSync(filePath, `{"type":"user","uuid":"u1"}\n\nnot json\n`);
    // Parse the file.
    const entries = parseJSONL(filePath);
    // Only the valid line remains, with its raw text attached.
    assert.equal(entries.length, 1);
    assert.equal(entries[0]!.uuid, "u1");
    assert.equal(entries[0]!._rawLine, `{"type":"user","uuid":"u1"}`);
});
