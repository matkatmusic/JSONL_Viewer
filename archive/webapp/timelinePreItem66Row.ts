// Split from timelinePreItem66.ts: one timeline row (session header, rewound divider, row shell, kind dispatch).
import { el, fetchRawRecords, routeToConversation } from "../app.ts";
import { appendAgentTurnRow } from "./timelinePreItem66AgentTurnRow.ts";
import type { SelectbarActions } from "./timelinePreItem66AgentTurnRow.ts";
import type { TimelineContext } from "./timelinePreItem66Context.ts";
import { openTranscriptInspectorSynced } from "./timelinePreItem66Inspector.ts";
import type { TimelineNode } from "./timelinePreItem66NodeTypes.ts";
import { ORPHAN_LANE_COLOR, UNATTRIBUTED_SESSION_LABEL } from "./timelinePreItem66SessionColors.ts";
import {
    appendCommitRowTop,
    appendSessionEndRowTop,
    appendToolCallRow,
    appendUserTurnRowTop,
} from "./timelinePreItem66SimpleRows.ts";
import {
    AGENT_TURN_NODE_KIND,
    COMMIT_NODE_KIND,
    SESSION_END_NODE_KIND,
    TOOL_CALL_NODE_KIND,
    USER_TURN_NODE_KIND,
} from "./timelinePreItem66Wire.ts";

function appendSessionHeader(context: TimelineContext, body: HTMLElement, node: TimelineNode, sessionKey: string): void {
    const color = context.sessionColors.get(node.sessionId!) ?? ORPHAN_LANE_COLOR;
    const jsonlName = node.sessionId === undefined ? undefined : context.findJsonlForSession(node.sessionId);
    // The session link opens the transcript in the inspector drawer, keeping the timeline visible — never navigates away from it.
    const openSessionTranscript = async (event: Event) => {
        event.preventDefault();
        const rawLines = await fetchRawRecords(context.project, jsonlName!);
        openTranscriptInspectorSynced(context, { jsonlName: jsonlName!, rawLines, line: 0 });
    };
    const header = el("div", { class: "timeline-session", "data-color": color, "data-session": sessionKey }, [
        el("span", { class: "swatch", style: `background:${color}` }),
        jsonlName !== undefined
            ? el("a", { href: routeToConversation(context.project, jsonlName), text: sessionKey.slice(0, 8), onclick: openSessionTranscript })
            : el("span", { text: sessionKey.slice(0, 8) }),
        el("span", { class: "muted", text: jsonlName ?? "", onclick: (jsonlName === undefined ? undefined : openSessionTranscript) as EventListener }),
        el("span", { class: "line" }),
    ]);
    body.append(header);
}

export function renderTimelineRow(context: TimelineContext, selectbarActions: SelectbarActions, body: HTMLElement, node: TimelineNode, index: number, previousNode: TimelineNode | null): void {
    const sessionKey = node.sessionId ?? UNATTRIBUTED_SESSION_LABEL;
    if (previousNode === null || (previousNode.sessionId ?? UNATTRIBUTED_SESSION_LABEL) !== sessionKey) {
        appendSessionHeader(context, body, node, sessionKey);
    }
    if (previousNode !== null && previousNode.isOrphaned === true && node.isOrphaned !== true) {
        body.append(el("div", { class: "timeline-divider" }, [
            el("span", { text: "↺ rewound — steps above are orphaned" }),
            el("span", { class: "line" }),
        ]));
    }

    const previewPane = el("div", { class: "hidden" });
    const row = el("div", {
        class: `timeline-row${node.isOrphaned ? " orphan" : ""}${node.isSystem ? " system" : ""}`,
        "data-node-kind": node.kind,
        "data-session": sessionKey,
    });
    if (node.isOrphaned) {
        row.setAttribute("data-branch", "orphan");
    }
    if (node.kind === COMMIT_NODE_KIND) {
        appendCommitRowTop(row, node);
    }
    if (node.kind === USER_TURN_NODE_KIND) {
        appendUserTurnRowTop(context, row, node, index, previewPane);
    }
    if (node.kind === SESSION_END_NODE_KIND) {
        appendSessionEndRowTop(context, row, node);
    }
    if (node.kind === AGENT_TURN_NODE_KIND) {
        appendAgentTurnRow(context, selectbarActions, row, node, index, sessionKey, previewPane);
    }
    if (node.kind === TOOL_CALL_NODE_KIND) {
        appendToolCallRow(context, row, node, index, previewPane);
    }
    body.append(row);
    context.nodeRows.set(index, row);
}
