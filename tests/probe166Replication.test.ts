// tests/probe166Replication.test.ts — unit check for the task-167 probe replication rows (no file reads happen when no folder spans two roots).
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReplicationRows } from "../tools/probe166Replication.ts";
import type { ScanResult } from "../tools/probe166Definitions.ts";
import { buildProbeEditEvent } from "./probe166Fixtures.ts";

test("buildReplicationRows skips project folders scanned under only one root", () => {
    const jotFolderEvent = buildProbeEditEvent({});
    const scanResult: ScanResult = {
        allEvents: [jotFolderEvent],
        parseFailuresByRoot: new Map(),
        scannedJsonlsByFolder: new Map([[jotFolderEvent.projectFolder, new Map([["live", ["session-1.jsonl"]]])]]),
    };
    assert.equal(buildReplicationRows(scanResult).length, 0);
});
