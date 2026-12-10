// tools/probe166Conflicts.ts — task 167 (spec S1a): flag adjacent cross-folder edits to the same rel-path whose content evidence differs.
import type { OverlapGroup } from "./probe166Overlap.ts";
import type { EditEvent } from "./probe166Definitions.ts";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface ConflictCandidate {
    relPath: string;
    earlier: EditEvent;
    later: EditEvent;
    gapHours: number;
}

function buildConflictCandidate(relPath: string, earlier: EditEvent, later: EditEvent): ConflictCandidate | null {
    if (earlier.projectFolder === later.projectFolder) {
        return null;
    }
    const gapMs = later.timestamp.getTime() - earlier.timestamp.getTime();
    if (!Number.isFinite(gapMs)) {
        return null;
    }
    if (gapMs >= DAY_MS) {
        return null;
    }
    if (earlier.contentHash === later.contentHash) {
        return null;
    }
    return { relPath, earlier, later, gapHours: gapMs / 3_600_000 };
}

function collectConflictsFromGroup(overlapGroup: OverlapGroup): ConflictCandidate[] {
    const sortedEvents = [...overlapGroup.events].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    const conflictCandidates: ConflictCandidate[] = [];
    for (let index = 1; index < sortedEvents.length; index += 1) {
        const conflictCandidate = buildConflictCandidate(overlapGroup.relPath, sortedEvents[index - 1]!, sortedEvents[index]!);
        if (conflictCandidate === null) {
            continue;
        }
        conflictCandidates.push(conflictCandidate);
    }
    return conflictCandidates;
}

// Adjacent edits to the same rel-path from DIFFERENT project folders within 24h whose content evidence differs — candidates for manual inspection.
export function findConflictCandidates(overlapGroups: OverlapGroup[]): ConflictCandidate[] {
    return overlapGroups.flatMap((overlapGroup) => collectConflictsFromGroup(overlapGroup));
}
