import { test } from "node:test";
import assert from "node:assert/strict";
import { findActiveLeaf } from "../../archive/jsonlTreeViewer/findActiveLeaf.ts";
import { makeRawNode } from "./jsonlTreeViewerFixtures.ts";

test("test_findActiveLeaf_picks_the_newest_leaf_and_walks_back_to_a_displayable_ancestor", () => {
    // Scenario: the newest raw leaf is an attachment, so the answer is its user parent.
    const root = makeRawNode("r", null, { type: "user", timestamp: "2026-01-01T00:00:01Z" });
    const oldLeaf = makeRawNode("old", "r", { type: "assistant", timestamp: "2026-01-01T00:00:02Z" });
    const newParent = makeRawNode("np", "r", { type: "user", timestamp: "2026-01-01T00:00:03Z" });
    const newLeaf = makeRawNode("nl", "np", { type: "attachment", timestamp: "2026-01-01T00:00:04Z" });
    newLeaf.displayable = false;
    root.children = [oldLeaf, newParent];
    newParent.children = [newLeaf];
    const rawMap = new Map([root, oldLeaf, newParent, newLeaf].map((n) => [n.uuid, n]));
    assert.equal(findActiveLeaf(rawMap), "np");
});

test("test_findActiveLeaf_returns_null_for_an_empty_map", () => {
    assert.equal(findActiveLeaf(new Map()), null);
});
