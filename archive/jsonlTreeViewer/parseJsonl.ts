import { readFileSync } from "fs";
import type { RawEntry } from "./types.ts";

export function parseJSONL(filePath: string): RawEntry[] {
    const raw = readFileSync(filePath, "utf-8");
    const entries: RawEntry[] = [];
    for (const line of raw.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed)
            continue;
        try {
            const parsed = JSON.parse(trimmed);
            parsed._rawLine = trimmed;
            entries.push(parsed);
        }
        catch {
            // skip malformed lines
        }
    }
    return entries;
}
