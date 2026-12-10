import type { VisNode } from "./types.ts";

export function isParallelToolUse(children: VisNode[]): boolean {
    const msgIds = new Set(
        children.map((c) => c.messageId).filter((id) => id !== null)
    );
    if (msgIds.size === 1) {
        const hasAssistant = children.some((c) => c.entryType === "assistant");
        const hasUser = children.some((c) => c.entryType === "user");
        if (hasAssistant && hasUser)
            return true;
        if (hasAssistant && !hasUser)
            return true;
    }
    return false;
}

// Branch points are rewind events, not parallel tool_use.
export function detectBranchPoints(visRoots: VisNode[]): Set<string> {
    const branchPoints = new Set<string>();

    function detectBranches(node: VisNode) {
        if (node.visibleChildren.length > 1) {
            if (!isParallelToolUse(node.visibleChildren)) {
                branchPoints.add(node.uuid);
            }
        }
        for (const child of node.visibleChildren)
            detectBranches(child);
    }

    for (const root of visRoots)
        detectBranches(root);
    return branchPoints;
}
