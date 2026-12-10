// tests/probe166EventExtraction.test.ts — unit checks for the pure helpers of the task-167 jot source probe (path splitting, content-evidence hashing, record-to-event extraction).
import assert from "node:assert/strict";
import { test } from "node:test";
import { Uuid } from "../jfred/src/structures/domain.ts";
import { JOT_PATH_PREFIX } from "../tools/probe166Definitions.ts";
import { collectEventsFromRecord, deriveContentHash, splitJotPath } from "../tools/probe166EventExtraction.ts";

test("splitJotPath splits a path under the jot plugin root", () => {
    const splitPath = splitJotPath("/Users/matkatmusicllc/Programming/jot/skills/jot/SKILL.md");
    assert.deepEqual(splitPath, { jotRoot: "jot", relPath: "skills/jot/SKILL.md" });
});

test("splitJotPath keeps sibling jot roots distinct", () => {
    const splitPath = splitJotPath("/Users/matkatmusicllc/Programming/jot-backup/hooks/stop.py");
    assert.deepEqual(splitPath, { jotRoot: "jot-backup", relPath: "hooks/stop.py" });
});

test("splitJotPath rejects paths outside ~/Programming/jot*", () => {
    assert.equal(splitJotPath("/Users/matkatmusicllc/Programming/other/file.py"), null);
});

test("deriveContentHash separates Write content from Edit strings", () => {
    const writeHash = deriveContentHash("Write", { content: "body" });
    const editHash = deriveContentHash("Edit", { old_string: "bo", new_string: "dy" });
    assert.notEqual(writeHash, editHash);
});

test("deriveContentHash is stable for identical input", () => {
    const firstHash = deriveContentHash("Write", { content: "same" });
    const secondHash = deriveContentHash("Write", { content: "same" });
    assert.equal(firstHash, secondHash);
});

test("collectEventsFromRecord returns one event for a Write tool_use under the jot root", () => {
    const record = {
        uuid: "record-1",
        timestamp: "2026-01-01T00:00:00Z",
        message: { content: [{ type: "tool_use", name: "Write", input: { file_path: `${JOT_PATH_PREFIX}/a.md`, content: "body" } }] },
    };
    const collectedEvents = collectEventsFromRecord({ label: "live", dir: "/unused" }, "folder", new Uuid("session-1"), record);
    assert.equal(collectedEvents.length, 1);
    assert.equal(collectedEvents[0]?.relPath, "a.md");
});

test("collectEventsFromRecord ignores a Read tool_use", () => {
    const record = {
        message: { content: [{ type: "tool_use", name: "Read", input: { file_path: `${JOT_PATH_PREFIX}/a.md` } }] },
    };
    const collectedEvents = collectEventsFromRecord({ label: "live", dir: "/unused" }, "folder", new Uuid("session-1"), record);
    assert.equal(collectedEvents.length, 0);
});
