// tools/probe166Replication.ts — task 167 (spec S1a): compare the copies of each JSONL that exists under more than one conversation-log root. READ-ONLY (file hashing only).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CONVERSATION_ROOTS } from "./probe166Definitions.ts";
import type { ScanResult } from "./probe166Definitions.ts";

export interface ReplicationRow {
    projectFolder: string;
    rootLabels: string[];
    sharedJsonlCount: number;
    byteIdenticalCount: number;
    divergedCount: number;
    divergedExamples: string[];
}

function hashFileBytes(filePath: string): string {
    return createHash("sha256").update(readFileSync(filePath)).digest("hex").slice(0, 12);
}

function countFileLines(filePath: string): number {
    return readFileSync(filePath, "utf8").split("\n").length;
}

function locateJsonlAcrossRoots(projectFolder: string, jsonlName: string, rootLabels: string[], jsonlsByRoot: Map<string, string[]>): { rootLabel: string; file: string }[] {
    const locations: { rootLabel: string; file: string }[] = [];
    for (const rootLabel of rootLabels) {
        if (!jsonlsByRoot.get(rootLabel)!.includes(jsonlName)) {
            continue;
        }
        const rootDir = CONVERSATION_ROOTS.find((candidate) => candidate.label === rootLabel)!.dir;
        locations.push({ rootLabel, file: join(rootDir, projectFolder, jsonlName) });
    }
    return locations;
}

function buildReplicationRow(projectFolder: string, jsonlsByRoot: Map<string, string[]>): ReplicationRow {
    const rootLabels = [...jsonlsByRoot.keys()];
    const nameOccurrences = new Map<string, number>();
    for (const jsonlName of rootLabels.flatMap((rootLabel) => jsonlsByRoot.get(rootLabel)!)) {
        nameOccurrences.set(jsonlName, (nameOccurrences.get(jsonlName) ?? 0) + 1);
    }
    const sharedNames = [...nameOccurrences.entries()].filter(([, count]) => count > 1).map(([name]) => name);
    const row: ReplicationRow = { projectFolder, rootLabels, sharedJsonlCount: sharedNames.length, byteIdenticalCount: 0, divergedCount: 0, divergedExamples: [] };
    for (const jsonlName of sharedNames) {
        const locations = locateJsonlAcrossRoots(projectFolder, jsonlName, rootLabels, jsonlsByRoot);
        const distinctHashes = new Set(locations.map((location) => hashFileBytes(location.file)));
        if (distinctHashes.size === 1) {
            row.byteIdenticalCount += 1;
            continue;
        }
        row.divergedCount += 1;
        if (row.divergedExamples.length < 3) {
            const lineCounts = locations.map((location) => `${location.rootLabel}=${countFileLines(location.file)}L`).join(", ");
            row.divergedExamples.push(`${jsonlName} (${lineCounts})`);
        }
    }
    return row;
}

// Compare the copies of each JSONL that exists under >1 conversation-log root, restricted to project folders that produced jot edit events.
export function buildReplicationRows(scanResult: ScanResult): ReplicationRow[] {
    const jotFolders = new Set(scanResult.allEvents.map((editEvent) => editEvent.projectFolder));
    const replicationRows: ReplicationRow[] = [];
    for (const projectFolder of [...jotFolders].sort()) {
        const jsonlsByRoot = scanResult.scannedJsonlsByFolder.get(projectFolder);
        if (jsonlsByRoot === undefined) {
            continue;
        }
        if (jsonlsByRoot.size < 2) {
            continue;
        }
        replicationRows.push(buildReplicationRow(projectFolder, jsonlsByRoot));
    }
    return replicationRows;
}
