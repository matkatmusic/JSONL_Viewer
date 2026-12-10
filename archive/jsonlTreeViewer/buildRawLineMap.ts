import type { RawEntry } from "./types.ts";

export function buildRawLineMap(entries: RawEntry[]): Record<string, string> {
    const rawMap: Record<string, string> = {};
    for (const entry of entries) {
        if (entry.uuid && entry._rawLine) {
            rawMap[entry.uuid] = entry._rawLine;
        }
    }
    return rawMap;
}
