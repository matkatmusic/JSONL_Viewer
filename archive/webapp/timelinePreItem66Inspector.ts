// Split from timelinePreItem66.ts: opening the transcript inspector from timeline steps.
import { el, fetchRawRecords } from "../app.ts";
import { openTranscriptInspector } from "../inspector.ts";
import { findLineForChangeId } from "./file-history.ts";
import type { TimelineContext } from "./timelinePreItem66Context.ts";
import type { TranscriptLocation, TurnNode } from "./timelinePreItem66NodeTypes.ts";
import { findTimelineNodeIndexForRawLine } from "./timelinePreItem66RawLineOwner.ts";

// The transcript line carrying a changeId, probed across the project's JSONLs (raw text is cached after the first fetch); undefined for synthetic changeIds that match no line.
export async function findTranscriptLineForChangeId(context: TimelineContext, changeId: string): Promise<TranscriptLocation | undefined> {
    for (const file of context.listing?.jsonlFiles ?? []) {
        const rawLines = await fetchRawRecords(context.project, file.fileName);
        const line = findLineForChangeId(rawLines, changeId);
        if (line >= 0) {
            return { jsonlName: file.fileName, rawLines, line };
        }
    }
    return undefined;
}

// Item 43: keep the timeline's selected bubble on the step owning the inspector's shown line, so Prev/Next (and in-inspector jumps) walk the selection along the timeline. A line owned by no node (summary records, snapshot lines with re-stamped changeIds) keeps the current selection.
function syncSelectedRowToShownLine(context: TimelineContext, rawLines: string[], shownLine: number): void {
    const nodeIndex = findTimelineNodeIndexForRawLine(context.nodes, rawLines[shownLine] ?? "");
    if (nodeIndex === -1) {
        return;
    }
    const row = context.nodeRows.get(nodeIndex);
    if (row === undefined) {
        return;
    }
    if (row === context.selectedRow) {
        return;
    }
    if (context.selectedRow !== null) {
        context.selectedRow.classList.remove("selected");
    }
    context.selectedRow = row;
    row.classList.add("selected");
    // Item 45: bring the newly selected bubble into view; "nearest" scrolls only when the bubble is outside the pane, so in-view steps don't jump.
    row.scrollIntoView({ block: "nearest" });
    context.drawRail();
}

// Every timeline transcript-inspector open routes through this wrapper so line changes inside the inspector sync the timeline selection (item 43).
export function openTranscriptInspectorSynced(context: TimelineContext, options: { jsonlName: string; rawLines: string[]; line: number }): void {
    openTranscriptInspector({
        ...options,
        onJumpToLine: (shownLine) => syncSelectedRowToShownLine(context, options.rawLines, shownLine),
    });
}

// ── inspector jump (requirement 6): turn -> first resolvable changeId -> (jsonl, line) ──
async function openStepInspector(context: TimelineContext, node: TurnNode, previewPane: HTMLElement): Promise<void> {
    for (const snapshot of node.snapshots) {
        for (const changeId of snapshot.changeIds) {
            const located = await findTranscriptLineForChangeId(context, changeId);
            if (located !== undefined) {
                openTranscriptInspectorSynced(context, located);
                return;
            }
        }
    }
    // Synthetic changeIds (user-edit / evidence splices) match no JSONL line — say so instead of opening the inspector on nothing.
    previewPane.classList.remove("hidden");
    previewPane.replaceChildren(el("div", { class: "muted", text: "no transcript line for this step (synthetic change id)" }));
    context.drawRail();
}

// Clicking a turn opens the transcript drawer on the message's OWN JSONL line (the record embedding its uuid — findLineForChangeId is a generic substring scan, so it resolves uuids too). Synthetic agent turns carry no uuid and fall back to the changeId scan above.
export async function openTurnInspector(context: TimelineContext, node: TurnNode, previewPane: HTMLElement): Promise<void> {
    if (node.uuid === undefined) {
        openStepInspector(context, node, previewPane);
        return;
    }
    const jsonlName = context.findJsonlForSession(node.sessionId);
    if (jsonlName === undefined) {
        openStepInspector(context, node, previewPane);
        return;
    }
    const rawLines = await fetchRawRecords(context.project, jsonlName);
    // Prefer the record whose OWN uuid field matches — a bare-uuid scan would land on the file-history-snapshot line that references the message as its messageId.
    let line = findLineForChangeId(rawLines, `"uuid":"${node.uuid}"`);
    if (line < 0) {
        line = findLineForChangeId(rawLines, node.uuid);
    }
    if (line < 0) {
        openStepInspector(context, node, previewPane);
        return;
    }
    openTranscriptInspectorSynced(context, { jsonlName, rawLines, line });
}
