// Split from timelinePreItem66.ts: the graph rail, drawn from row geometry (port of the approved mockup's drawRail).
import { ORPHAN_LANE_COLOR } from "./timelinePreItem66SessionColors.ts";
import { COMMIT_NODE_KIND, SESSION_END_NODE_KIND, TOOL_CALL_NODE_KIND } from "./timelinePreItem66Wire.ts";

// Session-end nodes reuse the commit's hollow-circle rendering — both read as terminators.
function checkRailDotIsHollow(nodeKind: string): boolean {
    if (nodeKind === COMMIT_NODE_KIND) {
        return true;
    }
    return nodeKind === SESSION_END_NODE_KIND;
}

export function drawTimelineRail(railSvg: SVGElement, body: HTMLElement): void {
    const MAIN_X = 32;
    const ORPHAN_X = 68;
    railSvg.setAttribute("width", "96");
    railSvg.setAttribute("height", String(body.scrollHeight));
    const parts: string[] = [];
    let color = "var(--accent)";
    let prevMain: number | null = null;
    let orphans: number[] = [];
    let forkFrom: number | null = null;
    const flushOrphans = () => {
        if (orphans.length === 0) {
            return;
        }
        const first = orphans[0]!;
        const last = orphans[orphans.length - 1]!;
        if (forkFrom !== null) {
            parts.push(`<path d="M ${MAIN_X} ${forkFrom} C ${MAIN_X} ${forkFrom + 40}, ${ORPHAN_X} ${first - 40}, ${ORPHAN_X} ${first}" fill="none" stroke="${ORPHAN_LANE_COLOR}" stroke-width="2" stroke-dasharray="5 4"/>`);
        }
        if (last > first) {
            parts.push(`<line x1="${ORPHAN_X}" y1="${first}" x2="${ORPHAN_X}" y2="${last}" stroke="${ORPHAN_LANE_COLOR}" stroke-width="2" stroke-dasharray="5 4"/>`);
        }
        parts.push(`<line x1="${ORPHAN_X}" y1="${last}" x2="${ORPHAN_X}" y2="${last + 26}" stroke="${ORPHAN_LANE_COLOR}" stroke-width="2" stroke-dasharray="5 4"/>`);
        parts.push(`<line x1="${ORPHAN_X - 5}" y1="${last + 21}" x2="${ORPHAN_X + 5}" y2="${last + 31}" stroke="${ORPHAN_LANE_COLOR}" stroke-width="2"/>`);
        parts.push(`<line x1="${ORPHAN_X + 5}" y1="${last + 21}" x2="${ORPHAN_X - 5}" y2="${last + 31}" stroke="${ORPHAN_LANE_COLOR}" stroke-width="2"/>`);
        for (const y of orphans) {
            parts.push(`<circle cx="${ORPHAN_X}" cy="${y}" r="5" fill="var(--panel)" stroke="${ORPHAN_LANE_COLOR}" stroke-width="2"/>`);
        }
        orphans = [];
    };
    for (const child of body.children as HTMLCollectionOf<HTMLElement>) {
        if (child.classList.contains("timeline-session")) {
            flushOrphans();
            color = child.dataset.color!;
            prevMain = null;               // the spine breaks between sessions
            continue;
        }
        if (child.dataset.nodeKind === undefined) {
            continue;
        }
        // (item 55) tool-call rows get no rail dot — the spine runs straight through them.
        if (child.dataset.nodeKind === TOOL_CALL_NODE_KIND) {
            continue;
        }
        const cy = child.offsetTop + 18;   // dot on the row's first line (rows grow with previews)
        if (child.dataset.branch === "orphan") {
            if (orphans.length === 0) {
                forkFrom = prevMain;
            }
            orphans.push(cy);
            continue;
        }
        if (prevMain !== null) {
            parts.push(`<line x1="${MAIN_X}" y1="${prevMain}" x2="${MAIN_X}" y2="${cy}" stroke="${color}" stroke-width="2"/>`);
        }
        if (checkRailDotIsHollow(child.dataset.nodeKind)) {
            parts.push(`<circle cx="${MAIN_X}" cy="${cy}" r="7" fill="var(--panel)" stroke="${color}" stroke-width="2"/>`);
            parts.push(`<circle cx="${MAIN_X}" cy="${cy}" r="2.5" fill="${color}"/>`);
        }
        else {
            if (child.classList.contains("selected")) {
                parts.push(`<circle cx="${MAIN_X}" cy="${cy}" r="9" fill="none" stroke="${color}" stroke-width="1.5" opacity="0.6"/>`);
            }
            parts.push(`<circle cx="${MAIN_X}" cy="${cy}" r="6" fill="${color}" stroke="var(--panel)" stroke-width="2"/>`);
        }
        prevMain = cy;
    }
    flushOrphans();
    // innerHTML is safe here: every part is code-generated geometry — no page/user content.
    railSvg.innerHTML = parts.join("");
}
