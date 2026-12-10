// tests/probe_166_report.test.ts — smoke check that the task-167 probe report renders every section and preserves the hand-maintained section 5 verbatim.
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildNotesMarkdown } from "../tools/probe166Report.ts";
import { HAND_SECTION_HEADER } from "../tools/probe166ReportShared.ts";
import { buildSyntheticFindings } from "./probe166Fixtures.ts";

test("buildNotesMarkdown renders every numbered section", () => {
    const notesMarkdown = buildNotesMarkdown(buildSyntheticFindings());
    assert.ok(notesMarkdown.includes("## 1. Source inventory"));
    assert.ok(notesMarkdown.includes("## 2. Replication map"));
    assert.ok(notesMarkdown.includes("## 3. Cross-source overlaps"));
    assert.ok(notesMarkdown.includes("## 4. Conflict candidates"));
    assert.ok(notesMarkdown.includes(HAND_SECTION_HEADER));
    assert.ok(notesMarkdown.includes("## 6. Parse-failure tally"));
});

test("buildNotesMarkdown preserves the hand-maintained section verbatim", () => {
    const notesMarkdown = buildNotesMarkdown(buildSyntheticFindings());
    assert.ok(notesMarkdown.includes("HAND-WRITTEN VERDICT LINE"));
});

test("buildNotesMarkdown reports the overlap and conflict counts", () => {
    const notesMarkdown = buildNotesMarkdown(buildSyntheticFindings());
    assert.ok(notesMarkdown.includes("1 rel-paths edited from >1 project folder"));
    assert.ok(notesMarkdown.includes("1 cross-folder event pairs <24h apart"));
});
