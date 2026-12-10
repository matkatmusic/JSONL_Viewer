// tests/probe166ReportShared.test.ts — checks the shared helpers used by the probe166 report renderers.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Uuid } from "../jfred/src/structures/domain.ts";
import { formatTimestampRange, groupEventsBySource } from "../tools/probe166ReportShared.ts";
import { buildProbeEditEvent } from "./probe166Fixtures.ts";

test("formatTimestampRange returns n/a for no events", () => {
    assert.equal(formatTimestampRange([]), "n/a");
});

test("formatTimestampRange spans the earliest to the latest event", () => {
    const earlyEvent = buildProbeEditEvent({ timestamp: new Date("2026-01-01T00:00:00Z") });
    const lateEvent = buildProbeEditEvent({ recordUuid: new Uuid("record-2"), timestamp: new Date("2026-01-02T00:00:00Z") });
    assert.equal(formatTimestampRange([lateEvent, earlyEvent]), "2026-01-01T00:00:00.000Z … 2026-01-02T00:00:00.000Z");
});

test("groupEventsBySource groups events by root label and project folder", () => {
    const liveEvent = buildProbeEditEvent({});
    const sameSourceEvent = buildProbeEditEvent({ recordUuid: new Uuid("record-2") });
    const otherRootEvent = buildProbeEditEvent({ rootLabel: "claude-data" });
    const eventsBySource = groupEventsBySource([liveEvent, sameSourceEvent, otherRootEvent]);
    assert.equal(eventsBySource.size, 2);
    assert.equal(eventsBySource.get("live/-Users-matkatmusicllc-Programming-jot")!.length, 2);
});
