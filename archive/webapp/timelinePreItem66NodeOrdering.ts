// Split from timelinePreItem66.ts: node ordering, numbering, and the commit / tool-call / session-end node derivations.
import type { CommitNode, SessionEndNode, TimelineNode, ToolCallNode, TurnNode } from "./timelinePreItem66NodeTypes.ts";
import {
    COMMIT_NODE_KIND,
    COMMIT_OPERATION_KIND,
    SESSION_END_NODE_KIND,
    TOOL_CALL_NODE_KIND,
} from "./timelinePreItem66Wire.ts";
import type { WireTimelineDocument } from "./timelinePreItem66Wire.ts";

// Tie-break rank for nodes sharing a timestamp: turns first (a commit records the state the turn built up), then tool rows (they ran after the reply they follow, item 55), then commits, then session ends (they close the session after everything in it).
function computeNodeKindRank(kind: TimelineNode["kind"]): number {
    if (kind === SESSION_END_NODE_KIND) {
        return 3;
    }
    if (kind === COMMIT_NODE_KIND) {
        return 2;
    }
    if (kind === TOOL_CALL_NODE_KIND) {
        return 1;
    }
    return 0;
}

// Chronological; ties resolved by kind rank, insertion order otherwise (sort is stable).
export function compareTimelineNodes(a: TimelineNode, b: TimelineNode): number {
    if (a.when < b.when) {
        return -1;
    }
    if (a.when > b.when) {
        return 1;
    }
    return computeNodeKindRank(a.kind) - computeNodeKindRank(b.kind);
}

// Commit pick hard-stops: from the document's commit operations (which carry the message) when it ships gitOperations; an older cached document lacks the field and falls back to commitMarkers.
export function deriveCommitNodes(document: WireTimelineDocument): CommitNode[] {
    if (document.gitOperations === undefined) {
        return document.commitMarkers.map((marker) => ({
            kind: COMMIT_NODE_KIND,
            when: marker.timestamp,
            sessionId: marker.sessionId,
        }));
    }
    return document.gitOperations
        .filter((operation) => operation.kind === COMMIT_OPERATION_KIND)
        .map((operation) => ({
            kind: COMMIT_NODE_KIND,
            when: operation.timestamp,
            sessionId: operation.sessionId,
            detail: operation.detail,
        }));
}

// One un-bubbled row per document tool call (item 55); the sort interleaves them chronologically with the turns they ran between.
export function deriveToolCallNodes(document: WireTimelineDocument): ToolCallNode[] {
    return (document.toolCalls ?? []).map((call) => ({
        kind: TOOL_CALL_NODE_KIND,
        when: call.timestamp,
        sessionId: call.sessionId,
        uuid: call.uuid,
        toolName: call.toolName,
        summary: call.summary,
        toolUseId: call.toolUseId,
    }));
}

// One session-end node per distinct session (insertion order), timestamped at the session's last turn OR tool call — the end node closes the session after everything in it (a trailing `git add` row must precede its session end, item 55); compareTimelineNodes ranks it after everything else sharing that timestamp. Unattributed turns (no sessionId — e.g. script executions) are not a session and get no end node.
export function appendSessionEndNodes(turnNodes: (TurnNode | SessionEndNode)[], toolCallNodes: ToolCallNode[]): void {
    const lastTurnTimes = new Map<string, string>();
    const noteSessionInstant = (sessionId: string | undefined, when: string): void => {
        if (sessionId === undefined) {
            return;
        }
        const latest = lastTurnTimes.get(sessionId);
        if (latest === undefined) {
            lastTurnTimes.set(sessionId, when);
            return;
        }
        if (when > latest) {
            lastTurnTimes.set(sessionId, when);
        }
    };
    for (const node of turnNodes) {
        noteSessionInstant(node.sessionId, node.when);
    }
    for (const node of toolCallNodes) {
        noteSessionInstant(node.sessionId, node.when);
    }
    for (const [sessionId, when] of lastTurnTimes) {
        turnNodes.push({ kind: SESSION_END_NODE_KIND, when, sessionId, snapshots: [] });
    }
}

// Walk the sorted nodes: user turns, agent turns, and session ends get stepNumber 1..N continuously across sessions; commit nodes and tool-call rows stay unnumbered.
export function assignStepNumbers(nodes: TimelineNode[]): void {
    let stepNumber = 0;
    for (const node of nodes) {
        if (node.kind === COMMIT_NODE_KIND) {
            continue;
        }
        if (node.kind === TOOL_CALL_NODE_KIND) {
            continue;
        }
        stepNumber += 1;
        node.stepNumber = stepNumber;
    }
}
