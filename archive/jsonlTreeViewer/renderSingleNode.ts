import { escapeHtml } from "./escapeHtml.ts";
import { INDENT_PX, labelForNode, roleClassFor } from "./nodeMarkup.ts";
import { renderPlumbingNode } from "./renderPlumbingNode.ts";
import type { RenderContext, VisNode } from "./types.ts";

export function renderSingleNode(node: VisNode, depth: number, plumbingNodes: VisNode[], context: RenderContext): string {
    const isActive = context.activePath.has(node.uuid);
    const activeClass = isActive ? "active" : "orphaned";
    const roleClass = roleClassFor(node);
    const hasTool = plumbingNodes.length > 0;
    const containsDiff = plumbingNodes.some((p) => p.hasDiff);
    const diffFiles = plumbingNodes.filter((p) => p.hasDiff).map((p) => p.diffFile?.split("/").pop() ?? "");
    const diffIndicator = containsDiff ? ` <span class="diff-badge">Δ ${escapeHtml(diffFiles.join(", "))}</span>` : "";
    const label = labelForNode(node);
    const copyBtn = `<span class="copy-btn" data-line="${node.lineIndex}" data-uuid="${node.uuid}" title="Copy line ${node.lineIndex} / ${node.uuid.slice(0, 8)}">&#x1f4cb;</span>`;

    const inspectBtn = `<span class="inspect-btn" data-uuid="${node.uuid}" title="Inspect raw JSON">{ }</span>`;

    let html = `<div class="node ${activeClass} ${roleClass}${hasTool ? ' has-tool-children' : ''}${containsDiff ? ' contains-diff' : ''}" style="margin-left:${depth * INDENT_PX}px;" data-uuid="${node.uuid}">`;
    html += `<span class="toggle">[+]</span> <span class="label">${label}</span>${diffIndicator} ${copyBtn} ${inspectBtn}`;
    html += `</div>\n`;

    if (hasTool) {
        let toolHtml = "";
        for (const p of plumbingNodes) {
            toolHtml += renderPlumbingNode(p, 0, context);
        }
        html += `<div class="tool-children" style="display:none;margin-left:${(depth + 1) * INDENT_PX}px;">`;
        html += toolHtml;
        html += `</div>\n`;
    }
    return html;
}
