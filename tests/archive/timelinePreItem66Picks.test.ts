import { test } from "node:test";
import assert from "node:assert/strict";
import type { TimelineNode } from "../../archive/webapp/timelinePreItem66NodeTypes.ts";
import {
    checkPickIsLegal,
    computePickSegments,
    splitPatchByFile,
} from "../../archive/webapp/timelinePreItem66Picks.ts";

function buildAgentNode(index: number, isOrphaned = false): TimelineNode {
    return {
        kind: "agent-turn",
        when: `t${index}`,
        sessionId: "s",
        text: "",
        snapshots: [{ index, when: `t${index}`, changeIds: [], changedPaths: [], files: {} }],
        gitOperations: [],
        fileChanges: [],
        isOrphaned,
    };
}

const COMMIT: TimelineNode = { kind: "commit", when: "tc", sessionId: "s" };

test("test_commit_node_splits_pick_segments", () => {
    // Scenario: a commit ends its segment, so turns after it get the next segment id.
    // Steps: segment [agent, commit, agent]; expect [0, null, 1].
    assert.deepEqual(computePickSegments([buildAgentNode(1), COMMIT, buildAgentNode(2)]), [0, null, 1]);
});

test("test_pick_across_a_commit_is_illegal", () => {
    // Scenario: picks cannot cross a commit hard stop.
    // Steps: pick the nodes on both sides of a commit.
    assert.equal(checkPickIsLegal([buildAgentNode(1), COMMIT, buildAgentNode(2)], [0, 2]), false);
});

test("test_pick_with_a_gap_is_illegal_but_orphan_gap_is_legal", () => {
    // Scenario: every pickable node between min and max must be picked; orphans are skipped.
    // Steps: gap over a pickable node fails; gap over an orphan passes.
    assert.equal(checkPickIsLegal([buildAgentNode(1), buildAgentNode(2), buildAgentNode(3)], [0, 2]), false);
    assert.equal(checkPickIsLegal([buildAgentNode(1), buildAgentNode(2, true), buildAgentNode(3)], [0, 2]), true);
});

test("test_split_patch_by_file_keys_blocks_by_b_path", () => {
    // Scenario: a two-file patch splits into two blocks keyed by their b/ path.
    // Steps: split a patch with two diff headers.
    const patch = "diff --git a/x.ts b/x.ts\n+one\ndiff --git a/y.ts b/y.ts\n+two";
    assert.deepEqual(splitPatchByFile(patch).map((entry) => entry.path), ["x.ts", "y.ts"]);
});
