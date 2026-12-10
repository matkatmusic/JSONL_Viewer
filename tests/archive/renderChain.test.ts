import { test } from "node:test";
import assert from "node:assert/strict";
import { renderChain } from "../../archive/jsonlTreeViewer/renderChain.ts";
import { makeVisNode } from "./jsonlTreeViewerFixtures.ts";

test("test_renderChain_folds_tool_nodes_into_the_agent_text_node", () => {
    // Scenario: user prompt, then agent text, then a tool_use node: the tool node hides inside the agent node.
    const toolUse = makeVisNode({ uuid: "t", contentSummary: "tool_use:Edit" });
    const agent = makeVisNode({ uuid: "a", visibleChildren: [toolUse] });
    const user = makeVisNode({ uuid: "u", entryType: "user", contentSummary: "hi", visibleChildren: [agent] });
    const html = renderChain(user, 0, { activePath: new Set(["u", "a", "t"]), branchPoints: new Set() });
    assert.equal(html.includes(`data-uuid="u"`), true);
    assert.equal(html.includes("has-tool-children"), true);
    assert.equal(html.includes("tool-children"), true);
});

test("test_renderChain_renders_branches_with_the_active_one_open", () => {
    const active = makeVisNode({ uuid: "b1", entryType: "user", contentSummary: "A" });
    const orphaned = makeVisNode({ uuid: "b2", entryType: "user", contentSummary: "B" });
    const fork = makeVisNode({ uuid: "fork", visibleChildren: [active, orphaned] });
    const html = renderChain(fork, 0, { activePath: new Set(["b1"]), branchPoints: new Set(["fork"]) });
    assert.equal(html.includes("branch-container"), true);
    assert.equal(html.includes("&lt;branch 1 : active&gt;"), true);
    assert.equal(html.includes("&lt;branch 2&gt;"), true);
    assert.equal(html.includes(`<div class="branch-children" style="display:block">`), true);
    assert.equal(html.includes(`<div class="branch-children" style="display:none">`), true);
});

test("test_renderChain_renders_all_children_of_a_non_branch_fork_without_branch_markup", () => {
    const a = makeVisNode({ uuid: "c1" });
    const b = makeVisNode({ uuid: "c2" });
    const fork = makeVisNode({ uuid: "fork", visibleChildren: [a, b] });
    const html = renderChain(fork, 0, { activePath: new Set(), branchPoints: new Set() });
    assert.equal(html.includes("branch-container"), false);
    assert.equal(html.includes(`data-uuid="c1"`), true);
    assert.equal(html.includes(`data-uuid="c2"`), true);
});
