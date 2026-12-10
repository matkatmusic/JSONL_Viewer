import { escapeHtml } from "./escapeHtml.ts";
import type { VisNode } from "./types.ts";

export const INDENT_PX = 3;

export function labelForNode(node: VisNode): string {
    const roleLabel =
        node.entryType === "user"
            ? "User"
            : node.entryType === "assistant"
                ? "Agent"
                : "System";
    const sideTag = node.isSidechain ? " [sidechain]" : "";
    const preview = escapeHtml(node.contentSummary.slice(0, 80));
    return `${roleLabel}${sideTag}: ${preview}`;
}

export function roleClassFor(node: VisNode): string {
    const isUserPrompt = node.entryType === "user" && !node.contentSummary.startsWith("tool_result");
    const isToolResult = node.entryType === "user" && node.contentSummary.startsWith("tool_result");
    const isToolUse = node.entryType === "assistant" && node.contentSummary.startsWith("tool_use:");
    return isUserPrompt ? "role-user-prompt" : isToolResult ? "role-user-tool-result" : isToolUse ? "role-tool-use" : `role-${node.entryType}`;
}
