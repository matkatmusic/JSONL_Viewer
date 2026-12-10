import { test } from "node:test";
import assert from "node:assert/strict";
import {
    checkSelectionBlocksBackgroundClose,
    computeRevisionDiffFallbackText,
    computeToolActivityTag,
    computeUnattributedStepTag,
    truncateToolCallSummary,
} from "../../archive/webapp/timelinePreItem66Labels.ts";

const CHANGE = { path: "b.ts", eventKind: "rename", renamedFrom: "a.ts", isFirstRevision: false, changeId: "c", when: "t" };

test("test_tool_call_summary_keeps_first_line_capped_at_50_chars", () => {
    // Scenario: a long first line is cut at 50 chars plus an ellipsis; later lines are dropped.
    // Steps: truncate a 60-char line and a two-line summary.
    assert.equal(truncateToolCallSummary("x".repeat(60)), `${"x".repeat(50)}…`);
    assert.equal(truncateToolCallSummary("one\ntwo"), "one");
});

test("test_collapsed_selection_does_not_block_background_close", () => {
    // Scenario: only a non-collapsed selection (a drag) blocks the close.
    // Steps: check null, collapsed, and non-collapsed selections.
    assert.equal(checkSelectionBlocksBackgroundClose(null), false);
    assert.equal(checkSelectionBlocksBackgroundClose({ isCollapsed: true }), false);
    assert.equal(checkSelectionBlocksBackgroundClose({ isCollapsed: false }), true);
});

test("test_unattributed_tag_humanizes_and_dedupes_event_kinds", () => {
    // Scenario: kinds are deduped in first-appearance order and humanized; no kinds gives undefined.
    // Steps: build tags for a repeated list and an empty list.
    assert.equal(computeUnattributedStepTag(["script-execution", "user-edit", "script-execution"]), "script run · user edit");
    assert.equal(computeUnattributedStepTag([]), undefined);
});

test("test_revision_diff_fallback_explains_rename_only_block", () => {
    // Scenario: a header-only rename block renders as an explanation; a hunk block returns undefined.
    // Steps: compute fallback text for a one-line block and a multi-line block.
    assert.equal(computeRevisionDiffFallbackText("rename", CHANGE), "renamed a.ts → b.ts (content unchanged)");
    assert.equal(computeRevisionDiffFallbackText("h\n+x", CHANGE), undefined);
});

test("test_blank_agent_turn_with_chips_is_tagged_tool_result", () => {
    // Scenario: an agent turn with blank text and file chips is tool activity.
    // Steps: tag a blank chip-bearing turn and a reply turn.
    assert.equal(computeToolActivityTag({ kind: "agent-turn", text: " ", fileChanges: [CHANGE] }), "tool result");
    assert.equal(computeToolActivityTag({ kind: "agent-turn", text: "hi", fileChanges: [CHANGE] }), undefined);
});
