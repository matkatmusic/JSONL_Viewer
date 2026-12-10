import { test } from "node:test";
import assert from "node:assert/strict";
import { DISPLAYABLE_TYPES, isAgentTextResponse, isPlumbing } from "../../archive/jsonlTreeViewer/nodeClassification.ts";
import { makeVisNode } from "./jsonlTreeViewerFixtures.ts";

test("test_DISPLAYABLE_TYPES_holds_user_assistant_system", () => {
    assert.deepEqual([...DISPLAYABLE_TYPES].sort(), ["assistant", "system", "user"]);
});

test("test_isPlumbing_is_true_for_tool_use_thinking_tool_result_and_system", () => {
    assert.equal(isPlumbing(makeVisNode({ entryType: "assistant", contentSummary: "tool_use:Edit" })), true);
    assert.equal(isPlumbing(makeVisNode({ entryType: "assistant", contentSummary: "thinking" })), true);
    assert.equal(isPlumbing(makeVisNode({ entryType: "user", contentSummary: "tool_result" })), true);
    assert.equal(isPlumbing(makeVisNode({ entryType: "system", contentSummary: "info" })), true);
});

test("test_isPlumbing_is_false_for_a_user_prompt_and_agent_text", () => {
    assert.equal(isPlumbing(makeVisNode({ entryType: "user", contentSummary: "hello" })), false);
    assert.equal(isPlumbing(makeVisNode({ entryType: "assistant", contentSummary: "hello" })), false);
});

test("test_isAgentTextResponse_is_true_only_for_non_plumbing_assistant_nodes", () => {
    assert.equal(isAgentTextResponse(makeVisNode({ entryType: "assistant", contentSummary: "hello" })), true);
    assert.equal(isAgentTextResponse(makeVisNode({ entryType: "assistant", contentSummary: "thinking" })), false);
    assert.equal(isAgentTextResponse(makeVisNode({ entryType: "user", contentSummary: "hello" })), false);
});
