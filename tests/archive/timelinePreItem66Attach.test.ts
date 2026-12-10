import { test } from "node:test";
import assert from "node:assert/strict";
import { attachSnapshotsToAgentTurns, formatGitOperationLabel } from "../../archive/webapp/timelinePreItem66Attach.ts";
import type { TurnNode } from "../../archive/webapp/timelinePreItem66NodeTypes.ts";

test("test_snapshot_attaches_to_first_agent_turn_at_or_after_it", () => {
    // Scenario: a snapshot belongs to the first same-session agent turn at or after its instant.
    // Steps: attach one snapshot to a turn list holding an earlier and a later agent turn.
    const turns: TurnNode[] = [
        { kind: "agent-turn", when: "t1", sessionId: "s", text: "", snapshots: [], gitOperations: [] },
        { kind: "agent-turn", when: "t3", sessionId: "s", text: "", snapshots: [], gitOperations: [] },
    ];
    attachSnapshotsToAgentTurns(turns, [{ index: 1, when: "t2", sessionId: "s", changeIds: [], changedPaths: [], files: {} }]);
    assert.deepEqual(turns.map((turn) => turn.snapshots.length), [0, 1]);
});

test("test_ownerless_snapshot_gets_a_synthetic_trailing_turn", () => {
    // Scenario: a snapshot after every reply is never dropped; it lands on one synthetic empty-text turn.
    // Steps: attach a snapshot to an empty turn list.
    const turns: TurnNode[] = [];
    attachSnapshotsToAgentTurns(turns, [{ index: 1, when: "t", sessionId: "s", changeIds: [], changedPaths: [], files: {} }]);
    assert.deepEqual(turns.map((turn) => [turn.text, turn.snapshots.length]), [["", 1]]);
});

test("test_git_operation_label_matches_reference_sketch", () => {
    // Scenario: labels read `git init`, `git commit "<m>"`, `git branch: <n>`, `git add <paths>`.
    // Steps: format four operations.
    const labelOf = (kind: string, detail: string) => formatGitOperationLabel({ kind, detail, command: "", timestamp: "t" });
    assert.deepEqual(
        [labelOf("init", ""), labelOf("commit", "msg"), labelOf("branch", "dev"), labelOf("add", "a.ts")],
        ["git init", 'git commit "msg"', "git branch: dev", "git add a.ts"],
    );
});
