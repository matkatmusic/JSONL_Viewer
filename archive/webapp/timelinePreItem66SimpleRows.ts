// Split from timelinePreItem66.ts: the commit, user-turn, session-end, and tool-call row bodies.
import { el, fetchRawRecords } from "../app.ts";
import type { TimelineContext } from "./timelinePreItem66Context.ts";
import { openTranscriptInspectorSynced, openTurnInspector } from "./timelinePreItem66Inspector.ts";
import { openToolCallLine } from "./timelinePreItem66JsonButtons.ts";
import { truncateToolCallSummary } from "./timelinePreItem66Labels.ts";
import type { CommitNode, SessionEndNode, ToolCallNode, TurnNode } from "./timelinePreItem66NodeTypes.ts";
import { renderRowMeta } from "./timelinePreItem66RowMeta.ts";

export function appendCommitRowTop(row: HTMLElement, node: CommitNode): void {
    row.append(el("div", { class: "timeline-row-top" }, [
        el("span", { class: "timeline-step-label", text: "git commit" }),
        el("span", { class: "timeline-tag commit", text: "commit" }),
        el("span", { class: "timeline-prompt", text: node.detail === undefined ? "" : `“${node.detail}”` }),
        el("span", { class: "timeline-time", text: new Date(node.when).toLocaleTimeString() }),
    ]));
}

export function appendUserTurnRowTop(context: TimelineContext, row: HTMLElement, node: TurnNode, index: number, previewPane: HTMLElement): void {
    const rowTop = el("div", { class: "timeline-row-top" }, [
        el("span", { class: "timeline-step-label", text: `Step ${node.stepNumber}` }),
        el("span", { class: "timeline-prompt", text: `“${node.text}”` }),
        renderRowMeta(context, node, index),
    ]);
    rowTop.addEventListener("click", async () => {
        if (context.selectedRow !== null) {
            context.selectedRow.classList.remove("selected");
        }
        context.selectedRow = row;
        row.classList.add("selected");
        context.drawRail();
        await openTurnInspector(context, node, previewPane);
        // (item 50) the drawer open narrows the timeline column and reflows every bubble; center the clicked row against the post-drawer layout (same fix as item 37's anchor route).
        row.scrollIntoView({ block: "center" });
    });
    row.append(rowTop);
}

export function appendSessionEndRowTop(context: TimelineContext, row: HTMLElement, node: SessionEndNode): void {
    const jsonlName = node.sessionId === undefined ? undefined : context.findJsonlForSession(node.sessionId);
    const rowTop = el("div", { class: "timeline-row-top" }, [
        el("span", { class: "timeline-step-label", text: `Step ${node.stepNumber}` }),
        el("span", { class: "timeline-prompt timeline-session-end", text: `end of session ${jsonlName ?? node.sessionId}` }),
        el("span", { class: "timeline-time", text: new Date(node.when).toLocaleTimeString() }),
    ]);
    // Clicking the session-end step opens the session transcript at its LAST line.
    if (jsonlName !== undefined) {
        rowTop.addEventListener("click", async () => {
            const rawLines = await fetchRawRecords(context.project, jsonlName);
            openTranscriptInspectorSynced(context, { jsonlName, rawLines, line: rawLines.length - 1 });
            // (item 50) same post-drawer centering as the turn handlers.
            row.scrollIntoView({ block: "center" });
        });
    }
    row.append(rowTop);
}

export function appendToolCallRow(context: TimelineContext, row: HTMLElement, node: ToolCallNode, index: number, previewPane: HTMLElement): void {
    // Un-bubbled one-liner (item 55): `* <summary, 50 chars> * [{ }] <TS> L:n (of N)`.
    const rowTop = el("div", { class: "timeline-row-top" }, [
        el("span", {
            class: "timeline-gitop",
            text: `* ${truncateToolCallSummary(node.summary)} *`,
            title: `${node.toolName}: ${node.summary}`,
        }),
        el("span", {
            class: "timeline-chip timeline-chip-action",
            title: "Show this tool call's JSON in inspector",
            text: "{ }",
            onclick: (event: Event) => {
                event.stopPropagation();
                openToolCallLine(context, node, previewPane);
            },
        }),
        renderRowMeta(context, node, index),
    ]);
    row.append(rowTop);
    row.append(previewPane);
}
