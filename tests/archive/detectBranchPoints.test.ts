import { test } from "node:test";
import assert from "node:assert/strict";
import { detectBranchPoints, isParallelToolUse } from "../../archive/jsonlTreeViewer/detectBranchPoints.ts";
import { makeVisNode } from "./jsonlTreeViewerFixtures.ts";

test("test_isParallelToolUse_is_true_when_children_share_one_message_id_with_an_assistant", () => {
    const children = [
        makeVisNode({ entryType: "assistant", messageId: "m1" }),
        makeVisNode({ entryType: "assistant", messageId: "m1" }),
    ];
    assert.equal(isParallelToolUse(children), true);
});

test("test_isParallelToolUse_is_false_for_different_message_ids", () => {
    const children = [
        makeVisNode({ entryType: "user", messageId: null }),
        makeVisNode({ entryType: "user", messageId: null }),
    ];
    assert.equal(isParallelToolUse(children), false);
});

test("test_detectBranchPoints_marks_a_node_with_two_user_children", () => {
    // Scenario: two user replies to one node is a rewind branch.
    const parent = makeVisNode({
        uuid: "p",
        visibleChildren: [makeVisNode({ uuid: "a", entryType: "user" }), makeVisNode({ uuid: "b", entryType: "user" })],
    });
    assert.deepEqual([...detectBranchPoints([parent])], ["p"]);
});

test("test_detectBranchPoints_ignores_parallel_tool_use_children", () => {
    const parent = makeVisNode({
        uuid: "p",
        visibleChildren: [
            makeVisNode({ uuid: "a", messageId: "m" }),
            makeVisNode({ uuid: "b", messageId: "m" }),
        ],
    });
    assert.equal(detectBranchPoints([parent]).size, 0);
});
