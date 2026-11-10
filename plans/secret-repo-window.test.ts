// Disabled with secret-repo-window.ts: the page now shows every merged row.

// import assert from "node:assert/strict";
// import { test } from "node:test";
// import { addEvent, RowKind, sortRowsByInstant, type RulerRow } from "./secret-repo-rows.ts";
// import { findBestWindowStart } from "./secret-repo-window.ts";
//
// // One row per entry, one second apart: true entries are commit rows, false entries are edit rows.
// function createRowsFromScoringFlags(flags: boolean[]): RulerRow[] {
//   const rowsByInstant = new Map<string, RulerRow>();
//   for (const [index, isCommit] of flags.entries()) {
//     const instantText = new Date(Date.UTC(2026, 0, 1, 0, 0, index)).toISOString();
//     const kind = isCommit ? RowKind.commit : RowKind.edit;
//     addEvent(rowsByInstant, instantText, kind, "a.ts");
//   }
//   return sortRowsByInstant(rowsByInstant);
// }
//
// test("test_window_starts_where_the_most_commit_rows_are", () => {
//   // Scenario: commits cluster at rows 3 to 5; a window of 3 must start at 3.
//   const rows = createRowsFromScoringFlags([false, true, false, true, true, true, false, false]);
//   assert.equal(findBestWindowStart(rows, 3), 3);
// });
//
// test("test_window_prefers_the_first_window_on_a_tie", () => {
//   const rows = createRowsFromScoringFlags([true, false, false, true, false, false]);
//   assert.equal(findBestWindowStart(rows, 3), 0);
// });
//
// test("test_window_is_the_whole_list_when_fewer_rows_than_the_window", () => {
//   const rows = createRowsFromScoringFlags([false, true]);
//   assert.equal(findBestWindowStart(rows, 40), 0);
// });
//
// test("test_snapshot_rows_score_like_commit_rows", () => {
//   const rowsByInstant = new Map<string, RulerRow>();
//   addEvent(rowsByInstant, "2026-01-01T00:00:00.000Z", RowKind.edit, "a.ts");
//   addEvent(rowsByInstant, "2026-01-01T00:00:01.000Z", RowKind.edit, "a.ts");
//   addEvent(rowsByInstant, "2026-01-01T00:00:02.000Z", RowKind.snapshot, "a.ts");
//   addEvent(rowsByInstant, "2026-01-01T00:00:03.000Z", RowKind.snapshot, "a.ts");
//   assert.equal(findBestWindowStart(sortRowsByInstant(rowsByInstant), 2), 2);
// });
