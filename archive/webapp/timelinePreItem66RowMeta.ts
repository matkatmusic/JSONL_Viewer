// Split from timelinePreItem66.ts: per-row line labels, chip line locations, and the row meta column.
import { el, fetchRawRecords } from "../app.ts";
import { findLineForChangeId } from "./file-history.ts";
import type { TimelineContext } from "./timelinePreItem66Context.ts";
import { findTranscriptLineForChangeId } from "./timelinePreItem66Inspector.ts";
import type { TimelineNode } from "./timelinePreItem66NodeTypes.ts";

// Each turn's own JSONL line label ("L:<n> (of <total>)", numbered like the details pane), resolved up front — one cached raw fetch per session file.
export async function loadLineLabels(context: TimelineContext): Promise<void> {
    for (const [index, node] of context.nodes.entries()) {
        if (node.uuid === undefined) {
            continue;
        }
        const jsonlName = node.sessionId === undefined ? undefined : context.findJsonlForSession(node.sessionId);
        if (jsonlName === undefined) {
            continue;
        }
        const rawLines = await fetchRawRecords(context.project, jsonlName);
        const line = findLineForChangeId(rawLines, `"uuid":"${node.uuid}"`);
        if (line < 0) {
            continue;
        }
        // Numbered exactly like the details pane's "line <n> / <max>" (0-based, max index).
        context.lineLabels.set(index, `L:${line} (of ${rawLines.length - 1})`);
    }
}

// Per-chip causing-line locations (item 55): each chip's { } opens its file's OWN causing record (the Write/Edit tool_use line — reverting item 47b, user-decided) and its row shows that line's L:n label. Synthetic changeIds resolve to no entry; their chips fall back to the turn's own message line. Keyed `${nodeIndex}:${path}` (chips are deduped by path).
export async function loadChipLineLocations(context: TimelineContext): Promise<void> {
    for (const [index, node] of context.nodes.entries()) {
        for (const change of node.fileChanges ?? []) {
            if (change.changeId === undefined) {
                continue;
            }
            const located = await findTranscriptLineForChangeId(context, change.changeId);
            if (located === undefined) {
                continue;
            }
            context.chipLineLocations.set(`${index}:${change.path}`, located);
        }
    }
}

// The row's right-edge meta column: the timestamp with the turn's JSONL line label under it.
export function renderRowMeta(context: TimelineContext, node: TimelineNode, index: number): HTMLElement {
    const parts = [el("span", { class: "timeline-time", text: new Date(node.when).toLocaleTimeString() })];
    const lineLabel = context.lineLabels.get(index);
    if (lineLabel !== undefined) {
        parts.push(el("span", { class: "timeline-time", text: lineLabel }));
    }
    return el("span", { class: "timeline-meta" }, parts);
}
