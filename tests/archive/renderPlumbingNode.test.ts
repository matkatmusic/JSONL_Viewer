import { test } from "node:test";
import assert from "node:assert/strict";
import { renderPlumbingNode } from "../../archive/jsonlTreeViewer/renderPlumbingNode.ts";
import { makeVisNode } from "./jsonlTreeViewerFixtures.ts";

const context = { activePath: new Set(["active-id"]), branchPoints: new Set<string>() };

test("test_renderPlumbingNode_marks_active_and_orphaned_nodes", () => {
    const active = renderPlumbingNode(makeVisNode({ uuid: "active-id" }), 0, context);
    const orphaned = renderPlumbingNode(makeVisNode({ uuid: "other-id" }), 0, context);
    assert.equal(active.includes("node active"), true);
    assert.equal(orphaned.includes("node orphaned"), true);
});

test("test_renderPlumbingNode_adds_a_hidden_diff_container_for_a_node_with_diff_data", () => {
    const node = makeVisNode({
        hasDiff: true,
        diffFile: "/a/b.ts",
        diffData: { filePath: "/a/b.ts", opType: "edit", hunks: [], content: null },
    });
    const html = renderPlumbingNode(node, 1, context);
    assert.equal(html.includes("has-diff"), true);
    assert.equal(html.includes(`<span class="diff-badge">Δ b.ts</span>`), true);
    assert.equal(html.includes(`<div class="diff-container" style="display:none;margin-left:6px;">`), true);
});
