// tools/probe166Dedupe.ts — task 167 (spec S1a): collapse cross-root copies of the same session record.
import type { EditEvent } from "./probe166Definitions.ts";

export interface DedupeResult {
    dedupedEvents: EditEvent[];
    duplicateCountByRootPair: Map<string, number>;
}

// Cross-root copies of the same session record are REPLICATION, not independent evidence: collapse by (sessionId, recordUuid), keeping the first occurrence.
export function dedupeEvents(allEvents: EditEvent[]): DedupeResult {
    const dedupedEvents: EditEvent[] = [];
    const firstEventByKey = new Map<string, EditEvent>();
    const duplicateCountByRootPair = new Map<string, number>();
    for (const editEvent of allEvents) {
        const eventKey = `${editEvent.sessionId.value}:${editEvent.recordUuid.value}`;
        const firstEvent = firstEventByKey.get(eventKey);
        if (firstEvent === undefined) {
            firstEventByKey.set(eventKey, editEvent);
            dedupedEvents.push(editEvent);
            continue;
        }
        const rootPair = [firstEvent.rootLabel, editEvent.rootLabel].sort().join(" + ");
        duplicateCountByRootPair.set(rootPair, (duplicateCountByRootPair.get(rootPair) ?? 0) + 1);
    }
    return { dedupedEvents, duplicateCountByRootPair };
}
