// Rebuilds plans/secret-repo-mockup.html for one project from the running JFRED viewer's real rows.  Usage: bun plans/build-secret-repo-mockup.ts --jsonl <transcript folder> --repo <git repo folder>

import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import type { Path } from "../jfred/src/structures/domain.ts";
import { parseArguments } from "./secretRepoArguments.ts";
import { renderPage } from "./secretRepoPage.ts";
import {
    countRowsWithKind, mergeEditsIntoRows, mergeScriptRunsIntoRows, mergeViewIntoRows, ROW_KIND_ORDER, sortRowsByInstant,
    type RulerRow, type WireEditsView, type WireScriptRunsView, type WireView,
} from "./secretRepoRows.ts";
import { pickPageRows } from "./secretRepoPageRows.ts";
// import { findBestWindowStart } from "./secret-repo-window.ts";

const VIEWER_ORIGIN = "http://127.0.0.1:7420";
// const WINDOW_ROW_COUNT = 40;
const MOCKUP_PAGE_FILE = fileURLToPath(new URL("secret-repo-mockup.html", import.meta.url));

async function fetchViewerJson<T>(route: string, params: URLSearchParams): Promise<T> {
    const response = await fetch(`${VIEWER_ORIGIN}${route}?${params}`);
    if (!response.ok) {
        throw new Error(`${route} answered ${response.status}: ${await response.text()}`);
    }
    return (await response.json()) as T;
}

function buildSourceParams(repoFolder: Path, jsonlFolder: Path): URLSearchParams {
    const params = new URLSearchParams({ dir: repoFolder.toString() });
    params.append("jsonl", jsonlFolder.toString());
    return params;
}

function buildViewParams(repoFolder: Path, jsonlFolder: Path): URLSearchParams {
    const params = buildSourceParams(repoFolder, jsonlFolder);
    params.append("repo", repoFolder.toString());
    return params;
}

async function collectRows(repoFolder: Path, jsonlFolder: Path): Promise<RulerRow[]> {
    const view = await fetchViewerJson<WireView>("/api/layer1-view", buildViewParams(repoFolder, jsonlFolder));
    const editsView = await fetchViewerJson<WireEditsView>("/api/layer1-edits", buildSourceParams(repoFolder, jsonlFolder));
    const scriptRunsView = await fetchViewerJson<WireScriptRunsView>("/api/layer1-script-runs", buildSourceParams(repoFolder, jsonlFolder));
    const rowsByInstant = new Map<string, RulerRow>();
    mergeViewIntoRows(rowsByInstant, view);
    mergeEditsIntoRows(rowsByInstant, editsView);
    mergeScriptRunsIntoRows(rowsByInstant, scriptRunsView);
    const allRows = sortRowsByInstant(rowsByInstant);
    if (allRows.length === 0) {
        throw new Error("the viewer returned no rows for this project");
    }
    return allRows;
}

function printReport(pageRows: RulerRow[]): void {
    const firstInstant = pageRows[0]!.instant.toISOString();
    const lastInstant = pageRows[pageRows.length - 1]!.instant.toISOString();
    console.log(`rows in page: ${pageRows.length}`);
    console.log(`range: ${firstInstant} .. ${lastInstant}`);
    for (const kind of ROW_KIND_ORDER) {
        console.log(`rows with ${kind}: ${countRowsWithKind(pageRows, kind)}`);
    }
}

async function executeBuild(): Promise<void> {
    const { jsonlFolder, repoFolder } = parseArguments(process.argv.slice(2));
    const allRows = await collectRows(repoFolder, jsonlFolder);
    // const windowStart = findBestWindowStart(allRows, WINDOW_ROW_COUNT);
    // const windowRows = allRows.slice(windowStart, windowStart + WINDOW_ROW_COUNT);
    const pageRows = pickPageRows(allRows);
    const pageText = readFileSync(MOCKUP_PAGE_FILE, "utf8");
    writeFileSync(MOCKUP_PAGE_FILE, renderPage(pageText, basename(repoFolder.toString()), pageRows));
    printReport(pageRows);
}

await executeBuild();
