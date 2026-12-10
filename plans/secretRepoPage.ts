// Writes the chosen rows and the project name into the mockup page text.

import { ROW_KIND_ORDER, type RulerRow } from "./secretRepoRows.ts";

const SOURCE_LINE_PATTERN = /<div class="source">.*<\/div>/;
const ROWS_BLOCK_PATTERN = /    \/\/ Real rows:[^\n]*\n    const RULER_ROWS = \[\n[\s\S]*?\n    \];\n/;

export function formatRowAsJavaScript(row: RulerRow): string {
    const pathsByKindObject: Record<string, string[]> = {};
    for (const kind of ROW_KIND_ORDER) {
        const paths = row.pathsByKind.get(kind);
        if (paths !== undefined) {
            pathsByKindObject[kind] = [...paths].sort();
        }
    }
    return `        [${JSON.stringify(row.instant.toISOString())}, ${JSON.stringify(pathsByKindObject)}]`;
}

function replaceHtmlSpecialCharacters(text: string): string {
    const ampersandsReplaced = text.replaceAll("&", "&amp;");
    const openersReplaced = ampersandsReplaced.replaceAll("<", "&lt;");
    return openersReplaced.replaceAll(">", "&gt;");
}

// Slices around the match so `$` in the replacement stays literal.
function replaceMatchOrThrow(pageText: string, pattern: RegExp, replacement: string): string {
    const match = pattern.exec(pageText);
    if (match === null) {
        throw new Error(`page template does not match ${pattern}`);
    }
    const matchEnd = match.index + match[0].length;
    return pageText.slice(0, match.index) + replacement + pageText.slice(matchEnd);
}

function formatRowsBlock(windowRows: RulerRow[]): string {
    const rowLines: string[] = [];
    for (const row of windowRows) {
        rowLines.push(formatRowAsJavaScript(row));
    }
    const commentLine = `    // Real rows: [instant (UTC), { beaconKind: [file paths] }]. All ${windowRows.length} merged ruler rows.\n`;
    return `${commentLine}    const RULER_ROWS = [\n${rowLines.join(",\n")}\n    ];\n`;
}

export function renderPage(pageText: string, projectName: string, windowRows: RulerRow[]): string {
    const escapedName = replaceHtmlSpecialCharacters(projectName);
    const sourceLine = `<div class="source">${escapedName}, real rows from the JFRED viewer on port 7420 (snapshots, git commits, edits, script runs).</div>`;
    const withSource = replaceMatchOrThrow(pageText, SOURCE_LINE_PATTERN, sourceLine);
    return replaceMatchOrThrow(withSource, ROWS_BLOCK_PATTERN, formatRowsBlock(windowRows));
}
