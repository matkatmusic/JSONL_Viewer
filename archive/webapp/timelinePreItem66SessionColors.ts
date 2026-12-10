// Split from timelinePreItem66.ts: the session-lane palette.
import type { TimelineNode } from "./timelinePreItem66NodeTypes.ts";

// Fixed session-lane palette, assigned by first appearance; a session keeps its color for the whole list (never re-cycled mid-list).
const SESSION_LANE_VARIABLES = ["--accent", "--green", "--orange", "--lane-violet", "--lane-teal"];
export const ORPHAN_LANE_COLOR = "var(--muted)";
export const UNATTRIBUTED_SESSION_LABEL = "(unattributed)";

export function computeSessionColors(nodes: TimelineNode[]): Map<string, string> {
    const sessionColors = new Map<string, string>();
    for (const node of nodes) {
        if (node.sessionId === undefined) {
            continue;
        }
        if (sessionColors.has(node.sessionId)) {
            continue;
        }
        sessionColors.set(node.sessionId, `var(${SESSION_LANE_VARIABLES[sessionColors.size % SESSION_LANE_VARIABLES.length]})`);
    }
    return sessionColors;
}
