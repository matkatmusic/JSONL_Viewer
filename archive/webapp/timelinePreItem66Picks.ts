// Split from timelinePreItem66.ts: pick segments, pick legality, and the range summary.
import type { TimelineNode } from "./timelinePreItem66NodeTypes.ts";
import { AGENT_TURN_NODE_KIND, COMMIT_NODE_KIND } from "./timelinePreItem66Wire.ts";

// Only an agent turn that owns surviving snapshots can be picked — user prompts, session ends, snapshot-less replies, and orphaned turns all sit in no segment.
export function checkNodeIsPickable(node: TimelineNode): boolean {
    if (node.kind !== AGENT_TURN_NODE_KIND) {
        return false;
    }
    if (node.isOrphaned) {
        return false;
    }
    return node.snapshots.length > 0;
}

// One pick-segment id per node: commit nodes end their segment (hard stops) and, like every unpickable node, belong to none (null). Picks are only legal inside a single segment.
export function computePickSegments(nodes: TimelineNode[]): (number | null)[] {
    const segments: (number | null)[] = [];
    let segment = 0;
    for (const node of nodes) {
        if (node.kind === COMMIT_NODE_KIND) {
            segments.push(null);
            segment += 1;
            continue;
        }
        if (checkNodeIsPickable(node)) {
            segments.push(segment);
            continue;
        }
        segments.push(null);
    }
    return segments;
}

// A pick is legal when empty, or when every picked node shares ONE segment and the picked set is exactly the pickable nodes between its min and max index (orphans inside the span are skipped, not gaps; a commit inside the span always splits the segment, so it can never be crossed).
export function checkPickIsLegal(nodes: TimelineNode[], pickedNodeIndexes: number[]): boolean {
    if (pickedNodeIndexes.length === 0) {
        return true;
    }
    const segments = computePickSegments(nodes);
    const pickedSegments = new Set(pickedNodeIndexes.map((index) => segments[index]));
    if (pickedSegments.size > 1) {
        return false;
    }
    const [segment] = pickedSegments;
    if (segment === null) {
        return false;
    }
    if (segment === undefined) {
        return false;
    }
    const min = Math.min(...pickedNodeIndexes);
    const max = Math.max(...pickedNodeIndexes);
    const picked = new Set(pickedNodeIndexes);
    for (let index = min; index <= max; index += 1) {
        if (segments[index] !== segment) {
            continue;
        }
        if (!picked.has(index)) {
            return false;
        }
    }
    return true;
}

// The selection bar's summary: picked turn count, DISTINCT file paths across the picked nodes, and the 1-based SNAPSHOT index range for the /api/range-patch call (the server still speaks snapshot indexes; a turn spans every snapshot it owns).
export function computeRangeSummary(nodes: TimelineNode[], pickedNodeIndexes: number[]) {
    const pickedNodes = pickedNodeIndexes.map((index) => nodes[index]!);
    const filePaths = [...new Set(pickedNodes.flatMap((node) => node.fileChanges!.map((change) => change.path)))];
    const stepIndexes = pickedNodes.flatMap((node) => node.snapshots!.map((snapshot) => snapshot.index));
    return {
        stepCount: pickedNodes.length,
        filePaths,
        fromStepIndex: Math.min(...stepIndexes),
        toStepIndex: Math.max(...stepIndexes),
    };
}

// Split a multi-file range patch on its `diff --git ` headers into per-file blocks, each keyed by its patch-relative b/ path (the range-diff inspector shows one file's block at a time).
export function splitPatchByFile(patchText: string): { path: string; block: string }[] {
    const blocks: { path: string; lines: string[] }[] = [];
    let current: { path: string; lines: string[] } | null = null;
    for (const line of patchText.split("\n")) {
        if (line.startsWith("diff --git ")) {
            if (current !== null) {
                blocks.push(current);
            }
            current = { path: line.slice(line.lastIndexOf(" b/") + 3), lines: [line] };
            continue;
        }
        if (current !== null) {
            current.lines.push(line);
        }
    }
    if (current !== null) {
        blocks.push(current);
    }
    return blocks.map((entry) => ({ path: entry.path, block: entry.lines.join("\n") }));
}
