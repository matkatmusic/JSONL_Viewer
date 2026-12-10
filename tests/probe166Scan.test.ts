// tests/probe166Scan.test.ts — unit checks for the jsonl reader of the task-167 jot source probe.
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { JOT_PATH_PREFIX } from "../tools/probe166Definitions.ts";
import { collectEventsFromJsonl } from "../tools/probe166Scan.ts";

function writeProbeJsonl(lines: string[]): { rootDir: string } {
    const rootDir = mkdtempSync(join(tmpdir(), "probe166-scan-"));
    mkdirSync(join(rootDir, "folder"));
    writeFileSync(join(rootDir, "folder", "session-1.jsonl"), lines.join("\n"));
    return { rootDir };
}

test("collectEventsFromJsonl extracts the jot edit event and counts the unparseable line", async () => {
    const editRecord = { uuid: "record-1", timestamp: "2026-01-01T00:00:00Z", message: { content: [{ type: "tool_use", name: "Write", input: { file_path: `${JOT_PATH_PREFIX}/a.md`, content: "body" } }] } };
    const { rootDir } = writeProbeJsonl([JSON.stringify(editRecord), "", "{not json"]);
    let parseFailureCount = 0;
    const collectedEvents = await collectEventsFromJsonl({ label: "live", dir: rootDir }, "folder", "session-1.jsonl", () => {
        parseFailureCount += 1;
    });
    assert.equal(collectedEvents.length, 1);
    assert.equal(parseFailureCount, 1);
});
