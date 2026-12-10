import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTurnTimelineViewModel } from "../../archive/webapp/timelinePreItem66ViewModel.ts";

test("test_view_model_numbers_turns_and_ends_the_session", () => {
    // Scenario: one user prompt and one agent reply become steps 1 and 2, then a session-end step 3.
    // Steps: build the view model from a two-message document.
    const { nodes } = buildTurnTimelineViewModel({
        filesTouched: [],
        rewoundFilesTouched: [],
        messages: [
            { role: "user", timestamp: "t1", sessionId: "s", uuid: "u1", text: "hi" },
            { role: "assistant", timestamp: "t2", sessionId: "s", uuid: "u2", text: "hello" },
        ],
        steps: [],
        commitMarkers: [],
    });
    assert.deepEqual(nodes.map((node) => [node.kind, node.stepNumber]), [["user-turn", 1], ["agent-turn", 2], ["session-end", 3]]);
});

test("test_view_model_flags_slash_command_text_as_system", () => {
    // Scenario: harness-generated text renders as a system message.
    // Steps: build a document whose only message holds a command envelope.
    const { nodes } = buildTurnTimelineViewModel({
        filesTouched: [],
        rewoundFilesTouched: [],
        messages: [{ role: "user", timestamp: "t1", sessionId: "s", uuid: "u1", text: "<command-name>/x</command-name>" }],
        steps: [],
        commitMarkers: [],
    });
    assert.equal(nodes[0]!.isSystem, true);
});
