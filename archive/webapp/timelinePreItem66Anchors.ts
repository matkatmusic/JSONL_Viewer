// Split from timelinePreItem66.ts: the session and line anchors of the timeline route.
import { fetchRawRecords } from "../app.ts";
import type { TimelineContext } from "./timelinePreItem66Context.ts";
import { openTranscriptInspectorSynced } from "./timelinePreItem66Inspector.ts";
import { findTimelineNodeIndexForRawLine } from "./timelinePreItem66RawLineOwner.ts";

// Session anchor: scroll to and highlight the session's first node.
export function applySessionAnchor(body: HTMLElement, anchorJsonl: string): void {
    const anchorSession = anchorJsonl.replace(/\.jsonl$/, "");
    const target = body.querySelector(`.timeline-session[data-session="${anchorSession}"]`);
    if (target !== null) {
        target.scrollIntoView({ block: "start" });
        target.classList.add("anchored");
    }
}

// Line anchor: scroll to the step owning the raw line and open the inspector on that exact line (openStepInspector would re-derive first-matching changeId and could land elsewhere).
export async function applyLineAnchor(context: TimelineContext, anchorJsonl: string, anchorLine: string): Promise<void> {
    const rawLines = await fetchRawRecords(context.project, anchorJsonl);
    const rawLineIndex = Number(anchorLine);
    const nodeIndex = findTimelineNodeIndexForRawLine(context.nodes, rawLines[rawLineIndex] ?? "");
    const anchoredRow = context.nodeRows.get(nodeIndex);
    if (anchoredRow !== undefined) {
        anchoredRow.classList.add("anchored");
        // item 37: scroll moved below openTranscriptInspector — opening the drawer shrinks
        // the timeline column and reflows every bubble, so centering must run against the
        // post-drawer layout.
        // anchoredRow.scrollIntoView({ block: "center" });
    }
    openTranscriptInspectorSynced(context, { jsonlName: anchorJsonl, rawLines, line: rawLineIndex });
    anchoredRow?.scrollIntoView({ block: "center" });
}
