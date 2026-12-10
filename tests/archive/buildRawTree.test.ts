import { test } from "node:test";
import assert from "node:assert/strict";
import { buildRawTree } from "../../archive/jsonlTreeViewer/buildRawTree.ts";
import { makeRawEntry } from "./jsonlTreeViewerFixtures.ts";

test("test_buildRawTree_links_children_to_parents_and_collects_roots", () => {
    // Scenario: entries with uuid and parentUuid form a tree.
    // Steps: one root, two children of the root, and one entry with no uuid.
    const entries = [
        makeRawEntry({ uuid: "r", parentUuid: null }),
        makeRawEntry({ uuid: "c1", parentUuid: "r", type: "assistant" }),
        makeRawEntry({ uuid: "c2", parentUuid: "r", type: "attachment" }),
        { type: "mode" },
    ];
    const { rawMap, rawRoots } = buildRawTree(entries);
    // The entry without a uuid is skipped.
    assert.equal(rawMap.size, 3);
    assert.deepEqual(rawRoots.map((n) => n.uuid), ["r"]);
    assert.deepEqual(rawMap.get("r")!.children.map((n) => n.uuid), ["c1", "c2"]);
    // Only user, assistant, and system nodes are displayable.
    assert.equal(rawMap.get("c1")!.displayable, true);
    assert.equal(rawMap.get("c2")!.displayable, false);
});

test("test_buildRawTree_treats_a_node_with_an_unknown_parent_as_a_root", () => {
    const { rawRoots } = buildRawTree([makeRawEntry({ uuid: "x", parentUuid: "missing" })]);
    assert.deepEqual(rawRoots.map((n) => n.uuid), ["x"]);
});
