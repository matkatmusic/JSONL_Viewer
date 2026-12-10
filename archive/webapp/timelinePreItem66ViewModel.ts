// Split from timelinePreItem66.ts. Revision-timeline view model (#/project/<name>/timeline): one node per reconstruction step across EVERY JSONL in the project, strictly chronological, with git-commit nodes as pick hard-stops.  DOM-free; tested against scenario ground truth.
import { attachSnapshotsToAgentTurns } from "./timelinePreItem66Attach.ts";
import type { FileChange, RevisionIndex, TimelineNode, TurnNode } from "./timelinePreItem66NodeTypes.ts";
import {
    appendSessionEndNodes,
    assignStepNumbers,
    compareTimelineNodes,
    deriveCommitNodes,
    deriveToolCallNodes,
} from "./timelinePreItem66NodeOrdering.ts";
import { checkStepIsOrphaned, deriveFileChanges, indexRevisionsByChangeId } from "./timelinePreItem66RevisionIndex.ts";
import {
    AGENT_TURN_NODE_KIND,
    COMMIT_NODE_KIND,
    TOOL_CALL_NODE_KIND,
    USER_ROLE,
    USER_TURN_NODE_KIND,
} from "./timelinePreItem66Wire.ts";
import type { WireStepSnapshot, WireTimelineDocument } from "./timelinePreItem66Wire.ts";

// A turn's file chips: deriveFileChanges merged over its snapshots, deduped by path (first kind wins, matching deriveFileChanges' own seenPaths convention).
function deriveMergedFileChanges(snapshots: WireStepSnapshot[], revisionIndex: RevisionIndex): FileChange[] {
    const changes: FileChange[] = [];
    const seenPaths = new Set();
    for (const snapshot of snapshots) {
        for (const change of deriveFileChanges(snapshot, revisionIndex)) {
            if (seenPaths.has(change.path)) {
                continue;
            }
            seenPaths.add(change.path);
            changes.push(change);
        }
    }
    return changes;
}

// Orphaned when the turn owns snapshots and EVERY one sits on a rewound branch; a turn with any surviving snapshot — or none at all — stays on the spine.
function checkTurnIsOrphaned(snapshots: WireStepSnapshot[], revisionIndex: RevisionIndex): boolean {
    if (snapshots.length === 0) {
        return false;
    }
    return snapshots.every((snapshot) => checkStepIsOrphaned(snapshot, revisionIndex));
}

// fileChanges + isOrphaned on every turn/session-end node (user turns and session ends own no snapshots, so they resolve to no chips and never orphaned); commit and tool-call nodes carry no snapshots at all and are skipped.
function deriveNodeFileChanges(nodes: TimelineNode[], revisionIndex: RevisionIndex): void {
    for (const node of nodes) {
        if (node.kind === COMMIT_NODE_KIND) {
            continue;
        }
        if (node.kind === TOOL_CALL_NODE_KIND) {
            continue;
        }
        node.fileChanges = deriveMergedFileChanges(node.snapshots, revisionIndex);
        node.isOrphaned = checkTurnIsOrphaned(node.snapshots, revisionIndex);
    }
}

// True when the message text is harness-generated rather than typed/authored: slash-command
// envelopes (<command-message>, <command-name>, <local-command-stdout>) and injected
// <system-reminder> blocks. These render dimmer than genuine user prompts and agent replies.
function checkMessageTextIsSystem(text: string): boolean {
    if (text.includes("<command-")) {
        return true;
    }
    if (text.includes("<local-command-")) {
        return true;
    }
    return text.includes("<system-reminder>");
}

// One timeline node per conversation turn: every user prompt and agent reply is a numbered step; a session-end step closes each session; git commits stay as unnumbered hard stops.  StepSnapshots attach to the first agent reply of their own session at or after them (tool calls run before the reply's text is emitted); leftovers get a synthetic reply node so no file change is ever dropped.
export function buildTurnTimelineViewModel(document: WireTimelineDocument): { nodes: TimelineNode[] } {
    const revisionIndex = indexRevisionsByChangeId(document);
    const turnNodes: TurnNode[] = document.messages.map((message) => ({
        kind: message.role === USER_ROLE ? USER_TURN_NODE_KIND : AGENT_TURN_NODE_KIND,
        when: message.timestamp,
        sessionId: message.sessionId,
        uuid: message.uuid,
        text: message.text,
        isSystem: checkMessageTextIsSystem(message.text),
        snapshots: [],
        gitOperations: [],
    }));
    attachSnapshotsToAgentTurns(turnNodes, document.steps);
    // (item 55) old: attachGitOperationsToAgentTurns(turnNodes, document.gitOperations ?? []); — git rows generalized into standalone tool-call nodes (every Bash call is a toolCall); gitOperations still feed deriveCommitNodes' hard stops.
    const toolCallNodes = deriveToolCallNodes(document);
    appendSessionEndNodes(turnNodes, toolCallNodes);
    const commitNodes = deriveCommitNodes(document);
    const nodes = [...turnNodes, ...commitNodes, ...toolCallNodes].sort(compareTimelineNodes);
    assignStepNumbers(nodes);
    deriveNodeFileChanges(nodes, revisionIndex);
    return { nodes };
}
