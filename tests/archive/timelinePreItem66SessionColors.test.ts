import { test } from "node:test";
import assert from "node:assert/strict";
import type { TimelineNode } from "../../archive/webapp/timelinePreItem66NodeTypes.ts";
import { computeSessionColors } from "../../archive/webapp/timelinePreItem66SessionColors.ts";

test("test_session_colors_are_assigned_by_first_appearance", () => {
    // Scenario: the first session gets --accent, the second --green, and a repeat keeps its color.
    // Steps: compute colors for sessions a, b, a.
    const commit = (sessionId: string): TimelineNode => ({ kind: "commit", when: "t", sessionId });
    const colors = computeSessionColors([commit("a"), commit("b"), commit("a")]);
    assert.deepEqual([...colors], [["a", "var(--accent)"], ["b", "var(--green)"]]);
});
