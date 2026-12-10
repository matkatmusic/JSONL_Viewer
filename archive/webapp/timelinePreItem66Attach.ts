// Split from timelinePreItem66.ts: attaching snapshots and git operations to agent turns.
import type { SnapshotInstant, TurnNode } from "./timelinePreItem66NodeTypes.ts";
import {
    AGENT_TURN_NODE_KIND,
    BRANCH_OPERATION_KIND,
    COMMIT_OPERATION_KIND,
} from "./timelinePreItem66Wire.ts";
import type { WireGitOperation, WireStepSnapshot } from "./timelinePreItem66Wire.ts";

// True when this agent-turn node is the snapshot's owner candidate: same session, at or after the snapshot (tool calls execute before the assistant's reply text is emitted).
function checkNodeCanOwnSnapshot(node: TurnNode, snapshot: SnapshotInstant): boolean {
    if (node.kind !== AGENT_TURN_NODE_KIND) {
        return false;
    }
    if (node.sessionId !== snapshot.sessionId) {
        return false;
    }
    return node.when >= snapshot.when;
}

// Per snapshot: the FIRST agent-turn node of its own session at or after it (turnNodes are in message order, chronological per session). Ownerless snapshots are always a trailing suffix of their session (steps are chronological), so they collect into ONE synthetic empty-text agent turn per session — no file change is ever silently dropped.
export function attachSnapshotsToAgentTurns(turnNodes: TurnNode[], steps: WireStepSnapshot[]): void {
    const syntheticTurns = new Map<string | undefined, TurnNode>();
    for (const snapshot of steps) {
        const owner = turnNodes.find((node) => checkNodeCanOwnSnapshot(node, snapshot));
        if (owner !== undefined) {
            owner.snapshots.push(snapshot);
            continue;
        }
        const synthetic = syntheticTurns.get(snapshot.sessionId);
        if (synthetic !== undefined) {
            synthetic.snapshots.push(snapshot);
            synthetic.when = snapshot.when;
            continue;
        }
        const trailingTurn: TurnNode = {
            kind: AGENT_TURN_NODE_KIND,
            when: snapshot.when,
            sessionId: snapshot.sessionId,
            text: "",
            snapshots: [snapshot],
            gitOperations: [],
        };
        syntheticTurns.set(snapshot.sessionId, trailingTurn);
        turnNodes.push(trailingTurn);
    }
}

// The chronologically last agent turn of a session, or undefined when the session has none.
function findLastAgentTurnOfSession(turnNodes: TurnNode[], sessionId: string | undefined): TurnNode | undefined {
    let last: TurnNode | undefined;
    for (const node of turnNodes) {
        if (node.kind !== AGENT_TURN_NODE_KIND) {
            continue;
        }
        if (node.sessionId !== sessionId) {
            continue;
        }
        last = node;
    }
    return last;
}

// (item 55) UNUSED since git rows became standalone tool-call nodes (deriveToolCallNodes) — kept per the comment-out-don't-delete convention; delete once the tool-row layout is confirmed.  Per git operation: the FIRST agent-turn node of its own session at or after it — the snapshot attribution rule, reusing its owner check. An operation after the session's last reply (e.g. a final commit) falls back to that last turn so no recorded git command is silently dropped.  Runs AFTER attachSnapshotsToAgentTurns so synthetic trailing turns are already candidates.
export function attachGitOperationsToAgentTurns(turnNodes: TurnNode[], gitOperations: WireGitOperation[]): void {
    for (const operation of gitOperations) {
        const instant = { sessionId: operation.sessionId, when: operation.timestamp };
        const owner = turnNodes.find((node) => checkNodeCanOwnSnapshot(node, instant));
        if (owner !== undefined) {
            owner.gitOperations.push(operation);
            continue;
        }
        const trailing = findLastAgentTurnOfSession(turnNodes, operation.sessionId);
        if (trailing !== undefined) {
            trailing.gitOperations.push(operation);
        }
    }
}

// A git row's text inside the stars, matching the user's reference sketch: `git init`, `git add <paths>`, `git commit "<message>"`, `git branch: <name>`.
export function formatGitOperationLabel(operation: WireGitOperation): string {
    if (operation.detail === "") {
        return `git ${operation.kind}`;
    }
    if (operation.kind === COMMIT_OPERATION_KIND) {
        return `git commit "${operation.detail}"`;
    }
    if (operation.kind === BRANCH_OPERATION_KIND) {
        return `git branch: ${operation.detail}`;
    }
    return `git ${operation.kind} ${operation.detail}`;
}
