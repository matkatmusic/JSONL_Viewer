// tests/probe166FileHistory.test.ts — unit check for the task-167 probe file-history cross-reference (read-only dir listings).
import assert from "node:assert/strict";
import { test } from "node:test";
import { crossReferenceFileHistory } from "../tools/probe166FileHistory.ts";
import { FILE_HISTORY_ROOTS } from "../tools/probe166Definitions.ts";

test("crossReferenceFileHistory reports no jot sessions when no session id qualifies", () => {
    const crossReference = crossReferenceFileHistory(new Set());
    assert.equal(crossReference.rows.length, FILE_HISTORY_ROOTS.length);
    assert.equal(crossReference.locationsWithJotSessions, 0);
    assert.equal(crossReference.multiLocationSessionCount, 0);
});
