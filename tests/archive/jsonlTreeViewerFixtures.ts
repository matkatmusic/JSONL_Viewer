import type { RawEntry, RawNode, VisNode } from "../../archive/jsonlTreeViewer/types.ts";

export function makeVisNode(overrides: Partial<VisNode>): VisNode {
    return {
        uuid: "node-uuid-00000000",
        entryType: "assistant",
        role: "assistant",
        messageId: null,
        isSidechain: false,
        contentSummary: "plain text",
        timestamp: "",
        lineIndex: 0,
        visibleChildren: [],
        toolChildren: [],
        hasDiff: false,
        diffFile: null,
        diffData: null,
        ...overrides,
    };
}

export function makeRawEntry(overrides: Partial<RawEntry>): RawEntry {
    return { type: "user", uuid: "u", parentUuid: null, ...overrides };
}

export function makeRawNode(uuid: string, parentUuid: string | null, overrides: Partial<RawEntry>): RawNode {
    return {
        uuid,
        parentUuid,
        entry: makeRawEntry({ uuid, parentUuid, ...overrides }),
        lineIndex: 0,
        children: [],
        displayable: true,
    };
}

export const SAMPLE_JSONL_LINES = [
    `{"type":"user","uuid":"u1","parentUuid":null,"timestamp":"2026-01-01T00:00:01Z","message":{"role":"user","content":"hello"}}`,
    `{"type":"assistant","uuid":"a1","parentUuid":"u1","timestamp":"2026-01-01T00:00:02Z","message":{"id":"m1","role":"assistant","content":[{"type":"text","text":"hi there"}]}}`,
    `{"type":"user","uuid":"u2","parentUuid":"a1","timestamp":"2026-01-01T00:00:03Z","message":{"role":"user","content":"branch A"}}`,
    `{"type":"user","uuid":"u3","parentUuid":"a1","timestamp":"2026-01-01T00:00:04Z","message":{"role":"user","content":"branch B"}}`,
];
