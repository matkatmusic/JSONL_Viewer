// tools/probe166Definitions.ts — task 167 (spec S1a): shared types, source roots, and path prefixes of the jot source probe.
import { homedir } from "node:os";
import { join } from "node:path";
import { Path, Uuid } from "../jfred/src/structures/domain.ts";
import { ToolName } from "../jfred/src/structures/vocabulary.ts";

// ponytail: MultiEdit/NotebookEdit are real wire tool names not modeled in the engine's ToolName vocabulary; kept local to the probe rather than widening the engine enum.
export const MULTI_EDIT_TOOL = "MultiEdit";
export const NOTEBOOK_EDIT_TOOL = "NotebookEdit";
export const MUTATING_TOOL_NAMES = new Set<string>([ToolName.Write, ToolName.Edit, MULTI_EDIT_TOOL, NOTEBOOK_EDIT_TOOL]);

const HOME = homedir();
export const JOT_PATH_PREFIX = join(HOME, "Programming/jot");
export const PROGRAMMING_PREFIX = join(HOME, "Programming");

export interface SourceRoot {
    label: string;
    dir: string;
}

export const CONVERSATION_ROOTS: SourceRoot[] = [
    { label: "live", dir: join(HOME, ".claude/projects") },
    { label: "claude-data", dir: join(HOME, "Programming/jot-recovery/claude-data/projects") },
    { label: "probe-fixture", dir: join(HOME, "Programming/jot-recovery/probe-fixture-20260615/projects") },
];

export const FILE_HISTORY_ROOTS: SourceRoot[] = [
    { label: "live", dir: join(HOME, ".claude/file-history") },
    { label: "claude-data", dir: join(HOME, "Programming/jot-recovery/claude-data/file-history") },
    { label: "probe-fixture", dir: join(HOME, "Programming/jot-recovery/probe-fixture-20260615/file-history") },
];

export const CLAUDE_DATA_EXTRAS: string[] = ["backups", "sessions", "history.jsonl", "tracked-projects.txt"]
    .map((name) => join(HOME, "Programming/jot-recovery/claude-data", name));

// One file-mutating tool_use on a path under ~/Programming/jot*.
export interface EditEvent {
    rootLabel: string;
    projectFolder: string;
    sessionId: Uuid;
    recordUuid: Uuid;
    timestamp: Date;
    absPath: Path;
    jotRoot: string; // the Programming/<jotRoot> segment, e.g. "jot", "jot-backup"
    relPath: string; // absPath minus the jot-root prefix
    tool: string;
    contentHash: string;
}

export interface ScanResult {
    allEvents: EditEvent[];
    parseFailuresByRoot: Map<string, number>;
    // projectFolder -> rootLabel -> jsonl file names scanned there
    scannedJsonlsByFolder: Map<string, Map<string, string[]>>;
}
