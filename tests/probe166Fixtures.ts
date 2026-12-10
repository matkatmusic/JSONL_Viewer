// tests/probe_166_fixtures.ts — synthetic EditEvent builder shared by the probe_166_* test files (layered per coding-requirements: fixtures hold data).
import { Path, Uuid } from "../jfred/src/structures/domain.ts";
import type { EditEvent } from "../tools/probe166Definitions.ts";
import { findConflictCandidates } from "../tools/probe166Conflicts.ts";
import { dedupeEvents } from "../tools/probe166Dedupe.ts";
import { findOverlapGroups } from "../tools/probe166Overlap.ts";
import { HAND_SECTION_HEADER } from "../tools/probe166ReportShared.ts";
import type { ProbeFindings } from "../tools/probe166ReportShared.ts";

export function buildProbeEditEvent(overrides: Partial<EditEvent>): EditEvent {
    const defaults: EditEvent = {
        rootLabel: "live",
        projectFolder: "-Users-matkatmusicllc-Programming-jot",
        sessionId: new Uuid("session-1"),
        recordUuid: new Uuid("record-1"),
        timestamp: new Date("2026-01-01T00:00:00Z"),
        absPath: new Path("/Users/matkatmusicllc/Programming/jot/skills/jot/SKILL.md"),
        jotRoot: "jot",
        relPath: "skills/jot/SKILL.md",
        tool: "Edit",
        contentHash: "hash-a",
    };
    return { ...defaults, ...overrides };
}

export function buildSyntheticFindings(): ProbeFindings {
    const jotFolderEvent = buildProbeEditEvent({ recordUuid: new Uuid("record-1") });
    const revEngFolderEvent = buildProbeEditEvent({
        recordUuid: new Uuid("record-2"),
        rootLabel: "claude-data",
        projectFolder: "-Users-matkatmusicllc-Desktop-claude-code-src-RevEng",
        timestamp: new Date("2026-01-01T05:00:00Z"),
        contentHash: "hash-b",
    });
    const allEvents = [jotFolderEvent, revEngFolderEvent];
    const dedupeResult = dedupeEvents(allEvents);
    const overlapGroups = findOverlapGroups(dedupeResult.dedupedEvents);
    return {
        scanResult: { allEvents, parseFailuresByRoot: new Map([["live", 3]]), scannedJsonlsByFolder: new Map() },
        dedupeResult,
        replicationRows: [],
        overlapGroups,
        conflictCandidates: findConflictCandidates(overlapGroups),
        fileHistory: {
            rows: [{ root: { label: "live", dir: "/tmp/none" }, sessionDirCount: null, jotMatchCount: 0 }],
            multiLocationSessionCount: 0,
            locationsWithJotSessions: 0,
        },
        handSection: `${HAND_SECTION_HEADER}\n\nHAND-WRITTEN VERDICT LINE\n`,
        generatedAt: new Date("2026-07-21T00:00:00Z"),
    };
}
