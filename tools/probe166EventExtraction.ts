// tools/probe166EventExtraction.ts — task 167 (spec S1a): pure helpers that turn one conversation-log record into jot edit events.
import { createHash } from "node:crypto";
import { Path, Uuid } from "../jfred/src/structures/domain.ts";
import { BlockType, ToolName } from "../jfred/src/structures/vocabulary.ts";
import { JOT_PATH_PREFIX, MULTI_EDIT_TOOL, MUTATING_TOOL_NAMES, PROGRAMMING_PREFIX } from "./probe166Definitions.ts";
import type { EditEvent, SourceRoot } from "./probe166Definitions.ts";

export function hashText(text: string): string {
    return createHash("sha256").update(text).digest("hex").slice(0, 12);
}

// Content evidence for conflict detection (NOT reconstruction): hash the tool input.
export function deriveContentHash(toolName: string, input: Record<string, unknown>): string {
    if (toolName === ToolName.Write) {
        return hashText(String(input.content ?? ""));
    }
    if (toolName === ToolName.Edit) {
        return hashText(String(input.old_string ?? "") + " " + String(input.new_string ?? ""));
    }
    if (toolName === MULTI_EDIT_TOOL) {
        return hashText(JSON.stringify(input.edits ?? []));
    }
    return hashText(String(input.new_source ?? "")); // NotebookEdit
}

// Split an absolute path under ~/Programming/jot* into its jot root dir + rel path.
export function splitJotPath(absPath: string): { jotRoot: string; relPath: string } | null {
    if (!absPath.startsWith(JOT_PATH_PREFIX)) {
        return null;
    }
    const afterProgramming = absPath.slice(PROGRAMMING_PREFIX.length + 1);
    const firstSlash = afterProgramming.indexOf("/");
    if (firstSlash < 0) {
        return { jotRoot: afterProgramming, relPath: "" };
    }
    return { jotRoot: afterProgramming.slice(0, firstSlash), relPath: afterProgramming.slice(firstSlash + 1) };
}

function buildEventFromBlock(root: SourceRoot, projectFolder: string, sessionId: Uuid, record: any, block: any): EditEvent | null {
    if (block?.type !== BlockType.tool_use) {
        return null;
    }
    if (!MUTATING_TOOL_NAMES.has(block.name)) {
        return null;
    }
    const rawPath = String(block.input?.file_path ?? block.input?.notebook_path ?? "");
    const splitPath = splitJotPath(rawPath);
    if (splitPath === null) {
        return null;
    }
    return {
        rootLabel: root.label,
        projectFolder,
        sessionId,
        recordUuid: new Uuid(String(record.uuid ?? "")),
        timestamp: new Date(String(record.timestamp ?? 0)),
        absPath: new Path(rawPath),
        jotRoot: splitPath.jotRoot,
        relPath: splitPath.relPath,
        tool: String(block.name),
        contentHash: deriveContentHash(String(block.name), block.input ?? {}),
    };
}

export function collectEventsFromRecord(root: SourceRoot, projectFolder: string, sessionId: Uuid, record: any): EditEvent[] {
    const contentBlocks = record?.message?.content;
    if (!Array.isArray(contentBlocks)) {
        return [];
    }
    const collectedEvents: EditEvent[] = [];
    for (const block of contentBlocks) {
        const editEvent = buildEventFromBlock(root, projectFolder, sessionId, record, block);
        if (editEvent === null) {
            continue;
        }
        collectedEvents.push(editEvent);
    }
    return collectedEvents;
}
