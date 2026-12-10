// tests/probe166Dedupe.test.ts — unit checks for the task-167 probe replication dedupe.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Uuid } from "../jfred/src/structures/domain.ts";
import { dedupeEvents } from "../tools/probe166Dedupe.ts";
import { buildProbeEditEvent } from "./probe166Fixtures.ts";

test("dedupeEvents collapses the same record replicated across roots", () => {
    const liveEvent = buildProbeEditEvent({ rootLabel: "live" });
    const copiedEvent = buildProbeEditEvent({ rootLabel: "claude-data" });
    const dedupeResult = dedupeEvents([liveEvent, copiedEvent]);
    assert.equal(dedupeResult.dedupedEvents.length, 1);
    assert.equal(dedupeResult.duplicateCountByRootPair.get("claude-data + live"), 1);
});

test("dedupeEvents keeps distinct records apart", () => {
    const firstEvent = buildProbeEditEvent({ recordUuid: new Uuid("record-1") });
    const secondEvent = buildProbeEditEvent({ recordUuid: new Uuid("record-2") });
    assert.equal(dedupeEvents([firstEvent, secondEvent]).dedupedEvents.length, 2);
});
