// Split from timelinePreItem66.ts: the pick selection bar and the active-chip highlight.
import { el } from "../app.ts";
import { downloadText } from "./download.ts";
import type { TimelineContext } from "./timelinePreItem66Context.ts";
import { computeRangeSummary } from "./timelinePreItem66Picks.ts";
import { fetchRangePatch } from "./timelinePreItem66RangePatch.ts";

export function clearActiveChip(context: TimelineContext): void {
    if (context.activeChip === null) {
        return;
    }
    context.activeChip.classList.remove("active");
    context.activeChip = null;
}

export function createSelectbar(context: TimelineContext) {
    const barText = el("span", {});
    const ruleHint = el("span", { class: "timeline-rule", text: "picks must be contiguous — commits are hard stops" });
    const selectbar = el("div", { class: "timeline-selectbar hidden" });

    const flashRule = () => {
        ruleHint.classList.add("show");
        setTimeout(() => ruleHint.classList.remove("show"), 1600);
    };

    const updateSelectbar = () => {
        context.pickedIndexes = [...context.pickBoxes.entries()]
            .filter(([, box]) => box.checked)
            .map(([index]) => index)
            .sort((a, b) => a - b);
        for (const [index, row] of context.nodeRows) {
            row.classList.toggle("picked", context.pickBoxes.get(index)?.checked === true);
        }
        selectbar.classList.toggle("hidden", context.pickedIndexes.length === 0);
        if (context.pickedIndexes.length > 0) {
            const summary = computeRangeSummary(context.nodes, context.pickedIndexes);
            barText.textContent =
                `${summary.stepCount} step${summary.stepCount === 1 ? "" : "s"} picked · ` +
                `${summary.filePaths.length} file${summary.filePaths.length === 1 ? "" : "s"}`;
        }
        context.drawRail();
    };

    selectbar.append(barText, ruleHint, el("span", { class: "spacer" }), el("button", {
        class: "toolbar-btn",
        text: "Export .patch",
        onclick: async () => {
            const summary = computeRangeSummary(context.nodes, context.pickedIndexes);
            const patchText = await fetchRangePatch(context, summary.fromStepIndex, summary.toStepIndex);
            downloadText(`${context.project}-steps-${summary.fromStepIndex}-${summary.toStepIndex}.patch`, patchText);
        },
    }));

    return { selectbar, flashRule, updateSelectbar };
}
