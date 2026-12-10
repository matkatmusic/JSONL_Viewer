import type { RawNode } from "./types.ts";

// Raw leaves are often attachment/system nodes.  Walk back from each raw leaf to find its nearest displayable ancestor.
export function findActiveLeaf(rawMap: Map<string, RawNode>): string | null {
    const rawLeafNodes = [...rawMap.values()].filter((n) => n.children.length === 0);
    rawLeafNodes.sort((a, b) => ((a.entry.timestamp ?? "") > (b.entry.timestamp ?? "") ? -1 : 1));

    let activeLeafUuid: string | null = null;
    for (const leaf of rawLeafNodes) {
        let current: RawNode | undefined = leaf;
        while (current) {
            if (
                current.displayable &&
                !current.entry.isSidechain &&
                (current.entry.type === "user" || current.entry.type === "assistant")
            ) {
                activeLeafUuid = current.uuid;
                break;
            }
            current = current.parentUuid ? rawMap.get(current.parentUuid) : undefined;
        }
        if (activeLeafUuid)
            break;
    }
    return activeLeafUuid;
}
