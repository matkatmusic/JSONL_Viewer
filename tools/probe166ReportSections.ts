// tools/probe166ReportSections.ts — renders sections 2, 3, 4 and 6 of the probe166 notes markdown.
import { formatTimestampRange } from "./probe166ReportShared.ts";
import type { ProbeFindings } from "./probe166ReportShared.ts";

const OVERLAP_ROW_LIMIT = 30;
const CONFLICT_ROW_LIMIT = 10;

export function renderReplicationSection(findings: ProbeFindings): string[] {
    const totalEvents = findings.scanResult.allEvents.length;
    const duplicateEvents = totalEvents - findings.dedupeResult.dedupedEvents.length;
    const lines: string[] = ["## 2. Replication map (duplicate copies across roots)", ""];
    lines.push(`Duplicate EVENTS (same sessionId+recordUuid seen in more than one root): ${duplicateEvents} of ${totalEvents} total events.`);
    for (const [rootPair, count] of [...findings.dedupeResult.duplicateCountByRootPair.entries()].sort()) {
        lines.push(`- ${rootPair}: ${count} duplicated events`);
    }
    lines.push("", "Shared JSONL files across roots, for project folders with jot edits:", "");
    lines.push("| project folder | roots | shared jsonl | byte-identical | diverged | diverged examples (line counts) |");
    lines.push("|---|---|---|---|---|---|");
    for (const row of findings.replicationRows) {
        lines.push(`| ${row.projectFolder} | ${row.rootLabels.join(", ")} | ${row.sharedJsonlCount} | ${row.byteIdenticalCount} | ${row.divergedCount} | ${row.divergedExamples.join("<br>") || "—"} |`);
    }
    lines.push("", "Conclusion for the design doc: cross-source overlap is dominated by REPLICATION (sync copies of the same sessions), so the multi-source merge must dedupe by (sessionId, recordUuid) before any conflict logic runs.");
    return lines;
}

export function renderOverlapSection(findings: ProbeFindings): string[] {
    const overlapGroups = findings.overlapGroups;
    const lines: string[] = [`## 3. Cross-source overlaps (after dedupe): ${overlapGroups.length} rel-paths edited from >1 project folder`, ""];
    lines.push("Grouped by jot-root-relative path; `jot roots` shows the differing absolute-path prefixes under which the same rel-path was edited.", "");
    lines.push("| rel path | events | project folders | jot roots (differing abs prefixes) | timestamp range |");
    lines.push("|---|---|---|---|---|");
    for (const group of overlapGroups.slice(0, OVERLAP_ROW_LIMIT)) {
        lines.push(`| ${group.relPath} | ${group.events.length} | ${[...group.projectFolders].sort().join("<br>")} | ${[...group.jotRoots].sort().join(", ")} | ${formatTimestampRange(group.events)} |`);
    }
    if (overlapGroups.length > OVERLAP_ROW_LIMIT) {
        lines.push(`| … ${overlapGroups.length - OVERLAP_ROW_LIMIT} more rel-paths | | | | |`);
    }
    return lines;
}

export function renderConflictSection(findings: ProbeFindings): string[] {
    const conflictCandidates = findings.conflictCandidates;
    const lines: string[] = [`## 4. Conflict candidates: ${conflictCandidates.length} cross-folder event pairs <24h apart with differing content`, ""];
    lines.push("A candidate is two adjacent edits to the same rel-path from DIFFERENT project folders within 24h whose content evidence differs. Different content is expected for legitimate sequential edits — these are candidates for manual inspection, not confirmed contradictions.", "");
    for (const candidate of conflictCandidates.slice(0, CONFLICT_ROW_LIMIT)) {
        lines.push(`- \`${candidate.relPath}\` (${candidate.gapHours.toFixed(1)}h apart)`);
        for (const editEvent of [candidate.earlier, candidate.later]) {
            lines.push(`  - ${editEvent.projectFolder} · session ${editEvent.sessionId.value} · ${editEvent.timestamp.toISOString()} · ${editEvent.tool} · content ${editEvent.contentHash}`);
        }
    }
    if (conflictCandidates.length === 0) {
        lines.push("- none found — no overlapping-timeframe contradictions in the real data.");
    }
    if (conflictCandidates.length > CONFLICT_ROW_LIMIT) {
        lines.push(`- … ${conflictCandidates.length - CONFLICT_ROW_LIMIT} more candidate pairs (raise CONFLICT_ROW_LIMIT to enumerate).`);
    }
    return lines;
}

export function renderTallySections(findings: ProbeFindings): string[] {
    const lines: string[] = ["## 6. Parse-failure tally", ""];
    for (const [rootLabel, failureCount] of findings.scanResult.parseFailuresByRoot) {
        lines.push(`- ${rootLabel}: ${failureCount} unparseable lines skipped`);
    }
    lines.push("", "## File-history replication", "");
    lines.push(`Jot-editing sessions whose file-history dir exists in MORE THAN ONE location: ${findings.fileHistory.multiLocationSessionCount}.`);
    return lines;
}
