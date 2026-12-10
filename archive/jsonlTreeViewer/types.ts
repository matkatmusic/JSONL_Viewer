export interface RawEntry {
    type: string;
    uuid?: string;
    parentUuid?: string | null;
    isSidechain?: boolean;
    message?: {
        id?: string;
        role?: string;
        content?: string | ContentBlock[];
    };
    toolUseResult?: Record<string, unknown>;
    subtype?: string;
    timestamp?: string;
    _rawLine?: string;
}

export interface ContentBlock {
    type: string;
    text?: string;
    name?: string;
    tool_use_id?: string;
}

export interface DiffHunk {
    oldStart: number;
    newStart: number;
    oldLines?: number;
    newLines?: number;
    lines: string[];
}

export interface DiffData {
    filePath: string;
    opType: string; // "create", "update", or "edit"
    hunks: DiffHunk[];
    content: string | null; // full content for creates
}

export interface VisNode {
    uuid: string;
    entryType: string;
    role: string;
    messageId: string | null;
    isSidechain: boolean;
    contentSummary: string;
    timestamp: string;
    lineIndex: number;
    visibleChildren: VisNode[];
    toolChildren: VisNode[];
    hasDiff: boolean;
    diffFile: string | null;
    diffData: DiffData | null;
}

export interface RawNode {
    uuid: string;
    parentUuid: string | null;
    entry: RawEntry;
    lineIndex: number;
    children: RawNode[];
    displayable: boolean;
}

export interface BuildResult {
    visRoots: VisNode[];
    branchPoints: Set<string>;
    activePath: Set<string>;
    activeLeafUuid: string | null;
    totalRawNodes: number;
    totalVisNodes: number;
    totalBranches: number;
}

export interface RenderContext {
    activePath: Set<string>;
    branchPoints: Set<string>;
}
