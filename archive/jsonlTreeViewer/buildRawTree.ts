import { DISPLAYABLE_TYPES } from "./nodeClassification.ts";
import type { RawEntry, RawNode } from "./types.ts";

export function buildRawTree(entries: RawEntry[]): { rawMap: Map<string, RawNode>; rawRoots: RawNode[] } {
    const rawMap = new Map<string, RawNode>();
    for (let i = 0; i < entries.length; i++) {
        const e = entries[i]!;
        if (e.uuid === undefined || e.parentUuid === undefined)
            continue;
        rawMap.set(e.uuid, {
            uuid: e.uuid,
            parentUuid: e.parentUuid ?? null,
            entry: e,
            lineIndex: i,
            children: [],
            displayable: DISPLAYABLE_TYPES.has(e.type),
        });
    }

    const rawRoots: RawNode[] = [];
    for (const node of rawMap.values()) {
        if (node.parentUuid && rawMap.has(node.parentUuid)) {
            rawMap.get(node.parentUuid)!.children.push(node);
        }
        else {
            rawRoots.push(node);
        }
    }
    return { rawMap, rawRoots };
}
