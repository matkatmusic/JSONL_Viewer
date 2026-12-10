// Split from timelinePreItem66.ts. Wire-string discriminants mirror src/structures/vocabulary.ts — the webapp is a plain-JS browser runtime that cannot import the TS enums; the tests assert equivalence against the real enum members.

export const COMMIT_NODE_KIND = "commit";
export const USER_TURN_NODE_KIND = "user-turn";
export const AGENT_TURN_NODE_KIND = "agent-turn";
export const SESSION_END_NODE_KIND = "session-end";
export const TOOL_CALL_NODE_KIND = "tool-call";
export const USER_ROLE = "user";
export const EDIT_EVENT_KIND = "edit";
export const COMMIT_OPERATION_KIND = "commit";
export const BRANCH_OPERATION_KIND = "branch";

// ── local wire types ──────────────────────────────────────────────────────────────── The document arrives via fetch + JSON.parse, so ids/paths/dates are plain strings on the wire; these declare only the fields this view reads.

export interface WireRename { from: string; to: string }
export interface WireRevision { kind: string; changeId: string; timestamp: string; rename?: WireRename }
export interface WireFileHistory { target: string; revisions: WireRevision[] }
export interface WireMessage { role: string; timestamp: string; sessionId?: string; uuid: string; text: string }
export interface WireStepSnapshot {
    index: number;
    when: string;
    sessionId?: string;
    changeIds: string[];
    changedPaths: string[];
    files: Record<string, string>;
}
export interface WireGitOperation {
    kind: string;
    detail: string;
    command: string;
    timestamp: string;
    sessionId?: string;
    uuid?: string;
}
export interface WireCommitMarker { timestamp: string; sessionId?: string }
// One non-file-edit tool call (item 55): summary is its one-line command/path/pattern; uuid is the record the row's line label and { } button resolve through; toolUseId joins the call to its hook attachments and tool_result lines.
export interface WireToolCall {
    toolName: string;
    summary: string;
    timestamp: string;
    sessionId?: string;
    uuid: string;
    toolUseId: string;
}
export interface WireTimelineDocument {
    filesTouched: WireFileHistory[];
    rewoundFilesTouched: WireFileHistory[];
    messages: WireMessage[];
    steps: WireStepSnapshot[];
    gitOperations?: WireGitOperation[];
    commitMarkers: WireCommitMarker[];
    // Optional: an older cached document lacks the field (same convention as gitOperations).
    toolCalls?: WireToolCall[];
}
export interface WireJsonlFile { fileName: string }
export interface WireProjectListing { name: string; jsonlFiles: WireJsonlFile[] }
