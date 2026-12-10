import { test } from "node:test";
import assert from "node:assert/strict";
import { flattenChain, isSubtreeActive } from "../../archive/jsonlTreeViewer/chainHelpers.ts";
import { makeVisNode } from "./jsonlTreeViewerFixtures.ts";

test("test_flattenChain_follows_single_children_and_stops_at_a_fork", () => {
    const left = makeVisNode({ uuid: "left" });
    const right = makeVisNode({ uuid: "right" });
    const fork = makeVisNode({ uuid: "fork", visibleChildren: [left, right] });
    const start = makeVisNode({ uuid: "start", visibleChildren: [fork] });
    const { list, tail } = flattenChain(start);
    assert.deepEqual(list.map((n) => n.uuid), ["start", "fork"]);
    assert.equal(tail.uuid, "fork");
});

test("test_isSubtreeActive_is_true_when_a_descendant_is_on_the_active_path", () => {
    const context = { activePath: new Set(["deep"]), branchPoints: new Set<string>() };
    const tree = makeVisNode({ uuid: "top", visibleChildren: [makeVisNode({ uuid: "deep" })] });
    assert.equal(isSubtreeActive(tree, context), true);
    assert.equal(isSubtreeActive(makeVisNode({ uuid: "lone" }), context), false);
});
