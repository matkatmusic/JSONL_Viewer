import { escapeHtml } from "./escapeHtml.ts";
import { INDENT_PX, labelForNode, roleClassFor } from "./nodeMarkup.ts";
import { renderDiffView } from "./renderDiffView.ts";
import type { RenderContext, VisNode } from "./types.ts";

export function renderPlumbingNode(node: VisNode, depth: number, context: RenderContext): string {
    const isActive = context.activePath.has(node.uuid);
    const activeClass = isActive ? "active" : "orphaned";
    const roleClass = roleClassFor(node);
    const copyBtn = `<span class="copy-btn" data-line="${node.lineIndex}" data-uuid="${node.uuid}" title="Copy line ${node.lineIndex} / ${node.uuid.slice(0, 8)}">&#x1f4cb;</span>`;
    const diffClass = node.hasDiff ? " has-diff" : "";
    const fileName = node.diffFile ? node.diffFile.split("/").pop() : "";
    const label = node.hasDiff
        ? `${escapeHtml(node.contentSummary.slice(0, 40))} <span class="diff-badge">Δ ${escapeHtml(fileName!)}</span>`
        : labelForNode(node);

    const inspectBtn = `<span class="inspect-btn" data-uuid="${node.uuid}" title="Inspect raw JSON">{ }</span>`;

    let html = `<div class="node ${activeClass} ${roleClass}${diffClass}" style="margin-left:${depth * INDENT_PX}px;" data-uuid="${node.uuid}"><span class="toggle">[+]</span> <span class="label">${label}</span> ${copyBtn} ${inspectBtn}</div>\n`;

    if (node.diffData) {
        html += `<div class="diff-container" style="display:none;margin-left:${(depth + 1) * INDENT_PX}px;">`;
        html += renderDiffView(node.diffData);
        html += `</div>\n`;
    }

    return html;
}
