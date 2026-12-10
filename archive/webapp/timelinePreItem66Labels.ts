// Split from timelinePreItem66.ts: pure label / tag / fallback-text helpers.
import type { FileChange } from "./timelinePreItem66NodeTypes.ts";
import { AGENT_TURN_NODE_KIND } from "./timelinePreItem66Wire.ts";

// A tool row's display text: first line only, capped at 50 chars, so the row's [{ }] button, timestamp, and L:n label always stay visible (item 55, user-specified cap).
const TOOL_CALL_SUMMARY_MAX_CHARS = 50;
export function truncateToolCallSummary(summary: string): string {
    const firstLine = summary.split("\n")[0]!;
    if (firstLine.length <= TOOL_CALL_SUMMARY_MAX_CHARS) {
        return firstLine;
    }
    return `${firstLine.slice(0, TOOL_CALL_SUMMARY_MAX_CHARS)}…`;
}

// A click that ends with a non-collapsed text selection is a selection drag, not a close request — the background-close handler must ignore it (item 10b). Browsers may return null from window.getSelection(); that never blocks.
export function checkSelectionBlocksBackgroundClose(selection: { isCollapsed: boolean } | null): boolean {
    if (selection === null) {
        return false;
    }
    return selection.isCollapsed === false;
}

// The inline tag naming what an unattributed-lane step is (item 10d): its chips' event kinds, deduped in first-appearance order, humanized ("script-execution" → "script run", otherwise hyphens → spaces), joined with " · "; undefined when the step has no chips.
export function computeUnattributedStepTag(eventKinds: string[]): string | undefined {
    const humanizedKinds = [...new Set(eventKinds)].map((kind) => {
        if (kind === "script-execution") {
            return "script run";
        }
        return kind.replaceAll("-", " ");
    });
    if (humanizedKinds.length === 0) {
        return undefined;
    }
    return humanizedKinds.join(" · ");
}

// A diff block with no hunk lines (a rename block is just its kind header) renders as an explanation instead of an empty-looking pane (item 47); multi-line blocks return undefined (render as a diff).
export function computeRevisionDiffFallbackText(block: string | undefined, change: FileChange): string | undefined {
    if (block === undefined) {
        return "(no diff block for this revision)";
    }
    if (block.trim().split("\n").length > 1) {
        return undefined;
    }
    if (change.renamedFrom !== undefined) {
        return `renamed ${change.renamedFrom} → ${change.path} (content unchanged)`;
    }
    return `${block.trim()}\n(no content change in this revision)`;
}

// An agent turn with no reply text is tool activity, not a reply (item 52): file chips mean the step shows tool RESULTS. Replies (non-blank text) and chip-less turns return undefined.  (item 55) the "tool call" branch is retired — git rows moved out of turn bubbles into standalone tool-call nodes, so a blank turn whose only content is gitOperations no longer exists; the parameter stays for wire-shape compatibility.
export function computeToolActivityTag(node: {
    kind: string;
    text: string;
    fileChanges?: FileChange[];
    gitOperations?: readonly unknown[];
}): string | undefined {
    if (node.kind !== AGENT_TURN_NODE_KIND) {
        return undefined;
    }
    if (node.text.trim() !== "") {
        return undefined;
    }
    if ((node.fileChanges ?? []).length > 0) {
        return "tool result";
    }
    // (item 55) old: if ((node.gitOperations ?? []).length > 0) { return "tool call"; }
    return undefined;
}
