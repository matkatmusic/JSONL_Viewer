// tests/probe166Definitions.test.ts — unit checks for the source roots and tool-name set of the task-167 jot source probe.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CONVERSATION_ROOTS, FILE_HISTORY_ROOTS, MUTATING_TOOL_NAMES } from "../tools/probe166Definitions.ts";

test("conversation roots and file-history roots use the same labels in the same order", () => {
    const conversationLabels = CONVERSATION_ROOTS.map((root) => root.label);
    const fileHistoryLabels = FILE_HISTORY_ROOTS.map((root) => root.label);
    assert.deepEqual(conversationLabels, fileHistoryLabels);
});

test("mutating tool names include MultiEdit and NotebookEdit but not Read", () => {
    assert.equal(MUTATING_TOOL_NAMES.has("MultiEdit"), true);
    assert.equal(MUTATING_TOOL_NAMES.has("NotebookEdit"), true);
    assert.equal(MUTATING_TOOL_NAMES.has("Read"), false);
});
