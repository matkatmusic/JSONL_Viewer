// tools/probe166Scan.ts — task 167 (spec S1a): tolerant extraction of jot-plugin edit events from every conversation-log root. READ-ONLY. The strict engine loader is deliberately NOT reused: real jot logs span wire formats it rejects.
import { createReadStream, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { Uuid } from "../jfred/src/structures/domain.ts";
import { CONVERSATION_ROOTS } from "./probe166Definitions.ts";
import type { EditEvent, ScanResult, SourceRoot } from "./probe166Definitions.ts";
import { collectEventsFromRecord } from "./probe166EventExtraction.ts";

export async function collectEventsFromJsonl(root: SourceRoot, projectFolder: string, jsonlName: string, onParseFailure: () => void): Promise<EditEvent[]> {
    const jsonlFile = join(root.dir, projectFolder, jsonlName);
    const lineReader = createInterface({ input: createReadStream(jsonlFile), crlfDelay: Infinity });
    const sessionId = new Uuid(jsonlName.replace(/\.jsonl$/, ""));
    const collectedEvents: EditEvent[] = [];
    for await (const line of lineReader) {
        if (line.trim() === "") {
            continue;
        }
        let record: any;
        try {
            record = JSON.parse(line);
        }
        catch {
            onParseFailure();
            continue;
        }
        collectedEvents.push(...collectEventsFromRecord(root, projectFolder, sessionId, record));
    }
    return collectedEvents;
}

function listJsonlFiles(projectDir: string): string[] {
    return readdirSync(projectDir).filter((name) => name.endsWith(".jsonl"));
}

async function scanProjectFolder(root: SourceRoot, projectFolder: string, scanResult: ScanResult): Promise<void> {
    const projectDir = join(root.dir, projectFolder);
    if (!statSync(projectDir).isDirectory()) {
        return;
    }
    const jsonlNames = listJsonlFiles(projectDir);
    if (jsonlNames.length === 0) {
        return;
    }
    if (!scanResult.scannedJsonlsByFolder.has(projectFolder)) {
        scanResult.scannedJsonlsByFolder.set(projectFolder, new Map());
    }
    scanResult.scannedJsonlsByFolder.get(projectFolder)!.set(root.label, jsonlNames);
    const countParseFailure = (): void => {
        scanResult.parseFailuresByRoot.set(root.label, (scanResult.parseFailuresByRoot.get(root.label) ?? 0) + 1);
    };
    for (const jsonlName of jsonlNames) {
        const fileEvents = await collectEventsFromJsonl(root, projectFolder, jsonlName, countParseFailure);
        scanResult.allEvents.push(...fileEvents);
    }
    process.stderr.write(`scanned ${root.label}/${projectFolder} (${jsonlNames.length} jsonl)\n`);
}

// Scan every project folder under every conversation-log root for jot edit events.
export async function scanConversationRoots(): Promise<ScanResult> {
    const scanResult: ScanResult = { allEvents: [], parseFailuresByRoot: new Map(), scannedJsonlsByFolder: new Map() };
    for (const root of CONVERSATION_ROOTS) {
        if (!existsSync(root.dir)) {
            continue;
        }
        scanResult.parseFailuresByRoot.set(root.label, 0);
        for (const projectFolder of readdirSync(root.dir)) {
            await scanProjectFolder(root, projectFolder, scanResult);
        }
    }
    return scanResult;
}
