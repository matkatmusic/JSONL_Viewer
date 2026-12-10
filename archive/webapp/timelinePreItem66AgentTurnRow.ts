// Split from timelinePreItem66.ts: the agent-turn row body (pick checkbox, tags, prompt, file chips).
import { el } from "../app.ts";
import type { TimelineContext } from "./timelinePreItem66Context.ts";
import { renderFileButtonRow } from "./timelinePreItem66FileButtonRow.ts";
import { openTurnInspector } from "./timelinePreItem66Inspector.ts";
import { computeToolActivityTag, computeUnattributedStepTag } from "./timelinePreItem66Labels.ts";
import type { TurnNode } from "./timelinePreItem66NodeTypes.ts";
import { checkNodeIsPickable, checkPickIsLegal } from "./timelinePreItem66Picks.ts";
import { renderRowMeta } from "./timelinePreItem66RowMeta.ts";
import { UNATTRIBUTED_SESSION_LABEL } from "./timelinePreItem66SessionColors.ts";

export interface SelectbarActions { flashRule: () => void; updateSelectbar: () => void }

export function appendAgentTurnRow(context: TimelineContext, selectbarActions: SelectbarActions, row: HTMLElement, node: TurnNode, index: number, sessionKey: string, previewPane: HTMLElement): void {
    if (checkNodeIsPickable(node)) {
        const pick = el("input", { class: "timeline-pick", type: "checkbox" }) as HTMLInputElement;
        context.pickBoxes.set(index, pick);
        pick.addEventListener("change", () => {
            const candidate = [...context.pickBoxes.entries()].filter(([, box]) => box.checked).map(([i]) => i);
            if (!checkPickIsLegal(context.nodes, candidate)) {
                pick.checked = !pick.checked;
                selectbarActions.flashRule();
            }
            selectbarActions.updateSelectbar();
        });
        row.append(pick);
    }
    // Unattributed-lane steps have no session context to explain them — tag each row with what it is (its chips' event kinds, item 10d); the title is the tooltip.
    const unattributedTag = sessionKey === UNATTRIBUTED_SESSION_LABEL
        ? computeUnattributedStepTag(node.fileChanges!.map((change) => change.eventKind))
        : undefined;
    // Tool-activity turns (no reply text, only tool calls/results) read as their own category: violet bubble variant + a "tool call"/"tool result" tag (item 52).
    const toolActivityTag = computeToolActivityTag(node);
    if (toolActivityTag !== undefined) {
        row.classList.add("tool-activity");
    }
    const rowTop = el("div", { class: "timeline-row-top" }, [
        el("span", { class: "timeline-step-label", text: `Step ${node.stepNumber}` }),
        ...(toolActivityTag === undefined
            ? []
            : [el("span", { class: "timeline-tag tool-activity-tag", text: toolActivityTag })]),
        ...(node.isOrphaned ? [el("span", { class: "timeline-tag", text: "orphaned" })] : []),
        ...(unattributedTag === undefined
            ? []
            : [el("span", { class: "timeline-tag", text: unattributedTag, title: `attributed to no session — ${unattributedTag}` })]),
        el("span", { class: "timeline-prompt", text: node.text }),
        renderRowMeta(context, node, index),
    ]);
    rowTop.addEventListener("click", async () => {
        if (context.selectedRow !== null) {
            context.selectedRow.classList.remove("selected");
        }
        context.selectedRow = row;
        row.classList.add("selected");
        context.drawRail();
        await openTurnInspector(context, node, previewPane);
        // (item 50) the drawer open narrows the timeline column and reflows every bubble; center the clicked row against the post-drawer layout (same fix as item 37's anchor route).
        row.scrollIntoView({ block: "center" });
    });
    row.append(rowTop);
    // (item 55) old: git rows rendered inside the turn bubble — now standalone
    // tool-call rows (appendToolCallRow).
    // if (node.gitOperations.length > 0) {
    //     row.append(el("div", { class: "timeline-gitops" },
    //         node.gitOperations.map((operation) => renderGitOperationRow(operation, previewPane))));
    // }
    row.append(el("div", { class: "timeline-chips" },
        node.fileChanges!.map((change) => renderFileButtonRow(context, node, index, change, previewPane))));
    row.append(previewPane);
}
