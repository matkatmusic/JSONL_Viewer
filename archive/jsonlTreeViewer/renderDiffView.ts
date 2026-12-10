import { escapeHtml } from "./escapeHtml.ts";
import type { DiffData } from "./types.ts";

export function renderDiffView(data: DiffData): string {
    let html = `<div class="diff-view">`;
    html += `<div class="diff-header">${escapeHtml(data.filePath.split("/").pop()!)} (${data.opType})</div>`;

    if (data.opType === "create" && data.content) {
        html += `<div class="diff-hunk">`;
        const lines = data.content.split("\n");
        for (let i = 0; i < lines.length; i++) {
            html += `<div class="diff-line diff-add"><span class="diff-ln">${i + 1}</span><span class="diff-text">+${escapeHtml(lines[i]!)}</span></div>`;
        }
        html += `</div>`;
    }
    else if (data.hunks.length > 0) {
        for (const hunk of data.hunks) {
            html += `<div class="diff-hunk">`;
            html += `<div class="diff-line diff-range">@@ -${hunk.oldStart}${hunk.oldLines !== undefined ? "," + hunk.oldLines : ""} +${hunk.newStart}${hunk.newLines !== undefined ? "," + hunk.newLines : ""} @@</div>`;
            for (const line of hunk.lines) {
                const prefix = line[0];
                const text = line.slice(1);
                const cls = prefix === "+" ? "diff-add" : prefix === "-" ? "diff-del" : "diff-ctx";
                const lnHtml = `<span class="diff-text">${escapeHtml(prefix + text)}</span>`;
                html += `<div class="diff-line ${cls}">${lnHtml}</div>`;
            }
            html += `</div>`;
        }
    }

    html += `</div>`;
    return html;
}
