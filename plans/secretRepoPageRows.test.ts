import assert from "node:assert/strict";
import { test } from "node:test";
import { addEvent, RowKind, sortRowsByInstant, type RulerRow } from "./secretRepoRows.ts";
import { pickPageRows } from "./secretRepoPageRows.ts";

function createRowsWithOneEditEach(rowCount: number): RulerRow[] {
    const rowsByInstant = new Map<string, RulerRow>();
    for (let index = 0; index < rowCount; index++) {
        const instantText = new Date(Date.UTC(2026, 0, 1, 0, 0, index)).toISOString();
        addEvent(rowsByInstant, instantText, RowKind.edit, "a.ts");
    }
    return sortRowsByInstant(rowsByInstant);
}

test("test_page_keeps_every_merged_row_when_there_are_more_than_forty", () => {
    // Scenario: 100 merged rows go in, so 100 rows come out in the same order.
    const allRows = createRowsWithOneEditEach(100);
    const pageRows = pickPageRows(allRows);
    assert.equal(pageRows.length, 100);
    assert.equal(pageRows[0], allRows[0]);
    assert.equal(pageRows[99], allRows[99]);
});

test("test_page_keeps_every_row_when_there_are_fewer_than_forty", () => {
    assert.equal(pickPageRows(createRowsWithOneEditEach(5)).length, 5);
});
