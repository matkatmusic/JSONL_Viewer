// tools/probe166ReportShared.ts — types and helpers shared by the probe166 report section renderers.
import type { EditEvent, ScanResult } from "./probe166Definitions.ts";
import type { ConflictCandidate } from "./probe166Conflicts.ts";
import type { DedupeResult } from "./probe166Dedupe.ts";
import type { FileHistoryCrossReference } from "./probe166FileHistory.ts";
import type { OverlapGroup } from "./probe166Overlap.ts";
import type { ReplicationRow } from "./probe166Replication.ts";

export const HAND_SECTION_HEADER = "## 5. Implications for the S1 conflict policy";

export interface ProbeFindings {
    scanResult: ScanResult;
    dedupeResult: DedupeResult;
    replicationRows: ReplicationRow[];
    overlapGroups: OverlapGroup[];
    conflictCandidates: ConflictCandidate[];
    fileHistory: FileHistoryCrossReference;
    handSection: string;
    generatedAt: Date;
}

export function formatTimestampRange(events: EditEvent[]): string {
    const times = events.map((editEvent) => editEvent.timestamp.getTime()).filter((time) => Number.isFinite(time) && time > 0);
    if (times.length === 0) {
        return "n/a";
    }
    return `${new Date(Math.min(...times)).toISOString()} … ${new Date(Math.max(...times)).toISOString()}`;
}

export function groupEventsBySource(allEvents: EditEvent[]): Map<string, EditEvent[]> {
    const eventsBySource = new Map<string, EditEvent[]>();
    for (const editEvent of allEvents) {
        const sourceKey = `${editEvent.rootLabel}/${editEvent.projectFolder}`;
        if (!eventsBySource.has(sourceKey)) {
            eventsBySource.set(sourceKey, []);
        }
        eventsBySource.get(sourceKey)!.push(editEvent);
    }
    return eventsBySource;
}
