// tests/probe166Overlap.test.ts — unit check for the task-167 probe cross-source overlap grouping.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Uuid } from "../jfred/src/structures/domain.ts";
import { findOverlapGroups } from "../tools/probe166Overlap.ts";
import { buildProbeEditEvent } from "./probe166Fixtures.ts";

test("findOverlapGroups keeps only rel-paths edited from more than one project folder", () => {
    const jotFolderEvent = buildProbeEditEvent({ recordUuid: new Uuid("record-1") });
    const revEngFolderEvent = buildProbeEditEvent({
        recordUuid: new Uuid("record-2"),
        projectFolder: "-Users-matkatmusicllc-Desktop-claude-code-src-RevEng",
    });
    const loneEvent = buildProbeEditEvent({ recordUuid: new Uuid("record-3"), relPath: "other/file.py" });
    const overlapGroups = findOverlapGroups([jotFolderEvent, revEngFolderEvent, loneEvent]);
    assert.equal(overlapGroups.length, 1);
    assert.equal(overlapGroups[0]!.relPath, "skills/jot/SKILL.md");
    assert.equal(overlapGroups[0]!.projectFolders.size, 2);
});
