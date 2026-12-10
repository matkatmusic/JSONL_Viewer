import { test } from "node:test";
import assert from "node:assert/strict";
import { buildVisibleTree } from "../../archive/jsonlTreeViewer/buildVisibleTree.ts";
import { SAMPLE_JSONL_LINES } from "./jsonlTreeViewerFixtures.ts";

test("test_buildVisibleTree_counts_nodes_and_finds_the_branch_and_active_leaf", () => {
    // Scenario: one user prompt, one agent reply, then two user replies (a rewind branch).
    const entries = SAMPLE_JSONL_LINES.map((line) => JSON.parse(line));
    const tree = buildVisibleTree(entries);
    assert.equal(tree.totalRawNodes, 4);
    assert.equal(tree.totalVisNodes, 4);
    assert.equal(tree.totalBranches, 1);
    assert.equal(tree.branchPoints.has("a1"), true);
    // The newest leaf is u3, so the active path is u3, a1, u1.
    assert.equal(tree.activeLeafUuid, "u3");
    assert.deepEqual([...tree.activePath].sort(), ["a1", "u1", "u3"]);
});
