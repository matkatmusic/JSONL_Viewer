import assert from "node:assert/strict";
import { test } from "node:test";
import { addEvent, countRowsWithKind, mergeEditsIntoRows, mergeScriptRunsIntoRows, mergeViewIntoRows, RowKind, sortRowsByInstant, type RulerRow } from "./secretRepoRows.ts";

function createEmptyRows(): Map<string, RulerRow> {
    return new Map();
}

test("test_events_at_the_same_instant_share_one_row_and_repeat_paths_collapse", () => {
    // Scenario: two kinds and a repeated path at one exact instant make one row.
    const rows = createEmptyRows();
    // add an edit and a commit at the same instant, then the same edit path again
    addEvent(rows, "2026-01-01T00:00:00.000Z", RowKind.edit, "a.ts");
    addEvent(rows, "2026-01-01T00:00:00.000Z", RowKind.commit, "a.ts");
    addEvent(rows, "2026-01-01T00:00:00.000Z", RowKind.edit, "a.ts");
    // exactly one row exists, holding one edit path and one commit path
    assert.equal(rows.size, 1);
    const row = [...rows.values()][0]!;
    assert.deepEqual([...row.pathsByKind.get(RowKind.edit)!], ["a.ts"]);
    assert.deepEqual([...row.pathsByKind.get(RowKind.commit)!], ["a.ts"]);
});

test("test_events_at_different_instants_make_different_rows", () => {
    const rows = createEmptyRows();
    addEvent(rows, "2026-01-01T00:00:00.000Z", RowKind.edit, "a.ts");
    addEvent(rows, "2026-01-01T00:00:00.001Z", RowKind.edit, "a.ts");
    assert.equal(rows.size, 2);
});

test("test_view_merge_adds_commits_and_snapshots_from_pairs_and_orphans", () => {
    const rows = createEmptyRows();
    // a pair with a commit and a snapshot, plus a disk orphan with a snapshot
    mergeViewIntoRows(rows, {
        pairs: [{ path: "a.ts", commits: [{ instant: "2026-01-01T00:00:01.000Z" }], snapshots: [{ instant: "2026-01-01T00:00:02.000Z" }] }],
        gitOrphans: [],
        diskOrphans: [{ path: "b.ts", snapshots: [{ instant: "2026-01-01T00:00:03.000Z" }] }],
    });
    // the commit row holds a commit, and both snapshot rows hold a snapshot
    const sortedRows = sortRowsByInstant(rows);
    assert.equal(countRowsWithKind(sortedRows, RowKind.commit), 1);
    assert.equal(countRowsWithKind(sortedRows, RowKind.snapshot), 2);
});

test("test_edits_merge_uses_each_edit_kind", () => {
    const rows = createEmptyRows();
    mergeEditsIntoRows(rows, { pairs: [{ path: "a.ts", edits: [{ instant: "2026-01-01T00:00:01.000Z", kind: RowKind.read }, { instant: "2026-01-01T00:00:02.000Z", kind: RowKind.write }] }] });
    const sortedRows = sortRowsByInstant(rows);
    assert.equal(countRowsWithKind(sortedRows, RowKind.read), 1);
    assert.equal(countRowsWithKind(sortedRows, RowKind.write), 1);
});

test("test_script_runs_merge_adds_script_rows", () => {
    const rows = createEmptyRows();
    mergeScriptRunsIntoRows(rows, { pairs: [{ path: "a.ts", scriptRuns: [{ instant: "2026-01-01T00:00:01.000Z" }] }] });
    assert.equal(countRowsWithKind(sortRowsByInstant(rows), RowKind.script), 1);
});

test("test_rows_sort_oldest_first", () => {
    const rows = createEmptyRows();
    addEvent(rows, "2026-01-01T00:00:02.000Z", RowKind.edit, "late.ts");
    addEvent(rows, "2026-01-01T00:00:01.000Z", RowKind.edit, "early.ts");
    const sortedRows = sortRowsByInstant(rows);
    assert.equal(sortedRows[0]!.instant.toISOString(), "2026-01-01T00:00:01.000Z");
});
