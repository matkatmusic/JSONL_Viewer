// Split from timelinePreItem66.ts: the { } buttons that open a raw JSONL line.
import { el, fetchRawRecords } from "../app.ts";
import { findLineForChangeId } from "./file-history.ts";
import type { TimelineContext } from "./timelinePreItem66Context.ts";
import { openTranscriptInspectorSynced } from "./timelinePreItem66Inspector.ts";
import type { ToolCallNode } from "./timelinePreItem66NodeTypes.ts";
import type { WireGitOperation } from "./timelinePreItem66Wire.ts";

// (item 47) dead since the chip's { } retarget to openTurnInspector — the user chose the
// bubble's own message line over the revision-causing tool_result line. Delete after the
// retarget is confirmed working.
// // The revision's RESULT line: among the lines carrying the changeId, the tool result (the
// // record holding the toolUseResult/structuredPatch payload) beats the tool_use call that
// // merely requested it; first match is the fallback.
// const findRevisionResultLine = async (changeId: string): Promise<TranscriptLocation | undefined> => {
//     for (const file of listing?.jsonlFiles ?? []) {
//         const rawLines = await fetchRawRecords(project, file.fileName);
//         const matches: number[] = [];
//         rawLines.forEach((text, line) => {
//             if (text.includes(changeId)) {
//                 matches.push(line);
//             }
//         });
//         if (matches.length === 0) {
//             continue;
//         }
//         const resultLine = matches.find((line) => rawLines[line]!.includes('"toolUseResult"'));
//         return { jsonlName: file.fileName, rawLines, line: resultLine ?? matches[0]! };
//     }
//     return undefined;
// };
//
// // { } button: the raw JSONL record that caused this revision (the structuredPatch line),
// // opened in the details pane — distinct from the turn click, which opens the MESSAGE's line.
// const showRevisionJson = async (change: FileChange, previewPane: HTMLElement): Promise<void> => {
//     const located = await findRevisionResultLine(change.changeId!);
//     if (located === undefined) {
//         previewPane.classList.remove("hidden");
//         previewPane.replaceChildren(el("div", { class: "muted", text: "no transcript line for this revision (synthetic change id)" }));
//         return;
//     }
//     openTranscriptInspectorSynced(located);
// };

// (item 55) UNUSED since git rows became tool-call rows (openToolCallLine below) — kept per the comment-out-don't-delete convention; delete once the tool-row layout is confirmed.  { } button on a git row: the Bash tool_use line that ran the command, matched by the record's OWN uuid field (the turn-click convention — a bare-uuid scan could land on a line that merely references it).
export async function showGitOperationJson(context: TimelineContext, operation: WireGitOperation, previewPane: HTMLElement): Promise<void> {
    const jsonlName = operation.sessionId === undefined ? undefined : context.findJsonlForSession(operation.sessionId);
    if (jsonlName === undefined) {
        previewPane.classList.remove("hidden");
        previewPane.replaceChildren(el("div", { class: "muted", text: "no transcript line for this git command" }));
        return;
    }
    const rawLines = await fetchRawRecords(context.project, jsonlName);
    let line = findLineForChangeId(rawLines, `"uuid":"${operation.uuid}"`);
    if (line < 0) {
        line = findLineForChangeId(rawLines, operation.uuid!);
    }
    if (line < 0) {
        previewPane.classList.remove("hidden");
        previewPane.replaceChildren(el("div", { class: "muted", text: "no transcript line for this git command" }));
        return;
    }
    openTranscriptInspectorSynced(context, { jsonlName, rawLines, line });
}

// { } button on a tool-call row (item 55): the tool_use record's line (or the hook attachment that rewrote the command), matched by the record's OWN uuid field. The inspector's line-sync then selects the row itself.
export async function openToolCallLine(context: TimelineContext, node: ToolCallNode, previewPane: HTMLElement): Promise<void> {
    const jsonlName = node.sessionId === undefined ? undefined : context.findJsonlForSession(node.sessionId);
    if (jsonlName === undefined) {
        previewPane.classList.remove("hidden");
        previewPane.replaceChildren(el("div", { class: "muted", text: "no transcript line for this tool call" }));
        return;
    }
    const rawLines = await fetchRawRecords(context.project, jsonlName);
    const line = findLineForChangeId(rawLines, `"uuid":"${node.uuid}"`);
    if (line < 0) {
        previewPane.classList.remove("hidden");
        previewPane.replaceChildren(el("div", { class: "muted", text: "no transcript line for this tool call" }));
        return;
    }
    openTranscriptInspectorSynced(context, { jsonlName, rawLines, line });
}
