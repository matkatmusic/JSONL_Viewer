import { buildRawTree } from "./buildRawTree.ts";
import { buildVisibleRoots } from "./buildVisibleRoots.ts";
import { computeActivePath } from "./computeActivePath.ts";
import { detectBranchPoints } from "./detectBranchPoints.ts";
import { findActiveLeaf } from "./findActiveLeaf.ts";
import type { BuildResult, RawEntry, VisNode } from "./types.ts";

function countVisibleNodes(visRoots: VisNode[]): number {
    const visMap = new Map<string, VisNode>();
    function indexVis(node: VisNode) {
        visMap.set(node.uuid, node);
        for (const child of node.visibleChildren)
            indexVis(child);
    }
    for (const root of visRoots)
        indexVis(root);
    return visMap.size;
}

export function buildVisibleTree(entries: RawEntry[]): BuildResult {
    const { rawMap, rawRoots } = buildRawTree(entries);
    const visRoots = buildVisibleRoots(rawRoots);
    const branchPoints = detectBranchPoints(visRoots);
    const activeLeafUuid = findActiveLeaf(rawMap);
    const activePath = computeActivePath(rawMap, activeLeafUuid);

    return {
        visRoots,
        branchPoints,
        activePath,
        activeLeafUuid,
        totalRawNodes: rawMap.size,
        totalVisNodes: countVisibleNodes(visRoots),
        totalBranches: branchPoints.size,
    };
}
