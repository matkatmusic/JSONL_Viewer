import { test } from "node:test";
import assert from "node:assert/strict";
import { renderSingleNode } from "../../archive/jsonlTreeViewer/renderSingleNode.ts";
import { makeVisNode } from "./jsonlTreeViewerFixtures.ts";

const context = { activePath: new Set(["a"]), branchPoints: new Set<string>() };

test("test_renderSingleNode_without_plumbing_has_no_tool_children", () => {
    const html = renderSingleNode(makeVisNode({ uuid: "a", entryType: "user", contentSummary: "hi" }), 2, [], context);
    assert.equal(html.includes("tool-children"), false);
    assert.equal(html.includes("margin-left:6px;"), true);
});

test("test_renderSingleNode_with_plumbing_hides_it_in_a_tool_children_block_and_shows_the_diff_badge", () => {
    const plumbing = makeVisNode({ uuid: "p", contentSummary: "tool_use:Edit", hasDiff: true, diffFile: "/a/b.ts" });
    const html = renderSingleNode(makeVisNode({ uuid: "a" }), 0, [plumbing], context);
    assert.equal(html.includes("has-tool-children"), true);
    assert.equal(html.includes("contains-diff"), true);
    assert.equal(html.includes(`<div class="tool-children" style="display:none;margin-left:3px;">`), true);
    assert.equal(html.includes("Δ b.ts"), true);
});
