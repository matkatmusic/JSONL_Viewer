import { flattenChain, isSubtreeActive } from "./chainHelpers.ts";
import { INDENT_PX } from "./nodeMarkup.ts";
import { isAgentTextResponse, isPlumbing } from "./nodeClassification.ts";
import { renderPlumbingNode } from "./renderPlumbingNode.ts";
import { renderSingleNode } from "./renderSingleNode.ts";
import type { RenderContext, VisNode } from "./types.ts";

// Render a chain of nodes: flatten, group plumbing into agent text nodes, render the primary nodes with plumbing hidden inside.
export function renderChain(start: VisNode, depth: number, context: RenderContext): string {
    const { list, tail } = flattenChain(start);

    let html = "";
    let plumbingBuffer: VisNode[] = [];

    let i = 0;
    while (i < list.length) {
        const node = list[i]!;
        if (isAgentTextResponse(node)) {
            const myPlumbing = [...plumbingBuffer];
            plumbingBuffer = [];

            let j = i + 1;
            while (j < list.length && isPlumbing(list[j]!)) {
                myPlumbing.push(list[j]!);
                j++;
            }
            i = j;

            html += renderSingleNode(node, depth, myPlumbing, context);
        }
        else if (isPlumbing(node)) {
            plumbingBuffer.push(node);
            i++;
        }
        else {
            if (plumbingBuffer.length > 0) {
                for (const p of plumbingBuffer) {
                    html += renderPlumbingNode(p, depth, context);
                }
                plumbingBuffer = [];
            }
            html += renderSingleNode(node, depth, [], context);
            i++;
        }
    }
    // Tail plumbing before branches is not rendered: the tail's children (branches or continuations) render below.

    if (tail.visibleChildren.length > 1) {
        const isBranch = context.branchPoints.has(tail.uuid);
        if (isBranch) {
            html += `<div class="branch-container" style="margin-left:${(depth + 1) * INDENT_PX}px;">`;
            html += `<div class="branch-header">Branches</div>`;
            for (let b = 0; b < tail.visibleChildren.length; b++) {
                const child = tail.visibleChildren[b]!;
                const branchActive = isSubtreeActive(child, context);
                const branchClass = branchActive ? "active" : "orphaned";
                const defaultOpen = branchActive;
                html += `<div class="branch ${branchClass}">`;
                html += `<span class="toggle branch-toggle">${defaultOpen ? "[-]" : "[+]"}</span>`;
                html += `<span class="branch-label">&lt;branch ${b + 1}${branchActive ? " : active" : ""}&gt;</span>`;
                html += `<div class="branch-children" style="display:${defaultOpen ? "block" : "none"}">`;
                html += renderChain(child, depth + 2, context);
                html += `</div></div>\n`;
            }
            html += `</div>`;
        }
        else {
            // Not a branch point (e.g. parallel tool_use) — render all children
            for (const child of tail.visibleChildren) {
                html += renderChain(child, depth, context);
            }
        }
    }

    return html;
}
