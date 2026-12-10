// Split from timelinePreItem66.ts: the file-state and revision-diff preview drawers.
import { el, fetchText } from "../app.ts";
import { renderDiffText } from "./diff-vs-base.ts";
import { downloadText } from "./download.ts";
import { renderCodeInto } from "../highlight.ts";
import { openInspectorPane } from "../inspector.ts";
import { splitDiffBlocks } from "./file-history.ts";
import type { TimelineContext } from "./timelinePreItem66Context.ts";
import { computeBaseName } from "./timelinePreItem66FileChip.ts";
import { computeRevisionDiffFallbackText } from "./timelinePreItem66Labels.ts";
import type { FileChange, TurnNode } from "./timelinePreItem66NodeTypes.ts";
import { computeRangeSummary, splitPatchByFile } from "./timelinePreItem66Picks.ts";
import { buildConsentParams, fetchRangePatch } from "./timelinePreItem66RangePatch.ts";
import { clearActiveChip } from "./timelinePreItem66SelectBar.ts";

// Toggle shared by the drawer-opening file buttons: true when the click closed an already-open drawer for the same button (the caller stops there); false to (re)open with this button active.
function toggleDrawerButton(context: TimelineContext, chipElement: HTMLElement): boolean {
    const pane = document.getElementById("inspector")!;
    if (chipElement === context.activeChip) {
        if (!pane.classList.contains("hidden")) {
            pane.classList.add("hidden");
            clearActiveChip(context);
            return true;
        }
    }
    clearActiveChip(context);
    context.activeChip = chipElement;
    chipElement.classList.add("active");
    return false;
}

// ── file preview (requirements 5 + 7): state at step, or per-file range diff when picked — rendered into the details drawer (lines wrapped); the clicked chip stays highlighted while its file is showing. ──
export async function showFilePreview(context: TimelineContext, node: TurnNode, change: FileChange, chipElement: HTMLElement): Promise<void> {
    if (toggleDrawerButton(context, chipElement)) {
        return;
    }
    const drawer = openInspectorPane();
    document.getElementById("inspector")!.classList.add("file-preview-drawer");
    if (context.pickedIndexes.length > 0) {
        const summary = computeRangeSummary(context.nodes, context.pickedIndexes);
        const patchText = await fetchRangePatch(context, summary.fromStepIndex, summary.toStepIndex);
        const block = splitPatchByFile(patchText).find((entry) =>
            change.path === entry.path || change.path.endsWith(`/${entry.path}`));
        const diffPane = el("div", { class: "timeline-preview" });
        renderDiffText(diffPane, block?.block ?? "(file unchanged across the picked range)");
        const pickedNumbers = context.pickedIndexes.map((picked) => context.nodes[picked]!.stepNumber!);
        drawer.append(
            el("div", { class: "timeline-preview-head", text: `${change.path} · diff before step ${Math.min(...pickedNumbers)} → at step ${Math.max(...pickedNumbers)}` }),
            diffPane,
        );
        return;
    }
    // The turn's final state of the file: the LAST owned snapshot that carries it.
    const carrier = [...node.snapshots].reverse().find((snapshot) => snapshot.files[change.path] !== undefined);
    const content = carrier?.files[change.path];
    // (item 49) old: el("div", { class: "timeline-preview", text: content ?? "(no snapshot carries this file at this step)" })
    const contentPane = el("div", { class: "timeline-preview" });
    if (content === undefined) {
        contentPane.textContent = "(no snapshot carries this file at this step)";
    }
    else {
        renderCodeInto(contentPane, content, change.path);
    }
    drawer.append(
        el("div", { class: "timeline-preview-head" }, [
            el("span", { text: `${change.path} · state at step ${node.stepNumber}` }),
            el("button", {
                class: "row-btn",
                text: "Export file state",
                onclick: () => downloadText(`${computeBaseName(change.path)}.step${node.stepNumber}`, content ?? ""),
            }),
        ]),
        contentPane,
    );
}

// +/- button: this revision's computed diff vs the previous revision, from the server's per-revision diff artifact (one @@ block per revision; splitDiffBlocks slices them).
export async function showRevisionDiff(context: TimelineContext, change: FileChange, chipElement: HTMLElement): Promise<void> {
    if (toggleDrawerButton(context, chipElement)) {
        return;
    }
    const drawer = openInspectorPane();
    document.getElementById("inspector")!.classList.add("file-preview-drawer");
    const history = context.reconstructionDocument.filesTouched.find((entry) =>
        entry.revisions.some((revision) => revision.changeId === change.changeId));
    if (history === undefined) {
        drawer.append(el("div", { class: "muted", text: "no surviving revision for this change (rewound branch)" }));
        return;
    }
    const revisionNumber = history.revisions.findIndex((revision) => revision.changeId === change.changeId);
    const params = buildConsentParams(context.project);
    params.set("file", history.target);
    params.set("mode", "revisions");
    const blocks = splitDiffBlocks(await fetchText(`/api/diff?${params}`));
    const diffPane = el("div", { class: "timeline-preview" });
    // (item 47) old: renderDiffText(diffPane, blocks[revisionNumber] ?? "(no diff block for this revision)");
    const fallbackText = computeRevisionDiffFallbackText(blocks[revisionNumber], change);
    if (fallbackText === undefined) {
        renderDiffText(diffPane, blocks[revisionNumber]!);
    }
    else {
        diffPane.append(el("div", { class: "muted", text: fallbackText }));
    }
    drawer.append(
        el("div", { class: "timeline-preview-head", text: `${change.path} · diff for revision ${revisionNumber + 1} (vs previous)` }),
        diffPane,
    );
}
