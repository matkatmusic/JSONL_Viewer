// tests/probe166Conflicts.test.ts — unit checks for the task-167 probe conflict candidates.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Uuid } from "../jfred/src/structures/domain.ts";
import { findConflictCandidates } from "../tools/probe166Conflicts.ts";
import { findOverlapGroups } from "../tools/probe166Overlap.ts";
import { buildProbeEditEvent } from "./probe166Fixtures.ts";

test("findConflictCandidates flags cross-folder edits under 24h with differing content", () => {
    const earlierEvent = buildProbeEditEvent({ recordUuid: new Uuid("record-1"), contentHash: "hash-a" });
    const laterEvent = buildProbeEditEvent({
        recordUuid: new Uuid("record-2"),
        projectFolder: "-Users-matkatmusicllc-Desktop-claude-code-src-RevEng",
        timestamp: new Date("2026-01-01T05:00:00Z"),
        contentHash: "hash-b",
    });
    const overlapGroups = findOverlapGroups([earlierEvent, laterEvent]);
    const conflictCandidates = findConflictCandidates(overlapGroups);
    assert.equal(conflictCandidates.length, 1);
    assert.equal(conflictCandidates[0]!.gapHours, 5);
});

test("findConflictCandidates ignores pairs with identical content evidence", () => {
    const earlierEvent = buildProbeEditEvent({ recordUuid: new Uuid("record-1") });
    const laterEvent = buildProbeEditEvent({
        recordUuid: new Uuid("record-2"),
        projectFolder: "-Users-matkatmusicllc-Desktop-claude-code-src-RevEng",
        timestamp: new Date("2026-01-01T05:00:00Z"),
    });
    const overlapGroups = findOverlapGroups([earlierEvent, laterEvent]);
    assert.equal(findConflictCandidates(overlapGroups).length, 0);
});
