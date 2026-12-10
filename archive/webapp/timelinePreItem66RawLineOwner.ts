// Split from timelinePreItem66.ts: which timeline node owns a raw JSONL line.
import type { TimelineNode } from "./timelinePreItem66NodeTypes.ts";
import {
    AGENT_TURN_NODE_KIND,
    TOOL_CALL_NODE_KIND,
    USER_TURN_NODE_KIND,
} from "./timelinePreItem66Wire.ts";

// True when an agent turn owns the raw line: one of its snapshots' changeIds appears verbatim in the line text (the inverse of findLineForChangeId's substring convention), or the line IS the turn's own message record (its "uuid":"…" field, item 55 — so stepping onto a reply's record line selects the reply's step).
function isRawLineOwnedByAgentTurn(node: TimelineNode, rawLineText: string): boolean {
    if (node.kind !== AGENT_TURN_NODE_KIND) {
        return false;
    }
    if (node.uuid !== undefined) {
        const ownRecordMarker = `"uuid":"${node.uuid}"`;
        const lineIsOwnRecord = rawLineText.includes(ownRecordMarker);
        if (lineIsOwnRecord) {
            return true;
        }
    }
    for (const snapshot of node.snapshots) {
        for (const changeId of snapshot.changeIds) {
            const lineCarriesChangeId = rawLineText.includes(changeId);
            if (lineCarriesChangeId) {
                return true;
            }
        }
    }
    return false;
}

// True when a tool-call row's own record IS the raw line (its "uuid":"…" field) — the ls row and its rtk-rewrite row share a toolUseId, so each row's own line must resolve by record first.
function isRawLineOwnedByToolCallRecord(node: TimelineNode, rawLineText: string): boolean {
    if (node.kind !== TOOL_CALL_NODE_KIND) {
        return false;
    }
    return rawLineText.includes(`"uuid":"${node.uuid}"`);
}

// True when the raw line references a tool-call row's toolUseId verbatim — hook attachments and tool_result records carry the toolu id, mapping those lines back to the call that ran (item 55).
function isRawLineOwnedByToolCallToolUseId(node: TimelineNode, rawLineText: string): boolean {
    if (node.kind !== TOOL_CALL_NODE_KIND) {
        return false;
    }
    return rawLineText.includes(node.toolUseId!);
}

// True when a user turn owns the raw line: the line IS its message record — the uuid must appear as the record's own "uuid":"…" field. A bare-substring match would fire on lines that merely REFERENCE the prompt (a file-history-snapshot's inner snapshot.messageId, a parentUuid) and wrongly re-select an earlier step (the s39 lines-49/50 → Step 3 bug, item 55).
function isRawLineOwnedByUserTurn(node: TimelineNode, rawLineText: string): boolean {
    if (node.kind !== USER_TURN_NODE_KIND) {
        return false;
    }
    return rawLineText.includes(`"uuid":"${node.uuid!}"`);
}

type OwnershipCheck = (node: TimelineNode, rawLineText: string) => boolean;

// The index of the first node the ownership check accepts; -1 when none does.
function findFirstOwnerIndex(nodes: TimelineNode[], rawLineText: string, isOwner: OwnershipCheck): number {
    for (const [index, node] of nodes.entries()) {
        const nodeOwnsLine = isOwner(node, rawLineText);
        if (nodeOwnsLine) {
            return index;
        }
    }
    return -1;
}

// The index of the timeline node owning the raw JSONL line; -1 when no node matches (e.g. a summary line, or a snapshot line whose changeIds resolve to no node). Tiers, most specific first: (1) agent turns by changeId / own record line — a file-history-snapshot line embeds BOTH a changeId and the uuid of the prompt that triggered it, and such a line is about the file change, not the prompt; (2) tool-call rows by their own record line; (3) tool-call rows by toolUseId (hook attachments, tool_results); (4) user turns by their own record line.
export function findTimelineNodeIndexForRawLine(nodes: TimelineNode[], rawLineText: string): number {
    const agentTurnIndex = findFirstOwnerIndex(nodes, rawLineText, isRawLineOwnedByAgentTurn);
    if (agentTurnIndex >= 0) {
        return agentTurnIndex;
    }
    const toolCallRecordIndex = findFirstOwnerIndex(nodes, rawLineText, isRawLineOwnedByToolCallRecord);
    if (toolCallRecordIndex >= 0) {
        return toolCallRecordIndex;
    }
    const toolCallReferenceIndex = findFirstOwnerIndex(nodes, rawLineText, isRawLineOwnedByToolCallToolUseId);
    if (toolCallReferenceIndex >= 0) {
        return toolCallReferenceIndex;
    }
    return findFirstOwnerIndex(nodes, rawLineText, isRawLineOwnedByUserTurn);
}
