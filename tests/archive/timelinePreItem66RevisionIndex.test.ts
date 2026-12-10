import { test } from "node:test";
import assert from "node:assert/strict";
import {
    checkStepIsOrphaned,
    deriveFileChanges,
    indexRevisionsByChangeId,
} from "../../archive/webapp/timelinePreItem66RevisionIndex.ts";
import type { WireStepSnapshot, WireTimelineDocument } from "../../archive/webapp/timelinePreItem66Wire.ts";

function buildDocument(): WireTimelineDocument {
    return {
        filesTouched: [{ target: "a.ts", revisions: [{ kind: "write", changeId: "c1", timestamp: "t1" }] }],
        rewoundFilesTouched: [{ target: "b.ts", revisions: [{ kind: "write", changeId: "c2", timestamp: "t2" }] }],
        messages: [],
        steps: [],
        commitMarkers: [],
    };
}

function buildStep(changeIds: string[], changedPaths: string[]): WireStepSnapshot {
    return { index: 1, when: "t1", changeIds, changedPaths, files: {} };
}

test("test_index_marks_rewound_histories_as_rewound", () => {
    // Scenario: indexRevisionsByChangeId records which branch each changeId came from.
    // Steps: index a document with one surviving and one rewound history; check both flags.
    const index = indexRevisionsByChangeId(buildDocument());
    assert.equal(index.get("c1")!.isRewound, false);
    assert.equal(index.get("c2")!.isRewound, true);
});

test("test_derive_file_changes_falls_back_to_changed_paths_for_unknown_change_ids", () => {
    // Scenario: a changeId that resolves nowhere still yields a chip from the step's changedPaths hint.
    // Steps: derive chips for a step with one known changeId and one extra changed path.
    const index = indexRevisionsByChangeId(buildDocument());
    const changes = deriveFileChanges(buildStep(["c1"], ["a.ts", "z.ts"]), index);
    assert.deepEqual(changes.map((change) => [change.path, change.eventKind]), [["a.ts", "write"], ["z.ts", "edit"]]);
});

test("test_step_is_orphaned_only_when_every_match_is_rewound", () => {
    // Scenario: a step is orphaned when it matches a rewound revision and no surviving one.
    // Steps: check a rewound-only step, a mixed step, and an unmatched step.
    const index = indexRevisionsByChangeId(buildDocument());
    assert.equal(checkStepIsOrphaned(buildStep(["c2"], []), index), true);
    assert.equal(checkStepIsOrphaned(buildStep(["c2", "c1"], []), index), false);
    assert.equal(checkStepIsOrphaned(buildStep(["nope"], []), index), false);
});
