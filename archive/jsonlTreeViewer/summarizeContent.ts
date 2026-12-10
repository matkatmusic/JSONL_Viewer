import type { RawEntry } from "./types.ts";

export function summarizeContent(entry: RawEntry): string {
    const content = entry.message?.content;
    if (!content)
        return entry.subtype ?? "(empty)";

    if (typeof content === "string") {
        return content.slice(0, 100).replace(/\n/g, " ");
    }

    const types: string[] = [];
    for (const block of content) {
        if (block.type === "text" && block.text) {
            return block.text.slice(0, 100).replace(/\n/g, " ");
        }
        if (block.type === "tool_use") {
            types.push(`tool_use:${block.name ?? "?"}`);
        }
        else if (block.type === "tool_result") {
            types.push("tool_result");
        }
        else if (block.type === "thinking") {
            types.push("thinking");
        }
        else {
            types.push(block.type);
        }
    }
    return types.join(", ");
}
