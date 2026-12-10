import type { RenderContext, VisNode } from "./types.ts";

export function isSubtreeActive(node: VisNode, context: RenderContext): boolean {
    if (context.activePath.has(node.uuid))
        return true;
    for (const child of node.visibleChildren) {
        if (isSubtreeActive(child, context))
            return true;
    }
    return false;
}

// Flatten a chain of single-child nodes into a list, stopping at branch points (>1 children) or leaves (0 children).
export function flattenChain(start: VisNode): { list: VisNode[]; tail: VisNode } {
    const list: VisNode[] = [start];
    let current = start;
    while (current.visibleChildren.length === 1) {
        current = current.visibleChildren[0]!;
        list.push(current);
    }
    return { list, tail: current };
}
