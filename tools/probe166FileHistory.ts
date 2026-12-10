// tools/probe166FileHistory.ts — task 167 (spec S1a): cross-reference the jot-editing sessions against the file-history roots. READ-ONLY (dir listings only).
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { FILE_HISTORY_ROOTS } from "./probe166Definitions.ts";
import type { SourceRoot } from "./probe166Definitions.ts";

export interface FileHistoryCrossReference {
    // one row per file-history root: [label, dir, sessionDirCount|"MISSING", jotMatchCount]
    rows: { root: SourceRoot; sessionDirCount: number | null; jotMatchCount: number }[];
    multiLocationSessionCount: number;
    locationsWithJotSessions: number;
}

function countJotSessionDirs(root: SourceRoot, qualifyingSessionIds: Set<string>, locationsBySession: Map<string, string[]>): { sessionDirCount: number; jotMatchCount: number } {
    const sessionDirNames = readdirSync(root.dir).filter((name) => statSync(join(root.dir, name)).isDirectory());
    const jotMatches = sessionDirNames.filter((name) => qualifyingSessionIds.has(name));
    for (const sessionDirName of jotMatches) {
        if (!locationsBySession.has(sessionDirName)) {
            locationsBySession.set(sessionDirName, []);
        }
        locationsBySession.get(sessionDirName)!.push(root.label);
    }
    return { sessionDirCount: sessionDirNames.length, jotMatchCount: jotMatches.length };
}

// Which file-history locations hold snapshots for the jot-editing sessions, and how many of those sessions are replicated across locations.
export function crossReferenceFileHistory(qualifyingSessionIds: Set<string>): FileHistoryCrossReference {
    const crossReference: FileHistoryCrossReference = { rows: [], multiLocationSessionCount: 0, locationsWithJotSessions: 0 };
    const locationsBySession = new Map<string, string[]>();
    for (const root of FILE_HISTORY_ROOTS) {
        if (!existsSync(root.dir)) {
            crossReference.rows.push({ root, sessionDirCount: null, jotMatchCount: 0 });
            continue;
        }
        const counts = countJotSessionDirs(root, qualifyingSessionIds, locationsBySession);
        crossReference.rows.push({ root, sessionDirCount: counts.sessionDirCount, jotMatchCount: counts.jotMatchCount });
        if (counts.jotMatchCount > 0) {
            crossReference.locationsWithJotSessions += 1;
        }
    }
    crossReference.multiLocationSessionCount = [...locationsBySession.values()].filter((labels) => labels.length > 1).length;
    return crossReference;
}
