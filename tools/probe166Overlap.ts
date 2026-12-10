// tools/probe166Overlap.ts — task 167 (spec S1a): group deduped jot edit events by jot-root-relative path to find cross-source overlaps.
import type { EditEvent } from "./probe166Definitions.ts";

export interface OverlapGroup {
    relPath: string;
    events: EditEvent[];
    projectFolders: Set<string>;
    jotRoots: Set<string>;
    absPaths: Set<string>;
}

// Group deduped events by jot-root-relative path; keep rel-paths edited from more than one project folder (the genuine cross-source overlap set).
export function findOverlapGroups(dedupedEvents: EditEvent[]): OverlapGroup[] {
    const eventsByRelPath = new Map<string, EditEvent[]>();
    for (const editEvent of dedupedEvents) {
        if (editEvent.relPath === "") {
            continue;
        }
        if (!eventsByRelPath.has(editEvent.relPath)) {
            eventsByRelPath.set(editEvent.relPath, []);
        }
        eventsByRelPath.get(editEvent.relPath)!.push(editEvent);
    }
    const overlapGroups: OverlapGroup[] = [];
    for (const [relPath, events] of eventsByRelPath) {
        const projectFolders = new Set(events.map((editEvent) => editEvent.projectFolder));
        if (projectFolders.size < 2) {
            continue;
        }
        const jotRoots = new Set(events.map((editEvent) => editEvent.jotRoot));
        const absPaths = new Set(events.map((editEvent) => editEvent.absPath.value));
        overlapGroups.push({ relPath, events, projectFolders, jotRoots, absPaths });
    }
    overlapGroups.sort((a, b) => b.events.length - a.events.length);
    return overlapGroups;
}
