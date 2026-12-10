// tools/probe166ReportInventory.ts — renders section 1 (source inventory) of the probe166 notes markdown.
import { existsSync, readdirSync, statSync } from "node:fs";
import { CLAUDE_DATA_EXTRAS, CONVERSATION_ROOTS } from "./probe166Definitions.ts";
import type { ScanResult } from "./probe166Definitions.ts";
import { formatTimestampRange, groupEventsBySource } from "./probe166ReportShared.ts";
import type { ProbeFindings } from "./probe166ReportShared.ts";

export function renderSourceInventoryRows(scanResult: ScanResult): string[] {
    const eventsBySource = groupEventsBySource(scanResult.allEvents);
    const rows: string[] = [];
    for (const sourceKey of [...eventsBySource.keys()].sort()) {
        const events = eventsBySource.get(sourceKey)!;
        const slashIndex = sourceKey.indexOf("/");
        const rootLabel = sourceKey.slice(0, slashIndex);
        const projectFolder = sourceKey.slice(slashIndex + 1);
        const jsonlCount = scanResult.scannedJsonlsByFolder.get(projectFolder)?.get(rootLabel)?.length ?? 0;
        const sessionCount = new Set(events.map((editEvent) => editEvent.sessionId.value)).size;
        rows.push(`| ${rootLabel} | ${projectFolder} | ${jsonlCount} | ${events.length} | ${sessionCount} | ${formatTimestampRange(events)} |`);
    }
    return rows;
}

export function describeClaudeDataExtra(extraPath: string): string {
    if (!existsSync(extraPath)) {
        return `- \`${extraPath}\` — MISSING`;
    }
    const extraStat = statSync(extraPath);
    if (extraStat.isDirectory()) {
        return `- \`${extraPath}\` — dir, ${readdirSync(extraPath).length} entries`;
    }
    return `- \`${extraPath}\` — file, ${extraStat.size} bytes`;
}

export function renderInventorySection(findings: ProbeFindings): string[] {
    const lines: string[] = ["## 1. Source inventory", ""];
    lines.push("Conversation-log sources containing jot-plugin edits (`file_path` under `~/Programming/jot*`):", "");
    lines.push("| root | project folder | jsonl scanned | jot-edit events | distinct sessions | edit timestamp range |");
    lines.push("|---|---|---|---|---|---|");
    lines.push(...renderSourceInventoryRows(findings.scanResult));
    lines.push("", "Conversation-log roots scanned:");
    for (const root of CONVERSATION_ROOTS) {
        lines.push(`- ${root.label}: \`${root.dir}\`${existsSync(root.dir) ? "" : " (MISSING)"}`);
    }
    lines.push("", "File-history snapshot locations:", "");
    lines.push("| root | dir | session dirs | dirs matching a jot-editing session |");
    lines.push("|---|---|---|---|");
    for (const row of findings.fileHistory.rows) {
        lines.push(`| ${row.root.label} | ${row.root.dir} | ${row.sessionDirCount ?? "MISSING"} | ${row.jotMatchCount} |`);
    }
    lines.push("", "Blob format everywhere: `<sessionUuid>/<hash>@vN` with NO embedded path metadata — a backup blob can only be joined to a file via the owning session's JSONL records (confirms the sidecar-is-second-input model).");
    lines.push("", "Other `claude-data/` inventory (not parsed):");
    lines.push(...CLAUDE_DATA_EXTRAS.map((extraPath) => describeClaudeDataExtra(extraPath)));
    return lines;
}
