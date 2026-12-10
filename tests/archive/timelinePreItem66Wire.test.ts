import { test } from "node:test";
import assert from "node:assert/strict";
import {
    AGENT_TURN_NODE_KIND,
    COMMIT_NODE_KIND,
    SESSION_END_NODE_KIND,
    TOOL_CALL_NODE_KIND,
    USER_TURN_NODE_KIND,
} from "../../archive/webapp/timelinePreItem66Wire.ts";

test("test_node_kind_wire_strings_are_the_documented_values", () => {
    // Scenario: the node-kind discriminants are the plain strings the wire and the DOM data attributes use.
    // Steps: read the five exported node kinds and compare them to the documented strings.
    assert.deepEqual(
        [COMMIT_NODE_KIND, USER_TURN_NODE_KIND, AGENT_TURN_NODE_KIND, SESSION_END_NODE_KIND, TOOL_CALL_NODE_KIND],
        ["commit", "user-turn", "agent-turn", "session-end", "tool-call"],
    );
});
