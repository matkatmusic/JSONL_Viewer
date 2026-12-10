import type { RawNode } from "./types.ts";

// Walk the active path from leaf to root through the RAW tree, then add parallel tool_use siblings (same message.id) and their descendant chains.
export function computeActivePath(rawMap: Map<string, RawNode>, activeLeafUuid: string | null): Set<string> {
    const activePath = new Set<string>();
    if (activeLeafUuid) {
        let rawCurrent = rawMap.get(activeLeafUuid);
        while (rawCurrent) {
            activePath.add(rawCurrent.uuid);
            rawCurrent = rawCurrent.parentUuid
                ? rawMap.get(rawCurrent.parentUuid)
                : undefined;
        }
    }

    const msgIdToNodes = new Map<string, RawNode[]>();
    for (const node of rawMap.values()) {
        const mid = node.entry.message?.id;
        if (mid) {
            const list = msgIdToNodes.get(mid);
            if (list)
                list.push(node);
            else
                msgIdToNodes.set(mid, [node]);
        }
    }

    function markDescendantsActive(node: RawNode) {
        activePath.add(node.uuid);
        for (const child of node.children) {
            if (!activePath.has(child.uuid))
                markDescendantsActive(child);
        }
    }

    for (const [, siblings] of msgIdToNodes) {
        const anyActive = siblings.some((n) => activePath.has(n.uuid));
        if (anyActive) {
            for (const sib of siblings) {
                if (!activePath.has(sib.uuid)) {
                    markDescendantsActive(sib);
                }
            }
        }
    }
    return activePath;
}
