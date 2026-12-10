// Split from timelinePreItem66.ts: the state renderTimelineView's closures shared, now passed explicitly.
import type { TimelineNode, TranscriptLocation } from "./timelinePreItem66NodeTypes.ts";
import type { WireProjectListing, WireTimelineDocument } from "./timelinePreItem66Wire.ts";

export interface TimelineContext {
    project: string;
    nodes: TimelineNode[];
    reconstructionDocument: WireTimelineDocument;
    listing: WireProjectListing | undefined;
    findJsonlForSession: (sessionId: string | undefined) => string | undefined;
    sessionColors: Map<string, string>;
    // node index -> checkbox
    pickBoxes: Map<number, HTMLInputElement>;
    // node index -> row element
    nodeRows: Map<number, HTMLElement>;
    pickedIndexes: number[];
    // the chip whose file the preview drawer is showing
    activeChip: HTMLElement | null;
    selectedRow: HTMLElement | null;
    cachedPatch: { key: string; text: string };
    lineLabels: Map<number, string>;
    chipLineLocations: Map<string, TranscriptLocation>;
    drawRail: () => void;
}
