// Split from timelinePreItem66.ts: revision lookup and file-chip derivation.
import type { FileChange, RevisionIndex } from "./timelinePreItem66NodeTypes.ts";
import { EDIT_EVENT_KIND } from "./timelinePreItem66Wire.ts";
import type { WireFileHistory, WireStepSnapshot, WireTimelineDocument } from "./timelinePreItem66Wire.ts";

// changeId -> { path, eventKind, renamedFrom, isRewound } across surviving AND rewound histories, so a step's changeIds resolve to displayable file chips and orphan detection in one lookup.  Surviving histories are indexed first and win duplicates (a changeId present in both branches counts as surviving).
export function indexRevisionsByChangeId(document: WireTimelineDocument): RevisionIndex {
    const index: RevisionIndex = new Map();
    const addHistories = (histories: WireFileHistory[], isRewound: boolean): void => {
        for (const history of histories) {
            history.revisions.forEach((revision, position) => {
                if (index.has(revision.changeId)) {
                    return;
                }
                index.set(revision.changeId, {
                    path: revision.rename !== undefined ? revision.rename.to : history.target,
                    eventKind: revision.kind,
                    renamedFrom: revision.rename !== undefined ? revision.rename.from : undefined,
                    isFirstRevision: position === 0,
                    isRewound,
                });
            });
        }
    };
    addHistories(document.filesTouched, false);
    addHistories(document.rewoundFilesTouched, true);
    return index;
}

// A step's displayable file chips: each changeId resolved through the revision index, deduped by path; changeIds that resolve nowhere fall back to the step's changedPaths hint (kind: edit).
export function deriveFileChanges(step: WireStepSnapshot, revisionIndex: RevisionIndex): FileChange[] {
    const changes: FileChange[] = [];
    const seenPaths = new Set();
    for (const changeId of step.changeIds) {
        const revision = revisionIndex.get(changeId);
        if (revision === undefined) {
            continue;
        }
        if (seenPaths.has(revision.path)) {
            continue;
        }
        seenPaths.add(revision.path);
        changes.push({
            path: revision.path,
            eventKind: revision.eventKind,
            renamedFrom: revision.renamedFrom,
            isFirstRevision: revision.isFirstRevision,
            changeId,
            when: step.when,
        });
    }
    for (const path of step.changedPaths) {
        if (seenPaths.has(path)) {
            continue;
        }
        seenPaths.add(path);
        changes.push({ path, eventKind: EDIT_EVENT_KIND, renamedFrom: undefined, isFirstRevision: false, changeId: undefined, when: step.when });
    }
    return changes;
}

// A step is orphaned when at least one of its changeIds matches a rewound-branch revision and none matches a surviving one — those are the dimmed, unpickable rows.
export function checkStepIsOrphaned(step: WireStepSnapshot, revisionIndex: RevisionIndex): boolean {
    let matchesRewound = false;
    for (const changeId of step.changeIds) {
        const revision = revisionIndex.get(changeId);
        if (revision === undefined) {
            continue;
        }
        if (!revision.isRewound) {
            return false;
        }
        matchesRewound = true;
    }
    return matchesRewound;
}
