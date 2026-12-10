import { test } from "node:test";
import assert from "node:assert/strict";
import type { TimelineNode } from "../../archive/webapp/timelinePreItem66NodeTypes.ts";
import { findTimelineNodeIndexForRawLine } from "../../archive/webapp/timelinePreItem66RawLineOwner.ts";

const nodes: TimelineNode[] = [
    { kind: "user-turn", when: "t1", sessionId: "s", uuid: "U", text: "", snapshots: [], gitOperations: [] },
    { kind: "agent-turn", when: "t2", sessionId: "s", uuid: "A", text: "", snapshots: [{ index: 1, when: "t2", changeIds: ["CH"], changedPaths: [], files: {} }], gitOperations: [] },
    { kind: "tool-call", when: "t3", sessionId: "s", uuid: "T", toolName: "Bash", summary: "ls", toolUseId: "toolu_1" },
];

test("test_raw_line_with_change_id_and_prompt_uuid_belongs_to_the_agent_turn", () => {
    // Scenario: a snapshot line embeds a changeId and the prompt uuid; the file change wins.
    // Steps: resolve a line holding both "uuid":"U" and CH.
    assert.equal(findTimelineNodeIndexForRawLine(nodes, '{"uuid":"U","x":"CH"}'), 1);
});

test("test_raw_line_resolves_tool_call_by_record_then_by_tool_use_id", () => {
    // Scenario: a tool row owns its own record line and any line quoting its toolUseId.
    // Steps: resolve a record line and a tool_result line.
    assert.equal(findTimelineNodeIndexForRawLine(nodes, '{"uuid":"T"}'), 2);
    assert.equal(findTimelineNodeIndexForRawLine(nodes, '{"tool_use_id":"toolu_1"}'), 2);
});

test("test_raw_line_owned_by_no_node_returns_minus_one", () => {
    // Scenario: a summary line matches no node.
    // Steps: resolve an unrelated line.
    assert.equal(findTimelineNodeIndexForRawLine(nodes, '{"type":"summary"}'), -1);
});
