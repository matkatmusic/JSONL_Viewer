// Split from timelinePreItem66.ts: one file's button row, and the (unused) git-operation row.
import { el } from "../app.ts";
import { formatGitOperationLabel } from "./timelinePreItem66Attach.ts";
import type { TimelineContext } from "./timelinePreItem66Context.ts";
import { renderFileChip } from "./timelinePreItem66FileChip.ts";
import { showFilePreview, showRevisionDiff } from "./timelinePreItem66FilePreview.ts";
import { openTranscriptInspectorSynced, openTurnInspector } from "./timelinePreItem66Inspector.ts";
import { showGitOperationJson } from "./timelinePreItem66JsonButtons.ts";
import type { FileChange, TurnNode } from "./timelinePreItem66NodeTypes.ts";
import { computeSnapshotJumpRoute } from "./timelinePreItem66SnapshotJump.ts";
import type { WireGitOperation } from "./timelinePreItem66Wire.ts";

// One file's button row: [ name ] [{ }] [+/-] [⤷] <TS> L:n — revision state, the file's OWN causing line, the revision's computed diff, the snapshot jump, and the causing line's timestamp + label (item 55). The action buttons need a resolvable changeId.
export function renderFileButtonRow(context: TimelineContext, node: TurnNode, nodeIndex: number, change: FileChange, previewPane: HTMLElement): HTMLElement {
    const causingLocation = context.chipLineLocations.get(`${nodeIndex}:${change.path}`);
    const buttons = [renderFileChip(change, (event: Event) => {
        event.stopPropagation();
        showFilePreview(context, node, change, event.currentTarget as HTMLElement);
    })];
    if (change.changeId !== undefined) {
        buttons.push(el("span", {
            class: "timeline-chip timeline-chip-action",
            title: "Show this file's causing record in inspector",
            text: "{ }",
            onclick: (event: Event) => {
                event.stopPropagation();
                // (item 55, closing item 53) old: openTurnInspector(node, previewPane); — reverted item 47b: the chip opens its file's OWN causing line (e.g. the Write tool_use), user-decided; synthetic changeIds keep the turn fallback.
                if (causingLocation === undefined) {
                    openTurnInspector(context, node, previewPane);
                    return;
                }
                openTranscriptInspectorSynced(context, causingLocation);
            },
        }));
        buttons.push(el("span", {
            class: "timeline-chip timeline-chip-action",
            title: "Show Diff in Inspector",
            text: "+/-",
            onclick: (event: Event) => {
                event.stopPropagation();
                showRevisionDiff(context, change, event.currentTarget as HTMLElement);
            },
        }));
        const jumpRoute = computeSnapshotJumpRoute(context.project, context.reconstructionDocument.filesTouched, change);
        if (jumpRoute !== undefined) {
            buttons.push(el("span", {
                class: "timeline-chip timeline-chip-action",
                title: "Jump to File History Snapshot",
                text: "⤷",
                onclick: (event: Event) => {
                    event.stopPropagation();
                    location.hash = jumpRoute;
                },
            }));
        }
    }
    // The chip row's meta (item 55): the snapshot's timestamp, plus the causing line's L:n label when it resolved (same numbering as the details pane).
    buttons.push(el("span", { class: "timeline-time", text: new Date(change.when).toLocaleTimeString() }));
    if (causingLocation !== undefined) {
        buttons.push(el("span", {
            class: "timeline-time",
            text: `L:${causingLocation.line} (of ${causingLocation.rawLines.length - 1})`,
        }));
    }
    return el("div", { class: "timeline-chip-row" }, buttons);
}

// (item 55) UNUSED since git rows became tool-call rows (the TOOL_CALL_NODE_KIND branch in renderTimelineRow) — kept per the comment-out-don't-delete convention; delete once confirmed.  One git row: `* git <label> * (time)` plus a { } button opening the Bash tool_use line that ran the command in the details pane (same button shape as the file rows').
export function renderGitOperationRow(context: TimelineContext, operation: WireGitOperation, previewPane: HTMLElement): HTMLElement {
    const parts = [el("span", {
        class: "timeline-gitop",
        text: `* ${formatGitOperationLabel(operation)} * (${new Date(operation.timestamp).toLocaleTimeString()})`,
        title: operation.command,
    })];
    if (operation.uuid !== undefined) {
        parts.push(el("span", {
            class: "timeline-chip timeline-chip-action",
            title: "Show JSON for git command in inspector",
            text: "{ }",
            onclick: (event: Event) => {
                event.stopPropagation();
                showGitOperationJson(context, operation, previewPane);
            },
        }));
    }
    return el("div", { class: "timeline-chip-row" }, parts);
}
