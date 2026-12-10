import { test } from "node:test";
import assert from "node:assert/strict";
import { INDENT_PX, labelForNode, roleClassFor } from "../../archive/jsonlTreeViewer/nodeMarkup.ts";
import { makeVisNode } from "./jsonlTreeViewerFixtures.ts";

test("test_INDENT_PX_is_3", () => {
    assert.equal(INDENT_PX, 3);
});

test("test_labelForNode_names_the_role_adds_sidechain_tag_and_escapes_the_preview", () => {
    assert.equal(labelForNode(makeVisNode({ entryType: "user", contentSummary: "a<b" })), "User: a&lt;b");
    assert.equal(labelForNode(makeVisNode({ entryType: "assistant", isSidechain: true, contentSummary: "x" })), "Agent [sidechain]: x");
    assert.equal(labelForNode(makeVisNode({ entryType: "system", contentSummary: "x" })), "System: x");
});

test("test_roleClassFor_maps_each_node_kind_to_its_css_class", () => {
    assert.equal(roleClassFor(makeVisNode({ entryType: "user", contentSummary: "hello" })), "role-user-prompt");
    assert.equal(roleClassFor(makeVisNode({ entryType: "user", contentSummary: "tool_result" })), "role-user-tool-result");
    assert.equal(roleClassFor(makeVisNode({ entryType: "assistant", contentSummary: "tool_use:Edit" })), "role-tool-use");
    assert.equal(roleClassFor(makeVisNode({ entryType: "assistant", contentSummary: "hello" })), "role-assistant");
});
