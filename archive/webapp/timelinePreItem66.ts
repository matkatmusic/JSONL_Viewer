// Revision-timeline view (#/project/<name>/timeline): one node per reconstruction step across EVERY JSONL in the project, strictly chronological, with git-commit nodes as pick hard-stops.  This file is the render entry; the DOM-free view model is timelinePreItem66ViewModel.ts (tested against scenario ground truth) and the render pieces sit in the sibling timelinePreItem66*.ts files.

import {
    el,
    fetchDocument,
    fetchJson,
    renderConsentDialog,
} from "../app.ts";
import { applyLineAnchor, applySessionAnchor } from "./timelinePreItem66Anchors.ts";
import type { TimelineContext } from "./timelinePreItem66Context.ts";
import { checkSelectionBlocksBackgroundClose } from "./timelinePreItem66Labels.ts";
import { drawTimelineRail } from "./timelinePreItem66Rail.ts";
import { renderTimelineRow } from "./timelinePreItem66Row.ts";
import { loadChipLineLocations, loadLineLabels } from "./timelinePreItem66RowMeta.ts";
import { clearActiveChip, createSelectbar } from "./timelinePreItem66SelectBar.ts";
import { computeSessionColors } from "./timelinePreItem66SessionColors.ts";
import { buildTurnTimelineViewModel } from "./timelinePreItem66ViewModel.ts";
import type { TimelineNode } from "./timelinePreItem66NodeTypes.ts";
import type { WireProjectListing, WireTimelineDocument } from "./timelinePreItem66Wire.ts";

// The project-wide revision timeline (#/project/<name>/timeline[/session/<jsonl>]) — the default view a drawer JSONL link opens. anchorJsonl scrolls to that session's first node.  anchorLine (optional, 0-based raw line of anchorJsonl): scroll to the owning step, open the inspector on it.
export async function renderTimelineView(container: HTMLElement, project: string, anchorJsonl?: string, anchorLine?: string): Promise<void> {
    const result = await fetchDocument(project, undefined);
    if (result.consentRequired !== undefined) {
        renderConsentDialog(container, project, result.consentRequired);
        return;
    }
    // app.ts ships the streamed document as an opaque Record; this view reads the timeline fields.
    const reconstructionDocument = result.document as WireTimelineDocument;
    const { nodes } = buildTurnTimelineViewModel(reconstructionDocument);
    const listing = (await fetchJson<WireProjectListing[]>("/api/projects")).find((entry) => entry.name === project);
    const findJsonlForSession = (sessionId: string | undefined) =>
        listing?.jsonlFiles.find((file) => file.fileName.startsWith(sessionId!))?.fileName;

    const sessionColors = computeSessionColors(nodes);
    const numberedNodes = nodes.filter((node) => node.stepNumber !== undefined);
    const touchedCount = new Set(nodes.flatMap((node) => (node.fileChanges ?? []).map((change) => change.path))).size;
    container.append(el("div", { class: "pane-title", text: `${project} · revision timeline` }));
    container.append(el("div", {
        class: "muted",
        text: `${sessionColors.size} session(s) · ${numberedNodes.length} steps · ${touchedCount} files touched · click a step for its JSONL line, a chip for the file state`,
    }));

    const body = el("div", { class: "timeline-body" });
    // SVG needs the SVG namespace, which el() (createElement) can't produce.
    const railSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    railSvg.setAttribute("class", "timeline-rail");
    body.append(railSvg);

    const context: TimelineContext = {
        project,
        nodes,
        reconstructionDocument,
        listing,
        findJsonlForSession,
        sessionColors,
        pickBoxes: new Map(),
        nodeRows: new Map(),
        pickedIndexes: [],
        activeChip: null,
        selectedRow: null,
        cachedPatch: { key: "", text: "" },
        lineLabels: new Map(),
        chipLineLocations: new Map(),
        drawRail: () => drawTimelineRail(railSvg, body),
    };
    const { selectbar, flashRule, updateSelectbar } = createSelectbar(context);

    await loadLineLabels(context);
    await loadChipLineLocations(context);

    let previousNode: TimelineNode | null = null;
    nodes.forEach((node, index) => {
        renderTimelineRow(context, { flashRule, updateSelectbar }, body, node, index, previousNode);
        previousNode = node;
    });
    body.append(selectbar);
    container.append(body);

    // Clicking empty timeline background (not a row, session header, or the pick/export bar) closes the inspector overlay. Assigned as a property (not addEventListener) so renderRoute can clear it with `view.onclick = null` before other routes render.
    container.onclick = (event) => {
        if (checkSelectionBlocksBackgroundClose(window.getSelection())) {
            return;
        }
        if ((event.target as Element).closest(".timeline-row, .timeline-session, .timeline-selectbar") !== null) {
            return;
        }
        document.getElementById("inspector")!.classList.add("hidden");
        clearActiveChip(context);
    };

    context.drawRail();
    window.addEventListener("resize", context.drawRail);

    if (anchorJsonl !== undefined) {
        applySessionAnchor(body, anchorJsonl);
    }
    if (anchorLine !== undefined) {
        await applyLineAnchor(context, anchorJsonl!, anchorLine);
    }
}
