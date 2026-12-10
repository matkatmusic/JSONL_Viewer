// Split from timelinePreItem66.ts: the snapshot-jump route of a file chip.
import { routeToFileHistory } from "../app.ts";
import { findRevisionForChangeId } from "./file-history.ts";
import type { WireFileHistory } from "./timelinePreItem66Wire.ts";

// The file-history route a chip's revision jumps to ("#/project/<p>/file/<path>/rev/<n>"), or undefined when the change carries no changeId or it resolves to no surviving revision number (re-stamped synthetic ids, blob names without an anchored revision) — those chips get no jump button rather than a dead link.
export function computeSnapshotJumpRoute(project: string, filesTouched: WireFileHistory[], change: { path: string; changeId?: string }): string | undefined {
    if (change.changeId === undefined) {
        return undefined;
    }
    const revisionLink = findRevisionForChangeId(filesTouched, change.changeId, undefined);
    if (revisionLink === undefined) {
        return undefined;
    }
    if (revisionLink.revisionNumber === undefined) {
        return undefined;
    }
    return `${routeToFileHistory(project, revisionLink.target)}/rev/${revisionLink.revisionNumber}`;
}
