import { test } from "node:test";
import assert from "node:assert/strict";
import { computeActivePath } from "../../archive/jsonlTreeViewer/computeActivePath.ts";
import { makeRawNode } from "./jsonlTreeViewerFixtures.ts";

test("test_computeActivePath_walks_from_leaf_to_root", () => {
    const root = makeRawNode("r", null, {});
    const mid = makeRawNode("m", "r", {});
    const leaf = makeRawNode("l", "m", {});
    const other = makeRawNode("o", "r", {});
    root.children = [mid, other];
    mid.children = [leaf];
    const rawMap = new Map([root, mid, leaf, other].map((n) => [n.uuid, n]));
    assert.deepEqual([...computeActivePath(rawMap, "l")].sort(), ["l", "m", "r"]);
});

test("test_computeActivePath_adds_parallel_siblings_with_the_same_message_id", () => {
    // Scenario: node s shares message id m1 with active node l, so s joins the active path.
    const root = makeRawNode("r", null, {});
    const leaf = makeRawNode("l", "r", { message: { id: "m1" } });
    const sibling = makeRawNode("s", "r", { message: { id: "m1" } });
    root.children = [leaf, sibling];
    const rawMap = new Map([root, leaf, sibling].map((n) => [n.uuid, n]));
    assert.equal(computeActivePath(rawMap, "l").has("s"), true);
});

test("test_computeActivePath_is_empty_without_an_active_leaf", () => {
    assert.equal(computeActivePath(new Map(), null).size, 0);
});
