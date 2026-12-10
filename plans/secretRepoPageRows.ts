// Chooses which merged rows the page shows: all of them.

import type { RulerRow } from "./secretRepoRows.ts";
// import { findBestWindowStart } from "./secret-repo-window.ts";
//
// const WINDOW_ROW_COUNT = 40;

export function pickPageRows(allRows: RulerRow[]): RulerRow[] {
    // const windowStart = findBestWindowStart(allRows, WINDOW_ROW_COUNT);
    // return allRows.slice(windowStart, windowStart + WINDOW_ROW_COUNT);
    return allRows;
}
