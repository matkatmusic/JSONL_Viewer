// tests/probe166ReportSections.test.ts — checks the section 2, 3, 4 and 6 renderers of the probe166 report.
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderConflictSection, renderOverlapSection, renderReplicationSection, renderTallySections } from "../tools/probe166ReportSections.ts";
import { buildSyntheticFindings } from "./probe166Fixtures.ts";

test("renderReplicationSection reports zero duplicate events for distinct records", () => {
    const lines = renderReplicationSection(buildSyntheticFindings());
    assert.ok(lines.some((line) => line.includes("seen in more than one root): 0 of 2 total events.")));
});

test("renderOverlapSection counts the overlapping rel-paths in its header", () => {
    const lines = renderOverlapSection(buildSyntheticFindings());
    assert.equal(lines[0], "## 3. Cross-source overlaps (after dedupe): 1 rel-paths edited from >1 project folder");
});

test("renderConflictSection lists both events of a candidate pair", () => {
    const lines = renderConflictSection(buildSyntheticFindings());
    assert.equal(lines[0], "## 4. Conflict candidates: 1 cross-folder event pairs <24h apart with differing content");
    assert.ok(lines.some((line) => line.includes("content hash-a")));
    assert.ok(lines.some((line) => line.includes("content hash-b")));
});

test("renderTallySections prints the parse-failure count per root", () => {
    const lines = renderTallySections(buildSyntheticFindings());
    assert.ok(lines.includes("- live: 3 unparseable lines skipped"));
});
