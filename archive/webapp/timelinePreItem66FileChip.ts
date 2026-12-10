// Split from timelinePreItem66.ts: the file chip element.
import { el } from "../app.ts";
import type { FileChange } from "./timelinePreItem66NodeTypes.ts";

// The letter half of a chip's letter+color badge (color alone never carries the meaning).
function computeOpLetter(change: FileChange): string {
    if (change.eventKind === "rename") {
        return "R";
    }
    if (change.eventKind === "delete") {
        return "D";
    }
    if (change.eventKind === "copy") {
        return "A";
    }
    if (change.eventKind === "user-edit") {
        return "U";
    }
    if (change.eventKind === "script-execution") {
        return "S";
    }
    if (change.eventKind === "write" && change.isFirstRevision) {
        return "A";
    }
    return "M";
}

export function computeBaseName(path: string): string {
    return path.slice(path.lastIndexOf("/") + 1);
}

// One file chip: letter badge + name ("old → new" for renames).
export function renderFileChip(change: FileChange, onclick: EventListener): HTMLElement {
    const letter = computeOpLetter(change);
    const label = change.renamedFrom !== undefined
        ? `${computeBaseName(change.renamedFrom)} → ${computeBaseName(change.path)}`
        : computeBaseName(change.path);
    return el("span", { class: "timeline-chip", title: "Show revision in Inspector", onclick }, [
        el("span", { class: `op-badge op-${letter.toLowerCase()}`, text: letter }),
        el("span", { text: label }),
    ]);
}
