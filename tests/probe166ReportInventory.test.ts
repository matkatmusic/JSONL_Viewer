// tests/probe166ReportInventory.test.ts — checks the section 1 (source inventory) renderer of the probe166 report.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeClaudeDataExtra, renderInventorySection, renderSourceInventoryRows } from "../tools/probe166ReportInventory.ts";
import { buildSyntheticFindings } from "./probe166Fixtures.ts";

test("renderSourceInventoryRows renders one row per source", () => {
    const rows = renderSourceInventoryRows(buildSyntheticFindings().scanResult);
    assert.equal(rows.length, 2);
    assert.ok(rows.some((row) => row.startsWith("| live | -Users-matkatmusicllc-Programming-jot | 0 | 1 | 1 |")));
});

test("describeClaudeDataExtra marks a missing path as MISSING", () => {
    assert.equal(describeClaudeDataExtra("/tmp/probe166-no-such-path"), "- `/tmp/probe166-no-such-path` — MISSING");
});

test("renderInventorySection starts with the section 1 header and shows MISSING for an absent file-history dir", () => {
    const lines = renderInventorySection(buildSyntheticFindings());
    assert.equal(lines[0], "## 1. Source inventory");
    assert.ok(lines.includes("| live | /tmp/none | MISSING | 0 |"));
});
