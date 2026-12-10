import { summarizeContent } from "./summarizeContent.ts";
import type { DiffData, DiffHunk, RawNode, VisNode } from "./types.ts";

export function toVisNode(raw: RawNode): VisNode {
    const tr = raw.entry.toolUseResult as Record<string, unknown> | undefined;
    const hasDiff = tr !== undefined && "originalFile" in tr;
    const diffFile = hasDiff ? (tr?.filePath as string ?? null) : null;
    let diffData: DiffData | null = null;
    if (hasDiff && tr) {
        const sp = tr.structuredPatch as DiffHunk[] | undefined;
        const opType = (tr.type as string) ?? (tr.oldString !== undefined ? "edit" : "unknown");
        diffData = {
            filePath: (tr.filePath as string) ?? "",
            opType,
            hunks: Array.isArray(sp) ? sp : [],
            content: opType === "create" ? (tr.content as string ?? null) : null,
        };
    }
    return {
        uuid: raw.uuid,
        entryType: raw.entry.type,
        role: raw.entry.message?.role ?? raw.entry.type,
        messageId: raw.entry.message?.id ?? null,
        isSidechain: raw.entry.isSidechain ?? false,
        contentSummary: summarizeContent(raw.entry),
        timestamp: raw.entry.timestamp ?? "",
        lineIndex: raw.lineIndex,
        visibleChildren: [],
        toolChildren: [],
        hasDiff,
        diffFile,
        diffData,
    };
}

// Hidden nodes are collapsed out, their children promoted to the nearest visible ancestor.
export function collectVisibleChildren(raw: RawNode): VisNode[] {
    const result: VisNode[] = [];
    for (const child of raw.children) {
        if (child.displayable) {
            const vis = toVisNode(child);
            vis.visibleChildren = collectVisibleChildren(child);
            result.push(vis);
        }
        else {
            result.push(...collectVisibleChildren(child));
        }
    }
    return result;
}

export function buildVisibleRoots(rawRoots: RawNode[]): VisNode[] {
    const visRoots: VisNode[] = [];
    for (const raw of rawRoots) {
        if (raw.displayable) {
            const vis = toVisNode(raw);
            vis.visibleChildren = collectVisibleChildren(raw);
            visRoots.push(vis);
        }
        else {
            visRoots.push(...collectVisibleChildren(raw));
        }
    }
    return visRoots;
}
