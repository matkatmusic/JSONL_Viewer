import type { VisNode } from "./types.ts";

export const DISPLAYABLE_TYPES = new Set(["user", "assistant", "system"]);

export function isPlumbing(node: VisNode): boolean {
    if (node.entryType === "assistant" && node.contentSummary.startsWith("tool_use:"))
        return true;
    if (node.entryType === "assistant" && node.contentSummary === "thinking")
        return true;
    if (node.entryType === "user" && node.contentSummary.startsWith("tool_result"))
        return true;
    if (node.entryType === "system")
        return true;
    return false;
}

export function isAgentTextResponse(node: VisNode): boolean {
    return node.entryType === "assistant" && !isPlumbing(node);
}
