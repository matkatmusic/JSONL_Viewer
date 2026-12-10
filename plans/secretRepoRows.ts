// Ruler rows for the secret-repo mockup: viewer wire views merged by exact instant.

// The page's slider adds kinds in this order, and its row JSON keys follow it.
export enum RowKind {
    snapshot = "snapshot",
    commit = "commit",
    write = "write",
    edit = "edit",
    read = "read",
    script = "script",
}
export const ROW_KIND_ORDER = [RowKind.snapshot, RowKind.commit, RowKind.write, RowKind.edit, RowKind.read, RowKind.script];

export type RowPaths = Map<RowKind, Set<string>>;
export interface RulerRow { instant: Date; pathsByKind: RowPaths }

interface WireSnapshot { instant: string }
export interface WireView {
    pairs: { path: string; commits: { instant: string }[]; snapshots?: WireSnapshot[] }[];
    gitOrphans: { path: string; snapshots?: WireSnapshot[] }[];
    diskOrphans: { path: string; snapshots?: WireSnapshot[] }[];
}
export interface WireEditsView { pairs: { path: string; edits: { instant: string; kind: RowKind }[] }[] }
export interface WireScriptRunsView { pairs: { path: string; scriptRuns: { instant: string }[] }[] }

function getOrCreateRow(rowsByInstant: Map<string, RulerRow>, instant: Date): RulerRow {
    const key = instant.toISOString();
    const existingRow = rowsByInstant.get(key);
    if (existingRow !== undefined) {
        return existingRow;
    }
    const newRow: RulerRow = { instant, pathsByKind: new Map() };
    rowsByInstant.set(key, newRow);
    return newRow;
}

function getOrCreatePaths(row: RulerRow, kind: RowKind): Set<string> {
    const existingPaths = row.pathsByKind.get(kind);
    if (existingPaths !== undefined) {
        return existingPaths;
    }
    const newPaths = new Set<string>();
    row.pathsByKind.set(kind, newPaths);
    return newPaths;
}

export function addEvent(rowsByInstant: Map<string, RulerRow>, instantText: string, kind: RowKind, path: string): void {
    const row = getOrCreateRow(rowsByInstant, new Date(instantText));
    const paths = getOrCreatePaths(row, kind);
    paths.add(path);
}

export function mergeViewIntoRows(rowsByInstant: Map<string, RulerRow>, view: WireView): void {
    for (const pair of view.pairs) {
        for (const commit of pair.commits) {
            addEvent(rowsByInstant, commit.instant, RowKind.commit, pair.path);
        }
    }
    for (const owner of [...view.pairs, ...view.gitOrphans, ...view.diskOrphans]) {
        for (const snapshot of owner.snapshots ?? []) {
            addEvent(rowsByInstant, snapshot.instant, RowKind.snapshot, owner.path);
        }
    }
}

export function mergeEditsIntoRows(rowsByInstant: Map<string, RulerRow>, editsView: WireEditsView): void {
    for (const pair of editsView.pairs) {
        for (const edit of pair.edits) {
            addEvent(rowsByInstant, edit.instant, edit.kind, pair.path);
        }
    }
}

export function mergeScriptRunsIntoRows(rowsByInstant: Map<string, RulerRow>, scriptRunsView: WireScriptRunsView): void {
    for (const pair of scriptRunsView.pairs) {
        for (const run of pair.scriptRuns) {
            addEvent(rowsByInstant, run.instant, RowKind.script, pair.path);
        }
    }
}

function compareRowsByInstant(left: RulerRow, right: RulerRow): number {
    return left.instant.getTime() - right.instant.getTime();
}

export function sortRowsByInstant(rowsByInstant: Map<string, RulerRow>): RulerRow[] {
    const rows = [...rowsByInstant.values()];
    rows.sort(compareRowsByInstant);
    return rows;
}

export function countRowsWithKind(rows: RulerRow[], kind: RowKind): number {
    let rowsWithKind = 0;
    for (const row of rows) {
        const hasKind = row.pathsByKind.has(kind);
        if (hasKind) {
            rowsWithKind++;
        }
    }
    return rowsWithKind;
}
