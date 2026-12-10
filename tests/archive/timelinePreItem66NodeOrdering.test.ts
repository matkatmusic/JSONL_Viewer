import { test } from "node:test";
import assert from "node:assert/strict";
import {
    appendSessionEndNodes,
    assignStepNumbers,
    compareTimelineNodes,
    deriveCommitNodes,
} from "../../archive/webapp/timelinePreItem66NodeOrdering.ts";
import type { TimelineNode, TurnNode } from "../../archive/webapp/timelinePreItem66NodeTypes.ts";

test("test_equal_timestamps_sort_turn_then_commit_then_session_end", () => {
    // Scenario: nodes sharing a timestamp are ordered by kind rank.
    // Steps: sort a session-end, commit, and turn that share one instant.
    const nodes: TimelineNode[] = [
        { kind: "session-end", when: "t", sessionId: "s", snapshots: [] },
        { kind: "commit", when: "t", sessionId: "s" },
        { kind: "agent-turn", when: "t", sessionId: "s", text: "", snapshots: [], gitOperations: [] },
    ];
    assert.deepEqual(nodes.sort(compareTimelineNodes).map((node) => node.kind), ["agent-turn", "commit", "session-end"]);
});

test("test_step_numbers_skip_commit_nodes", () => {
    // Scenario: commits stay unnumbered; the other nodes count 1..N.
    // Steps: number a turn, commit, turn sequence.
    const turn = (): TimelineNode => ({ kind: "user-turn", when: "t", sessionId: "s", text: "", snapshots: [], gitOperations: [] });
    const nodes: TimelineNode[] = [turn(), { kind: "commit", when: "t", sessionId: "s" }, turn()];
    assignStepNumbers(nodes);
    assert.deepEqual(nodes.map((node) => node.stepNumber), [1, undefined, 2]);
});

test("test_one_session_end_node_per_session_at_its_last_turn", () => {
    // Scenario: each attributed session gets exactly one end node timestamped at its latest turn.
    // Steps: append end nodes for two turns of one session.
    const turns: TurnNode[] = [
        { kind: "user-turn", when: "t1", sessionId: "s", text: "", snapshots: [], gitOperations: [] },
        { kind: "agent-turn", when: "t2", sessionId: "s", text: "", snapshots: [], gitOperations: [] },
    ];
    appendSessionEndNodes(turns, []);
    assert.deepEqual(turns.slice(2).map((node) => [node.kind, node.when]), [["session-end", "t2"]]);
});

test("test_commit_nodes_fall_back_to_commit_markers_without_git_operations", () => {
    // Scenario: an older document without gitOperations still yields commit hard stops.
    // Steps: derive commit nodes from a document with one commit marker.
    const nodes = deriveCommitNodes({ filesTouched: [], rewoundFilesTouched: [], messages: [], steps: [], commitMarkers: [{ timestamp: "t" }] });
    assert.deepEqual(nodes.map((node) => node.when), ["t"]);
});
