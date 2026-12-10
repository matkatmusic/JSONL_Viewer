// Split from timelinePreItem66.ts: the view-model types.
import type {
    AGENT_TURN_NODE_KIND,
    COMMIT_NODE_KIND,
    SESSION_END_NODE_KIND,
    TOOL_CALL_NODE_KIND,
    USER_TURN_NODE_KIND,
    WireGitOperation,
    WireStepSnapshot,
} from "./timelinePreItem66Wire.ts";

// indexRevisionsByChangeId's entries: one changeId resolved to its displayable revision facts.
export interface RevisionIndexEntry {
    path: string;
    eventKind: string;
    renamedFrom: string | undefined;
    isFirstRevision: boolean;
    isRewound: boolean;
}
export type RevisionIndex = Map<string, RevisionIndexEntry>;

// deriveFileChanges' chips: one displayable file change per distinct path; `when` is the owning snapshot's instant (the chip row's timestamp, item 55).
export interface FileChange {
    path: string;
    eventKind: string;
    renamedFrom: string | undefined;
    isFirstRevision: boolean;
    changeId: string | undefined;
    when: string;
}

// The (sessionId, when) instant snapshot ownership is decided on (checkNodeCanOwnSnapshot).
export interface SnapshotInstant { sessionId?: string; when: string }

// A raw transcript position the inspector can open: (jsonl, its lines, 0-based line index).
export interface TranscriptLocation { jsonlName: string; rawLines: string[]; line: number }

// One conversation turn (user prompt or agent reply); synthetic trailing agent turns carry no uuid.  stepNumber / fileChanges / isOrphaned are stamped on after sorting (assignStepNumbers, deriveNodeFileChanges), hence optional.
export interface TurnNode {
    kind: typeof USER_TURN_NODE_KIND | typeof AGENT_TURN_NODE_KIND;
    when: string;
    sessionId: string | undefined;
    uuid?: string;
    text: string;
    isSystem?: boolean;
    snapshots: WireStepSnapshot[];
    gitOperations: WireGitOperation[];
    stepNumber?: number;
    fileChanges?: FileChange[];
    isOrphaned?: boolean;
    detail?: undefined;
    summary?: undefined;
    toolName?: undefined;
    toolUseId?: undefined;
}

// One session-end terminator per session (appendSessionEndNodes).
export interface SessionEndNode {
    kind: typeof SESSION_END_NODE_KIND;
    when: string;
    sessionId: string;
    snapshots: WireStepSnapshot[];
    stepNumber?: number;
    fileChanges?: FileChange[];
    isOrphaned?: boolean;
    uuid?: undefined;
    text?: undefined;
    isSystem?: undefined;
    gitOperations?: undefined;
    detail?: undefined;
    summary?: undefined;
    toolName?: undefined;
    toolUseId?: undefined;
}

// One git-commit hard stop (deriveCommitNodes); never numbered, never pickable.
export interface CommitNode {
    kind: typeof COMMIT_NODE_KIND;
    when: string;
    sessionId: string | undefined;
    detail?: string;
    uuid?: undefined;
    text?: undefined;
    isSystem?: undefined;
    snapshots?: undefined;
    gitOperations?: undefined;
    stepNumber?: undefined;
    fileChanges?: undefined;
    isOrphaned?: undefined;
    summary?: undefined;
    toolName?: undefined;
    toolUseId?: undefined;
}

// One un-bubbled tool-call row (item 55; deriveToolCallNodes): `* <summary> * [{ }] <TS> L:n`.  Never numbered, never pickable; sorts chronologically among the turns it ran between.
export interface ToolCallNode {
    kind: typeof TOOL_CALL_NODE_KIND;
    when: string;
    sessionId: string | undefined;
    uuid: string;
    toolName: string;
    summary: string;
    toolUseId: string;
    text?: undefined;
    isSystem?: undefined;
    snapshots?: undefined;
    gitOperations?: undefined;
    stepNumber?: undefined;
    fileChanges?: undefined;
    isOrphaned?: undefined;
    detail?: undefined;
}

export type TimelineNode = TurnNode | SessionEndNode | CommitNode | ToolCallNode;
